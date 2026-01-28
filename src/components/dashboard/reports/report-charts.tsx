
"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Project, Task, TimeEntry } from '@/lib/types';
import { users } from '@/lib/data';

interface ReportChartsProps {
    projects: Project[];
    tasks: Task[];
    timeEntries: TimeEntry[];
}

export function ReportCharts({ projects, tasks, timeEntries }: ReportChartsProps) {
    const projectProgressData = projects.map(p => ({
        name: p.name,
        Progression: p.progress,
        isLate: p.status === 'En retard'
    }));

    const teamProductivityData = users.filter(u => u.role === 'COLLABORATEUR').map(user => {
        const userTasks = tasks.filter(t => t.assignedTo === user.id);
        const userTime = timeEntries.filter(te => te.userId === user.id).reduce((sum, te) => sum + te.totalHours, 0);
        return {
            name: user.name,
            'Tâches complétées': userTasks.filter(t => t.status === 'Terminé').length,
            'Heures enregistrées': userTime,
        };
    });

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm">Progression des projets</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={projectProgressData} layout="vertical" margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" domain={[0, 100]} tickFormatter={(tick) => `${tick}%`} />
                            <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(value) => `${value}%`} />
                            <Legend wrapperStyle={{fontSize: "11px"}}/>
                            <Bar dataKey="Progression" barSize={20}>
                                {projectProgressData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.isLate ? '#ef4444' : '#3b82f6'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm">Productivité de l'équipe</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={teamProductivityData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                            <YAxis />
                            <Tooltip />
                            <Legend wrapperStyle={{fontSize: "11px"}}/>
                            <Bar dataKey="Tâches complétées" fill="#8884d8" barSize={30} />
                            <Bar dataKey="Heures enregistrées" fill="#82ca9d" barSize={30} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
}
