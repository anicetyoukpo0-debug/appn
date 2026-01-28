'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { chantiers as allChantiers, users as allUsers, risques as initialRisques } from '@/lib/data';
import type { Chantier, User, Risque, RisqueLevel } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, ShieldAlert, Eye, Edit } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd MMM yyyy', { locale: fr });
    } catch (error) {
        return dateString;
    }
};

const getSeverityBadge = (level: RisqueLevel) => {
    const colors: Record<RisqueLevel, string> = {
        'Faible': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        'Moyen': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
        'Élevé': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
        'Critique': 'bg-red-200 text-red-900 dark:bg-red-900/70 dark:text-red-100 border-red-500',
    };
    return <Badge className={cn("border-none text-xs", colors[level])}>{level}</Badge>;
};

const getStatusBadge = (status: Risque['status']) => {
    const colors: Record<Risque['status'], string> = {
        'Actif': 'bg-red-100 text-red-800',
        'En cours de résolution': 'bg-yellow-100 text-yellow-800',
        'Résolu': 'bg-green-100 text-green-800',
    };
    return <Badge className={cn("border-none text-xs", colors[status])}>{status}</Badge>;
};

const risqueLevels: RisqueLevel[] = ['Faible', 'Moyen', 'Élevé', 'Critique'];
const risqueStatuses: Risque['status'][] = ['Actif', 'En cours de résolution', 'Résolu'];

