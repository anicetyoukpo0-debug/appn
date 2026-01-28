'use client';

import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Label,
  Cell,
} from 'recharts';
import { Card } from '@/components/ui/card';
import type { Task } from '@/lib/types';
import { differenceInDays, parseISO, format, startOfDay, addDays, isBefore } from 'date-fns';

interface GanttChartProps {
  tasks: Task[];
}

const getStatusColor = (status: Task['status']) => {
    switch (status) {
        case 'Terminé': return 'hsl(var(--chart-2))';
        case 'En cours': return 'hsl(var(--chart-1))';
        case 'En retard': return 'hsl(var(--destructive))';
        case 'En stand by': return 'hsl(var(--chart-4))';
        case 'À faire': return 'hsl(var(--muted))';
        default: return 'hsl(var(--muted))';
    }
}

const CustomTooltipContent = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        // The payload for the transparent bar is also present, filter it out by checking the fill color.
        const taskPayload = payload.find((p: any) => p.fill !== 'transparent');
        if (taskPayload) {
            const data = taskPayload.payload;
            return (
                <div className="bg-background border p-3 rounded-lg shadow-lg text-xs space-y-1">
                    <p className="font-bold text-foreground">{data.title}</p>
                    <p><span className="font-semibold">Début:</span> {format(data.startDate, 'dd/MM/yyyy')}</p>
                    <p><span className="font-semibold">Fin:</span> {format(data.deadline, 'dd/MM/yyyy')}</p>
                    <p><span className="font-semibold">Durée:</span> {data.duration} jours</p>
                    <p><span className="font-semibold">Statut:</span> {data.status}</p>
                </div>
            );
        }
    }
    return null;
};


export function GanttChartView({ tasks }: GanttChartProps) {
  const { chartData, overallStartDate, overallEndDate } = useMemo(() => {
    if (tasks.length === 0) {
      return { chartData: [], overallStartDate: new Date(), overallEndDate: addDays(new Date(), 30) };
    }
    
    // Validate dates before processing
    const validTasks = tasks.filter(t => t.startDate && t.deadline && !isBefore(parseISO(t.deadline), parseISO(t.startDate)));
    
    if (validTasks.length === 0) {
        return { chartData: [], overallStartDate: new Date(), overallEndDate: addDays(new Date(), 30) };
    }

    const allStartDates = validTasks.map(task => startOfDay(parseISO(task.startDate)));
    const allEndDates = validTasks.map(task => startOfDay(parseISO(task.deadline)));

    const overallStartDate = allStartDates.reduce((min, date) => (date < min ? date : min), allStartDates[0]);
    const overallEndDate = allEndDates.reduce((max, date) => (date > max ? date : max), allEndDates[0]);

    const processedData = validTasks.map(task => {
        const start = startOfDay(parseISO(task.startDate));
        const end = startOfDay(parseISO(task.deadline));
        const startOffset = differenceInDays(start, overallStartDate);
        const duration = differenceInDays(end, start) + 1;
        
        return {
            title: task.title,
            startOffset: startOffset < 0 ? 0 : startOffset,
            duration: duration > 0 ? duration : 1,
            color: getStatusColor(task.status),
            // Pass original data for tooltip
            startDate: start,
            deadline: end,
            status: task.status,
            progress: task.progress || 0
        };
    }).sort((a,b) => a.startDate.getTime() - b.startDate.getTime()); // sort tasks by start date
    
    return {
      chartData: processedData,
      overallStartDate,
      overallEndDate
    };
  }, [tasks]);
  
  if (chartData.length === 0) {
      return (
        <Card className="flex items-center justify-center h-96 border-dashed">
            <div className="text-center text-muted-foreground">
                <h3 className="mt-4 text-sm font-semibold">Aucune tâche à afficher</h3>
                <p className="mt-1 text-xs">Veuillez vérifier les filtres ou ajouter des tâches avec des dates valides.</p>
            </div>
        </Card>
      );
  }

  return (
    <div className="w-full h-[500px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 20, bottom: 20 }}
            barCategoryGap="40%"
          >
            <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={false} />
            <XAxis 
                type="number" 
                domain={[0, 'dataMax + 2']}
                tickFormatter={(tick) => format(addDays(overallStartDate, tick), 'dd/MM')}
                interval="preserveStartEnd"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
            >
                <Label value="Timeline" offset={-10} position="insideBottom" />
            </XAxis>
            <YAxis 
                dataKey="title" 
                type="category" 
                width={150}
                tick={{ fontSize: 11, fill: 'hsl(var(--foreground))', width: 140 }}
                interval={0}
                tickLine={false}
                axisLine={false}
            />
            <Tooltip content={<CustomTooltipContent />} cursor={{fill: 'hsl(var(--accent) / 0.5)'}} />
            
            <Bar dataKey="startOffset" stackId="a" fill="transparent" isAnimationActive={false} />
            <Bar dataKey="duration" stackId="a" isAnimationActive={false}>
                {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
    </div>
  );
}
