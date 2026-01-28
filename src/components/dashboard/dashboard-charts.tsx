"use client"

import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import type { Task } from '@/lib/types';

const productivityData = [
    { jour: 'Lun', heures: 8.5, productivité: 85 },
    { jour: 'Mar', heures: 9, productivité: 90 },
    { jour: 'Mer', heures: 8, productivité: 80 },
    { jour: 'Jeu', heures: 9, productivité: 92 },
    { jour: 'Ven', heures: 8.5, productivité: 87 },
    { jour: 'Sam', heures: 4, productivité: 60 },
    { jour: 'Dim', heures: 2, productivité: 40 },
];

const COLORS = ['hsl(140, 60%, 70%)', 'hsl(35, 100%, 75%)', 'hsl(0, 90%, 75%)'];

export function DashboardCharts({ tasks }: { tasks: Task[] }) {
    const taskStatusData = [
        { name: 'Terminé', value: tasks.filter(t => t.status === 'Terminé').length },
        { name: 'En cours', value: tasks.filter(t => t.status === 'En cours').length },
        { name: 'À faire', value: tasks.filter(t => t.status === 'À faire').length }
    ];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <Card className="lg:col-span-3">
                <CardHeader>
                    <CardTitle className="text-sm">Productivité hebdomadaire</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={productivityData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="jour" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)', fontSize: '11px' }}/>
                            <Legend wrapperStyle={{fontSize: "11px"}}/>
                            <Line type="monotone" dataKey="heures" stroke="hsl(var(--chart-1))" strokeWidth={2} name="Heures" dot={false} />
                            <Line type="monotone" dataKey="productivité" stroke="#38bdf8" strokeWidth={2} name="Productivité %" dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle className="text-sm">Répartition des tâches</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={taskStatusData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                innerRadius={50}
                                paddingAngle={5}
                                fill="#8884d8"
                                dataKey="value"
                                labelStyle={{ fontSize: '11px', fill: 'hsl(var(--foreground))' }}
                            >
                                {taskStatusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)', fontSize: '11px' }}/>
                             <Legend formatter={(value, entry, index) => <span className="text-muted-foreground text-xs">{value}</span>} />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
}