export default function RisquesPage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    if (!currentUser) return null;

    const [risques, setRisques] = useState<Risque[]>(initialRisques);
    const [selectedChantierId, setSelectedChantierId] = useState<'all' | number>(allChantiers[0]?.id || 'all');
    const [isNewRiskOpen, setIsNewRiskOpen] = useState(false);
    const [viewingRisk, setViewingRisk] = useState<Risque | null>(null);
    
    const initialNewRiskState: Omit<Risque, 'id' | 'dateSignalement'> = {
        chantierId: selectedChantierId === 'all' ? 0 : selectedChantierId,
        description: '',
        level: 'Moyen',
        planAction: '',
        status: 'Actif',
        responsableId: currentUser.id,
    };
    const [newRisk, setNewRisk] = useState(initialNewRiskState);

    const filteredRisques = useMemo(() => {
        return risques.filter(r => selectedChantierId === 'all' || r.chantierId === selectedChantierId);
    }, [risques, selectedChantierId]);

    const handleCreateRisk = () => {
        if (!newRisk.chantierId || !newRisk.description) {
            toast({ variant: "destructive", title: "Données invalides", description: "Veuillez sélectionner un chantier et fournir une description." });
            return;
        }
        const newRiskData: Risque = {
            id: Date.now(),
            dateSignalement: new Date().toISOString(),
            ...newRisk,
        };
        setRisques(prev => [newRiskData, ...prev]);
        toast({ title: "Risque identifié", description: "Le nouveau risque a été enregistré." });
        setIsNewRiskOpen(false);
        setNewRisk(initialNewRiskState);
    };

    const handleUpdateRisk = (risk: Risque) => {
        setRisques(prev => prev.map(r => r.id === risk.id ? risk : r));
        toast({ title: "Risque mis à jour" });
        setViewingRisk(null);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                          <ArrowLeft size={14} className="mr-2" /> Retour
                        </Button>
                        <CardTitle className="font-headline text-lg text-black dark:text-white">Gestion des Risques</CardTitle>
                        <CardDescription>Identifiez, évaluez et gérez les risques sur vos chantiers.</CardDescription>
                    </div>
                     <div className="flex gap-2">
                        <Select value={String(selectedChantierId)} onValueChange={(value) => setSelectedChantierId(value === 'all' ? 'all' : Number(value))}>
                          <SelectTrigger className="w-full sm:w-[280px]"><SelectValue placeholder="Sélectionner un chantier" /></SelectTrigger>
                          <SelectContent>
                              <SelectItem value="all">Tous les chantiers</SelectItem>
                              {allChantiers.map((chantier) => (<SelectItem key={chantier.id} value={String(chantier.id)}>{chantier.nom}</SelectItem>))}
                          </SelectContent>
                        </Select>
                        <Dialog open={isNewRiskOpen} onOpenChange={setIsNewRiskOpen}>
                            <DialogTrigger asChild><Button size="sm" className="h-9"><Plus className="w-4 h-4 mr-2" /><span className="text-white">Nouveau Risque</span></Button></DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader><DialogTitle>Identifier un nouveau risque</DialogTitle></DialogHeader>
                                <div className="space-y-4 py-2 text-xs">
                                    <div className="space-y-1">
                                        <Label>Chantier</Label>
                                        <Select value={String(newRisk.chantierId)} onValueChange={(v) => setNewRisk({...newRisk, chantierId: Number(v)})}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>{allChantiers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>)}</SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Description du risque</Label>
                                        <Textarea value={newRisk.description} onChange={(e) => setNewRisk({...newRisk, description: e.target.value})} placeholder="Ex: Risque de chute d'objets depuis l'échafaudage..."/>
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Niveau de sévérité</Label>
                                        <Select value={newRisk.level} onValueChange={(v: RisqueLevel) => setNewRisk({...newRisk, level: v})}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>{risqueLevels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Plan d'action initial</Label>
                                        <Textarea value={newRisk.planAction} onChange={(e) => setNewRisk({...newRisk, planAction: e.target.value})} placeholder="Ex: Installer des filets de protection..."/>
                                    </div>
                                </div>
                                <DialogFooter><Button onClick={handleCreateRisk}><span className="text-white">Enregistrer</span></Button></DialogFooter>
                            </DialogContent>
                        </Dialog>
                     </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[35%]">Description du Risque</TableHead>
                                <TableHead>Chantier</TableHead>
                                <TableHead>Sévérité</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead>Responsable</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredRisques.map(risk => {
                                const chantier = allChantiers.find(c => c.id === risk.chantierId);
                                const responsable = allUsers.find(u => u.id === risk.responsableId);
                                return (
                                    <TableRow key={risk.id}>
                                        <TableCell className="font-medium">{risk.description}</TableCell>
                                        <TableCell>{chantier?.nom}</TableCell>
                                        <TableCell>{getSeverityBadge(risk.level)}</TableCell>
                                        <TableCell>{getStatusBadge(risk.status)}</TableCell>
                                        <TableCell>{responsable?.name || 'N/A'}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewingRisk(risk)}>
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {viewingRisk && (
                <Dialog open={!!viewingRisk} onOpenChange={(open) => !open && setViewingRisk(null)}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-destructive"/> Détails du Risque</DialogTitle>
                            <DialogDescription>Chantier: {allChantiers.find(c => c.id === viewingRisk.chantierId)?.nom}</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4 text-sm">
                            <div><Label className="text-xs text-muted-foreground">Description</Label><p>{viewingRisk.description}</p></div>
                            <div><Label className="text-xs text-muted-foreground">Sévérité</Label><div>{getSeverityBadge(viewingRisk.level)}</div></div>
                            <div><Label className="text-xs text-muted-foreground">Date de signalement</Label><p>{formatDate(viewingRisk.dateSignalement)}</p></div>
                             <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">Statut</Label>
                                <Select value={viewingRisk.status} onValueChange={(status: Risque['status']) => setViewingRisk({...viewingRisk, status})}>
                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                    <SelectContent>{risqueStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">Plan d'action</Label>
                                <Textarea value={viewingRisk.planAction} onChange={(e) => setViewingRisk({...viewingRisk, planAction: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">Responsable</Label>
                                <Select value={String(viewingRisk.responsableId)} onValueChange={(id) => setViewingRisk({...viewingRisk, responsableId: Number(id)})}>
                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                    <SelectContent>{allUsers.map(u => <SelectItem key={u.id} value={String(u.id)}>{u.name}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setViewingRisk(null)}>Annuler</Button>
                            <Button onClick={() => handleUpdateRisk(viewingRisk)}><span className="text-white">Sauvegarder</span></Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
