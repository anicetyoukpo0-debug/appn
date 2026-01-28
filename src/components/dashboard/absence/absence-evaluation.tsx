'use client';

import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculateAbsenceData } from '@/lib/utils';
import type { User, TimeEntry, Request } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';

interface AbsenceEvaluationDashboardProps {
    users: User[];
    timeEntries: TimeEntry[];
    requests: Request[];
}

const getAbsenceColor = (rate: number) => {
    if (rate <= 5) return 'text-green-600';
    if (rate > 5 && rate <= 15) return 'text-yellow-600';
    return 'text-red-600';
};

const getAbsenceBgColor = (rate: number) => {
    if (rate <= 5) return 'bg-green-500';
    if (rate > 5 && rate <= 15) return 'bg-yellow-500';
    return 'bg-red-500';
};

const getRechartsColor = (rate: number) => {
    if (rate <= 5) return 'hsl(var(--chart-2))';
    if (rate > 5 && rate <= 15) return 'hsl(var(--chart-4))';
    return 'hsl(var(--destructive))';
};


export function AbsenceEvaluationDashboard({ users, timeEntries, requests }: AbsenceEvaluationDashboardProps) {
    const [period, setPeriod] = useState<'week' | 'month'>('month');

    const absenceData = calculateAbsenceData(users, timeEntries, requests, period)
        .filter(u => users.find(user => user.id === u.userId)?.role === 'COLLABORATEUR')
        .sort((a, b) => b.absenceRate - a.absenceRate);
    
    const dataByDepartment = useMemo(() => {
        return absenceData.reduce((acc, data) => {
            const department = data.department || 'Sans département';
            if (!acc[department]) {
                acc[department] = [];
            }
            acc[department].push(data);
            return acc;
        }, {} as Record<string, typeof absenceData>);
    }, [absenceData]);
    
    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="font-headline text-lg">Évaluation du Taux d’Absence</CardTitle>
                        <CardDescription>Analyse de l'assiduité des collaborateurs.</CardDescription>
                    </div>
                    <Select value={period} onValueChange={(value: 'week' | 'month') => setPeriod(value)}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Choisir une période" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="month">Ce mois</SelectItem>
                            <SelectItem value="week">Cette semaine</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent className="space-y-8">
                <div>
                    <h3 className="text-sm font-medium mb-4">Taux d'absence par collaborateur</h3>
                     <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[250px]">Collaborateur</TableHead>
                                    <TableHead>Taux d'absence</TableHead>
                                    <TableHead>Heures manquantes</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {Object.entries(dataByDepartment).map(([department, departmentData]) => (
                                    <React.Fragment key={department}>
                                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                                            <TableCell colSpan={3} className="py-2 px-4 font-semibold text-foreground">
                                                {department}
                                            </TableCell>
                                        </TableRow>
                                        {departmentData.map(data => (
                                            <TableRow key={data.userId}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="h-8 w-8">
                                                            <AvatarFallback>{data.avatar}</AvatarFallback>
                                                        </Avatar>
                                                        <span className="font-medium">{data.name}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <span className={cn("font-semibold text-lg", getAbsenceColor(data.absenceRate))}>
                                                            {data.absenceRate}%
                                                        </span>
                                                        <Progress value={data.absenceRate} className={cn("h-2 w-24", getAbsenceBgColor(data.absenceRate).replace('bg-','bg-opacity-20'))} indicatorClassName={getAbsenceBgColor(data.absenceRate)} />

                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-semibold">{data.missingHours}h</span>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>

                <div>
                    <h3 className="text-sm font-medium mb-4">Comparaison des Taux d'Absence</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={absenceData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                            <YAxis tickFormatter={(value) => `${value}%`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                                labelStyle={{ fontWeight: 'bold' }}
                                formatter={(value: number) => [`${value}%`, "Taux d'absence"]}
                            />
                            <Bar dataKey="absenceRate" name="Taux d'absence">
                                {absenceData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={getRechartsColor(entry.absenceRate)} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
