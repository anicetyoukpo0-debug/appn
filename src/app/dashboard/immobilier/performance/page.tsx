'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { getFilteredData } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, TrendingUp, TrendingDown, Target, Wallet, CalendarClock, ShieldAlert } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { format, differenceInDays, parseISO, isAfter } from 'date-fns';

const formatCurrency = (value: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(value);

const COLORS = ['hsl(var(--chart-2))', 'hsl(var(--chart-1))', 'hsl(var(--muted))', 'hsl(var(--destructive))'];

export default function PerformancePage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    if (!currentUser) return null;

    const { chantiers, tasks, depenses, risques, incidents, users, timeEntries } = getFilteredData(currentUser);
    const [selectedChantierId, setSelectedChantierId] = useState<'all' | number>('all');

    const filteredData = useMemo(() => {
        if (selectedChantierId === 'all') {
            return { chantiers, tasks, depenses, risques, incidents };
        }
        const chantier = chantiers.find(c => c.id === selectedChantierId);
        return {
            chantiers: chantier ? [chantier] : [],
            tasks: tasks.filter(t => t.projectId === selectedChantierId),
            depenses: depenses.filter(d => d.chantierId === selectedChantierId),
            risques: risques.filter(r => r.chantierId === selectedChantierId),
            incidents: incidents.filter(i => i.chantierId === selectedChantierId),
        };
    }, [selectedChantierId, chantiers, tasks, depenses, risques, incidents]);

    const kpis = useMemo(() => {
        const totalBudget = filteredData.chantiers.reduce((acc, c) => acc + c.budget, 0);
        const totalDepenses = filteredData.chantiers.reduce((acc, c) => acc + c.depenses, 0);
        const budgetUsage = totalBudget > 0 ? (totalDepenses / totalBudget) * 100 : 0;

        const onTimeTasks = filteredData.tasks.filter(t => t.status === 'Terminé' && !isAfter(parseISO(t.deadline), new Date())).length;
        const totalCompletedTasks = filteredData.tasks.filter(t => t.status === 'Terminé').length;
        const scheduleAdherence = totalCompletedTasks > 0 ? (onTimeTasks / totalCompletedTasks) * 100 : 0;
        
        const avgProgress = filteredData.chantiers.length > 0
            ? filteredData.chantiers.reduce((acc, c) => acc + c.progression, 0) / filteredData.chantiers.length
            : 0;

        const activeRisks = filteredData.risques.filter(r => r.status === 'Actif').length;

        return {
            avgProgress: avgProgress.toFixed(0),
            budgetUsage: budgetUsage.toFixed(0),
            scheduleAdherence: scheduleAdherence.toFixed(0),
            activeRisks,
        };
    }, [filteredData]);

    const budgetChartData = filteredData.chantiers.map(c => ({
        name: c.nom.length > 15 ? `${c.nom.substring(0, 15)}...` : c.nom,
        Budget: c.budget,
        Dépenses: c.depenses,
    }));
    
    const taskStatusChartData = [
        { name: 'Terminé', value: filteredData.tasks.filter(t => t.status === 'Terminé').length },
        { name: 'En cours', value: filteredData.tasks.filter(t => t.status === 'En cours').length },
        { name: 'À faire', value: filteredData.tasks.filter(t => t.status === 'À faire').length },
        { name: 'En retard', value: filteredData.tasks.filter(t => t.status === 'En retard').length },
    ].filter(item => item.value > 0);

    return (
        <div className="space-y-6">
             <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                          <ArrowLeft size={14} className="mr-2" /> Retour
                        </Button>
                        <CardTitle className="font-headline text-lg text-black dark:text-white">Analyse & Performance</CardTitle>
                        <CardDescription>Évaluez la performance globale de vos chantiers.</CardDescription>
                    </div>
                    <Select value={String(selectedChantierId)} onValueChange={(value) => setSelectedChantierId(value === 'all' ? 'all' : Number(value))}>
                      <SelectTrigger className="w-full sm:w-[280px]"><SelectValue placeholder="Sélectionner un chantier" /></SelectTrigger>
                      <SelectContent>
                          <SelectItem value="all">Tous les chantiers</SelectItem>
                          {chantiers.map((chantier) => (<SelectItem key={chantier.id} value={String(chantier.id)}>{chantier.nom}</SelectItem>))}
                      </SelectContent>
                    </Select>
                </CardHeader>
             </Card>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                 <Card>
                    <CardHeader className="pb-2 flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Avancement Moyen</CardTitle><Target className="h-4 w-4 text-muted-foreground"/></CardHeader>
                    <CardContent><div className="text-3xl font-bold">{kpis.avgProgress}%</div></CardContent>
                </Card>
                 <Card>
                    <CardHeader className="pb-2 flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Utilisation Budget</CardTitle><Wallet className="h-4 w-4 text-muted-foreground"/></CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{kpis.budgetUsage}%</div>
                        <p className="text-xs text-muted-foreground">{formatCurrency(filteredData.chantiers.reduce((acc,c) => acc+c.depenses, 0))} / {formatCurrency(filteredData.chantiers.reduce((acc,c) => acc+c.budget, 0))}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="pb-2 flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Respect des Délais</CardTitle><CalendarClock className="h-4 w-4 text-muted-foreground"/></CardHeader>
                    <CardContent><div className="text-3xl font-bold">{kpis.scheduleAdherence}%</div><p className="text-xs text-muted-foreground">de tâches terminées à temps</p></CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2 flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Risques Actifs</CardTitle><ShieldAlert className="h-4 w-4 text-muted-foreground"/></CardHeader>
                    <CardContent><div className="text-3xl font-bold">{kpis.activeRisks}</div><p className="text-xs text-muted-foreground">risques nécessitant une action</p></CardContent>
                </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader><CardTitle className="text-sm">Budget vs Dépenses par Chantier</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={budgetChartData} margin={{ right: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={50} />
                                <YAxis tickFormatter={(val) => `${val / 1000000}M`} />
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Legend wrapperStyle={{fontSize: "11px"}}/>
                                <Bar dataKey="Budget" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="Dépenses" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader><CardTitle className="text-sm">Répartition des Tâches</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={taskStatusChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                {taskStatusChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                                </Pie>
                                <Tooltip />
                                <Legend wrapperStyle={{fontSize: "11px"}}/>
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

        </div>
    );
}
