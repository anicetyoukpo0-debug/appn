'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
    LayoutDashboard,
    Briefcase,
    ListTodo,
    Banknote,
    Users,
    Package,
    FolderArchive,
    MessageSquare,
    ShieldCheck,
    FileText,
    Wrench,
    AlertTriangle,
    Ticket,
    ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

const modules = [
    {
        title: 'Tableau de Bord',
        description: 'Vue d\'ensemble, KPIs et alertes.',
        icon: LayoutDashboard,
        href: '/dashboard/immobilier/dashboard',
        color: 'text-blue-600',
    },
    {
        title: 'Projets & Lots',
        description: 'Gestion des lots, étapes et livrables.',
        icon: Briefcase,
        href: '/dashboard/immobilier/projets-lots',
        color: 'text-yellow-500',
    },
    {
        title: 'Planning & Tâches',
        description: 'Gantt interactif, affectations et suivi.',
        icon: ListTodo,
        href: '/dashboard/immobilier/planning-taches',
    },
    {
        title: 'Budget & Finances',
        description: 'Suivi des coûts, devis et facturation.',
        icon: Banknote,
        href: '/dashboard/immobilier/budget-finances',
    },
    {
        title: 'Ressources Humaines',
        description: 'Équipes, présences et compétences.',
        icon: Users,
        href: '/dashboard/immobilier/collaborateurs',
        color: 'text-green-600',
    },
    {
        title: 'Matériaux & Stock',
        description: 'Inventaire, commandes et alertes.',
        icon: Package,
        href: '/dashboard/immobilier/materiaux',
        color: 'text-indigo-600',
    },
    {
        title: 'Gestion Admin & Docs',
        description: 'Plans, contrats et photos.',
        icon: FolderArchive,
        href: '/dashboard/immobilier/documents',
        color: 'text-slate-600',
    },
    {
        title: 'Messagerie & Notifications',
        description: 'Chat interne et alertes en temps réel.',
        icon: MessageSquare,
        href: '/dashboard/messagerie',
    },
    {
        title: 'Qualité & Sécurité',
        description: 'Incidents, checklists et conformité.',
        icon: ShieldCheck,
        href: '/dashboard/immobilier/qualite-securite',
    },
    {
        title: 'Rapports & Journal de Chantier',
        description: 'Rapports quotidiens et historique.',
        icon: FileText,
        href: '/dashboard/immobilier/rapports-journal',
        color: 'text-cyan-600',
    },
    {
        title: 'Machines & Équipements',
        description: 'Gestion de la flotte et maintenance.',
        icon: Wrench,
        href: '/dashboard/immobilier/vehicules',
        color: 'text-red-600',
    },
    {
        title: 'Risques',
        description: 'Identification et plans d\'action.',
        icon: AlertTriangle,
        href: '/dashboard/immobilier/risques',
    },
    {
        title: 'Tickets & Interventions',
        description: 'Suivi des pannes et anomalies.',
        icon: Ticket,
        href: '/dashboard/immobilier/tickets',
    },
];


export default function ChantiersPage() {
    const router = useRouter();
  return (
    <div className="space-y-6">
        <CardHeader className="p-0">
            <CardTitle className="text-xl font-bold font-headline">Gestion des Chantiers</CardTitle>
            <CardDescription>Une plateforme centralisée pour piloter tous les aspects de vos chantiers.</CardDescription>
        </CardHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {modules.map((module) => (
                <Link href={module.href} key={module.title}>
                    <Card className="group hover:bg-accent hover:shadow-lg transition-all duration-300 h-full flex flex-col">
                        <CardHeader className="flex-row items-start gap-4 space-y-0">
                            <div className="p-2 bg-primary/10 rounded-lg">
                                <module.icon className={cn("h-5 w-5 text-primary", module.color)} />
                            </div>
                             <div className="flex-1">
                                <CardTitle className="text-sm font-semibold">{module.title}</CardTitle>
                                <CardDescription className="text-xs mt-1">
                                    {module.description}
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="mt-auto flex justify-end p-4 pt-0">
                             <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors"/>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
    </div>
  );
}
