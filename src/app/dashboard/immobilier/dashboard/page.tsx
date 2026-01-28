
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, Clock, Flag, User, FileText, Calendar, TrendingUp, TrendingDown, CircleDot, Users as UsersIcon } from 'lucide-react';
import { chantiers, jalons, risques, activitesRecentes, users } from '@/lib/data';
import type { Chantier, Jalon, Risque, ActiviteRecente, ChantierStatus, RisqueLevel } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow, isPast, differenceInDays, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import React, { useState } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const getStatusProps = (status: ChantierStatus) => {
    switch (status) {
        case 'En cours': return { icon: Clock, color: 'text-blue-500', bgColor: 'bg-blue-500/10' };
        case 'En retard': return { icon: Clock, color: 'text-orange-500', bgColor: 'bg-orange-500/10' };
        case 'Bloqué': return { icon: AlertTriangle, color: 'text-red-500', bgColor: 'bg-red-500/10' };
        case 'Terminé': return { icon: CheckCircle, color: 'text-green-500', bgColor: 'bg-green-500/10' };
        case 'Planifié': return { icon: Calendar, color: 'text-gray-500', bgColor: 'bg-gray-500/10' };
        default: return { icon: FileText, color: 'text-gray-500', bgColor: 'bg-gray-500/10' };
    }
};

const getRiskProps = (level: RisqueLevel) => {
    switch (level) {
        case 'Faible': return { color: 'text-yellow-500' };
        case 'Moyen': return { color: 'text-orange-500' };
        case 'Élevé': return { color: 'text-red-500' };
        case 'Critique': return { color: 'text-red-600' };
        default: return { color: 'text-gray-500' };
    }
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(value);
};

const MilestonesCard = ({ jalons }: { jalons: Jalon[] }) => (
    <Card className="lg:col-span-1">
        <CardHeader>
            <CardTitle className="text-sm font-medium">Prochains Jalons</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                {jalons.filter(j => !j.completed).slice(0, 4).map((jalon, index) => (
                    <div key={jalon.id} className="flex items-start gap-4">
                        <div className={cn("flex h-8 w-8 items-center justify-center rounded-full flex-shrink-0", index === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                            <Flag className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-sm font-medium">{jalon.nom}</p>
                            <p className="text-xs text-muted-foreground">{format(parseISO(jalon.date), 'dd MMM yyyy', { locale: fr })}</p>
                        </div>
                    </div>
                ))}
                {jalons.filter(j => !j.completed).length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">Aucun jalon à venir.</p>
                )}
            </div>
        </CardContent>
    </Card>
);

const RisksCard = ({ risques }: { risques: Risque[] }) => (
    <Card className="lg:col-span-1">
        <CardHeader>
            <CardTitle className="text-sm font-medium">Alertes et Risques Actifs</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="space-y-3">
                {risques.slice(0, 4).map(risque => (
                    <div key={risque.id} className="flex items-start gap-3">
                        <AlertTriangle className={cn("h-5 w-5 mt-0.5 flex-shrink-0", getRiskProps(risque.level).color)} />
                        <p className="text-sm">{risque.description}</p>
                    </div>
                ))}
                {risques.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">Aucun risque actif.</p>
                )}
            </div>
        </CardContent>
    </Card>
);

const RecentActivityCard = ({ activites }: { activites: ActiviteRecente[] }) => (
    <Card className="lg:col-span-1">
        <CardHeader>
            <CardTitle className="text-sm font-medium">Activités Récentes de l’Équipe</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                {activites.slice(0, 4).map(activite => {
                    const user = users.find(u => u.id === activite.userId);
                    return (
                        <div key={activite.id} className="flex items-start gap-3">
                             <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger>
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={user?.avatarUrl} />
                                            <AvatarFallback>{user?.avatar}</AvatarFallback>
                                        </Avatar>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{user?.name}</p>
                                    </TooltipContent>
                                </Tooltip>
                             </TooltipProvider>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    <span className="font-semibold text-foreground">{user?.name}</span> {activite.action}
                                </p>
                                <p className="text-xs text-muted-foreground">{formatDistanceToNow(parseISO(activite.date), { addSuffix: true, locale: fr })}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </CardContent>
    </Card>
);


export default function ImmobilierDashboardPage() {
    const [selectedChantierId, setSelectedChantierId] = useState(chantiers[0].id);

    const selectedChantier = chantiers.find(c => c.id === selectedChantierId) || chantiers[0];
    const chantierJalons = jalons.filter(j => j.chantierId === selectedChantier.id).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const chantierRisques = risques.filter(r => r.chantierId === selectedChantier.id && r.status !== 'Résolu');
    const chantierActivites = activitesRecentes.filter(a => a.chantierId === selectedChantier.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const budgetUsedPercentage = selectedChantier.budget > 0 ? (selectedChantier.depenses / selectedChantier.budget) * 100 : 0;

    const daysLeft = differenceInDays(parseISO(selectedChantier.endDate), new Date());
    
    const chantierEquipe = users.filter(u => u.chantiers?.includes(selectedChantier.nom));
    const equipeActive = chantierEquipe.filter(u => u.present).length;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-4 justify-between items-center">
                 <h1 className="text-xl font-bold font-headline">Tableau de Bord Immobilier</h1>
                 <Select value={String(selectedChantierId)} onValueChange={(value) => setSelectedChantierId(Number(value))}>
                    <SelectTrigger className="w-full sm:w-[280px]">
                        <SelectValue placeholder="Sélectionner un chantier" />
                    </SelectTrigger>
                    <SelectContent>
                        {chantiers.map(chantier => (
                            <SelectItem key={chantier.id} value={String(chantier.id)}>{chantier.nom}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                 <Card>
                    <CardHeader className="pb-2 flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Avancement</CardTitle>
                        <CircleDot className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">{selectedChantier.progression}%</div>
                        <Progress value={selectedChantier.progression} className="mt-2 h-2" />
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="pb-2 flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Statut</CardTitle>
                        <div className={cn("p-1.5 rounded-md", getStatusProps(selectedChantier.status).bgColor)}>
                           {React.createElement(getStatusProps(selectedChantier.status).icon, { className: cn("h-4 w-4", getStatusProps(selectedChantier.status).color) })}
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-xl font-bold">{selectedChantier.status}</div>
                         <p className="text-xs text-muted-foreground mt-1">Jours restants: {daysLeft > 0 ? daysLeft : 0}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2 flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Budget</CardTitle>
                         {budgetUsedPercentage > 90 ? <TrendingDown className="h-4 w-4 text-red-500" /> : <TrendingUp className="h-4 w-4 text-green-500" />}
                    </CardHeader>
                    <CardContent>
                        <div className="text-xl font-bold">{formatCurrency(selectedChantier.depenses)}</div>
                        <p className="text-xs text-muted-foreground mt-1">sur {formatCurrency(selectedChantier.budget)} ({budgetUsedPercentage.toFixed(1)}%)</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2 flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Ressources</CardTitle>
                        <UsersIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                         <div className="text-4xl font-bold">{chantierEquipe.length}</div>
                         <p className="text-xs text-muted-foreground mt-2">{equipeActive} membre(s) actif(s)</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2 flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Alertes Actives</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                         <div className="text-4xl font-bold">{chantierRisques.length}</div>
                         <p className="text-xs text-muted-foreground mt-2">risques nécessitant une attention</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <MilestonesCard jalons={chantierJalons} />
                <RisksCard risques={chantierRisques} />
                <RecentActivityCard activites={chantierActivites} />
            </div>
        </div>
    );
}
