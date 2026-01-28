import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Task, TimeEntry, Project, User, Request } from './types';
import { format, startOfWeek, startOfMonth, eachDayOfInterval, isSameDay, parseISO, isWithinInterval, endOfMonth, endOfWeek, max, min, isAfter, isWeekend } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const calculateKPIs = (filteredTasks: Task[], filteredTimeEntries: TimeEntry[], filteredProjects: Project[]) => {
  const totalTasks = filteredTasks.length;
  const completedTasks = filteredTasks.filter(t => t.status === 'Terminé').length;
  const taskCompletionRate = totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(0) : 0;

  const totalHours = filteredTimeEntries.reduce((sum, entry) => sum + entry.totalHours, 0);
  
  const uniqueDays = new Set(filteredTimeEntries.map(entry => entry.date)).size;
  const avgHoursPerDay = uniqueDays > 0 ? (totalHours / uniqueDays).toFixed(1) : 0;

  const activeProjects = filteredProjects.filter(p => p.status === 'En cours').length;
  const avgProjectProgress = filteredProjects.length > 0 ?
    (filteredProjects.reduce((sum, p) => sum + p.progress, 0) / filteredProjects.length).toFixed(0) : 0;

  return {
    taskCompletionRate,
    avgHoursPerDay,
    activeProjects,
    avgProjectProgress,
    totalTasks,
    completedTasks,
    totalHours
  };
};

const isWorkDay = (date: Date) => {
    const day = date.getDay();
    return day >= 1 && day <= 5; // Monday to Friday
};

/**
 * Calculates absence data for users.
 */
export const calculateAbsenceData = (users: User[], timeEntries: TimeEntry[], requests: Request[], period: 'week' | 'month' = 'month') => {
    const now = new Date();
    const periodInterval = {
        start: period === 'week' ? startOfWeek(now, { weekStartsOn: 1 }) : startOfMonth(now),
        end: period === 'week' ? endOfWeek(now, { weekStartsOn: 1 }) : endOfMonth(now),
    };

    const daysInPeriod = eachDayOfInterval(periodInterval);
    const workableDaysInPeriod = daysInPeriod.filter(isWorkDay).length;
    const possibleWorkHours = workableDaysInPeriod * 8; // Assuming 8 hours/day

    if (possibleWorkHours === 0) {
        return users.map(user => ({
             userId: user.id,
            name: user.name,
            avatar: user.avatar,
            department: user.department,
            absenceRate: 0,
            missingHours: 0,
        }));
    }

    return users.map(user => {
        // 1. Calculate hours worked from time entries
        const workedHours = timeEntries
            .filter(entry => entry.userId === user.id && isWithinInterval(parseISO(entry.date), periodInterval))
            .reduce((sum, entry) => sum + entry.totalHours, 0);

        // 2. Calculate justified absence from approved requests
        let justifiedAbsenceHours = 0;
        requests
            .filter(req => req.userId === user.id && req.status === 'Approuvée' && (req.type === 'Congé payé' || req.type === 'Maladie'))
            .forEach(req => {
                const reqInterval = { start: parseISO(req.startDate), end: parseISO(req.endDate) };
                const overlapStart = max([periodInterval.start, reqInterval.start]);
                const overlapEnd = min([periodInterval.end, reqInterval.end]);

                if (isAfter(overlapStart, overlapEnd)) return;
                
                const leaveDays = eachDayOfInterval({ start: overlapStart, end: overlapEnd }).filter(isWorkDay).length;
                justifiedAbsenceHours += leaveDays * 8;
            });
            
        const accountedHours = workedHours + justifiedAbsenceHours;

        const missingHours = Math.max(0, possibleWorkHours - accountedHours);
        
        const absenceRate = (missingHours / possibleWorkHours) * 100;

        return {
            userId: user.id,
            name: user.name,
            avatar: user.avatar,
            department: user.department,
            absenceRate: parseFloat(absenceRate.toFixed(1)),
            missingHours: parseFloat(missingHours.toFixed(1)),
        };
    });
};
