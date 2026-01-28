
'use client';

import { useAuth } from "@/components/auth/auth-provider";
import { RoleBadge } from "@/components/shared/role-badge";
import { getFilteredData, users as allUsers, tasks as allTasks, timeEntries as allTimeEntries, projects as allProjects } from "@/lib/data";
import { calculateKPIs } from "@/lib/utils";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { CheckSquare, Clock, FileText, BarChart3 } from "lucide-react";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { RecentTasks } from "@/components/dashboard/recent-tasks";

export default function DashboardPage() {
    const { currentUser } = useAuth();
    
    if (!currentUser) return null;

    const { projects, tasks, timeEntries } = getFilteredData(currentUser);
    const kpis = calculateKPIs(tasks, timeEntries, projects);
    
    const roleDescriptions = {
        'ADMIN': 'Vue globale de l\'entreprise',
        'MANAGER': 'Tableau de bord de gestion d\'équipe',
        'COLLABORATEUR': 'Mes informations'
    };

    const greetingName = currentUser.name === 'Directeur Général' ? 'monsieur le directeur' : currentUser.name;

    return (
        <div className="space-y-6">
            <div className="bg-secondary rounded-lg border border-secondary p-6 text-foreground">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold font-headline text-black dark:text-white">
                            Bonjour, {greetingName}
                        </h2>
                        <p className="text-xs text-muted-foreground mt-1">
                            {roleDescriptions[currentUser.role]}
                        </p>
                    </div>
                    <RoleBadge role={currentUser.role} />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                    title="Taux de productivité"
                    value={`${kpis.taskCompletionRate}%`}
                    icon={CheckSquare}
                    iconBgClass="bg-green-500/10 text-green-500"
                    trend="+5% ce mois"
                />
                <KpiCard
                    title="Heures travaillées"
                    value={`${kpis.totalHours}h`}
                    icon={Clock}
                    iconBgClass="bg-blue-500/10 text-blue-500"
                    footerText={`Moyenne: ${kpis.avgHoursPerDay}h/jour`}
                />
                <KpiCard
                    title="Projets actifs"
                    value={String(kpis.activeProjects)}
                    icon={FileText}
                    iconBgClass="bg-purple-500/10 text-purple-500"
                    footerText={`Progression: ${kpis.avgProjectProgress}%`}
                />
                <KpiCard
                    title="Tâches totales"
                    value={String(kpis.totalTasks)}
                    icon={BarChart3}
                    iconBgClass="bg-orange-500/10 text-orange-500"
                    footerText={`Complétées: ${kpis.completedTasks}`}
                />
            </div>
            
            <DashboardCharts tasks={tasks} />
            
            <RecentTasks tasks={tasks} />

        </div>
    );
}
