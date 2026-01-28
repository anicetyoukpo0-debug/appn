
'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { chantiers as allChantiers, users as allUsers, incidents as initialIncidents, checklists as initialChecklists, checklistItems as initialChecklistItems, safetyChecklists as initialSafetyChecklists, safetyChecklistItems as initialSafetyChecklistItems } from '@/lib/data';
import type { Chantier, User, Incident, IncidentType, IncidentSeverity, Checklist, ChecklistItem, ChecklistCategory, ChecklistItemStatus, ChecklistItemSeverity, SafetyChecklist, SafetyChecklistCategory, SafetyChecklistItem } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, ShieldAlert, ListChecks, FileWarning, Check, X, Camera, Circle, HelpCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea } from '@/components/ui/scroll-area';

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd MMM yyyy', { locale: fr });
    } catch (error) {
        return dateString;
    }
};

const getSeverityBadge = (severity: IncidentSeverity | ChecklistItemSeverity) => {
    const colors: Record<IncidentSeverity | ChecklistItemSeverity, string> = {
        'Faible': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        'Moyenne': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
        'Élevée': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
        'Critique': 'bg-red-200 text-red-900 dark:bg-red-900/20 dark:text-red-200 border-red-500',
        'Mineur': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        'Majeur': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
    };
    return <Badge className={cn("border-none text-xs", colors[severity])}>{severity}</Badge>;
};

const incidentTypes: IncidentType[] = ['Incident Matériel', 'Accident Corporel', 'Problème Qualité', 'Observation Sécurité'];
const incidentSeverities: IncidentSeverity[] = ['Faible', 'Moyenne', 'Élevée', 'Critique'];
const checklistCategories: ChecklistCategory[] = ['Gros œuvre', 'Second œuvre', 'Électricité', 'Plomberie', 'Finitions', 'Réception'];
const safetyChecklistCategories: SafetyChecklistCategory[] = ['EPI', 'Engins & Véhicules', 'Électricité', 'Environnement de travail', 'Accès & Circulation'];
const checklistItemSeverities: ChecklistItemSeverity[] = ['Mineur', 'Majeur', 'Critique'];


export default function QualiteSecuritePage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    if (!currentUser) return null;

    const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
    const [checklists, setChecklists] = useState<Checklist[]>(initialChecklists);
    const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(initialChecklistItems);
    const [safetyChecklists, setSafetyChecklists] = useState<SafetyChecklist[]>(initialSafetyChecklists);
    const [safetyChecklistItems, setSafetyChecklistItems] = useState<SafetyChecklistItem[]>(initialSafetyChecklistItems);
    
    const [selectedChantierId, setSelectedChantierId] = useState<'all' | number>(allChantiers[0]?.id || 'all');
    
    const [isNewIncidentOpen, setIsNewIncidentOpen] = useState(false);
    const [newIncident, setNewIncident] = useState<Omit<Incident, 'id' | 'reportedBy' | 'isResolved'>>({
        chantierId: selectedChantierId === 'all' ? 0 : (selectedChantierId || 0),
        date: new Date().toISOString().split('T')[0],
        type: 'Observation Sécurité',
        severity: 'Moyenne',
        description: '',
        actionsTaken: '',
    });

    const [isNewChecklistOpen, setIsNewChecklistOpen] = useState(false);
    const [newChecklist, setNewChecklist] = useState<Omit<Checklist, 'id' | 'authorId' | 'createdAt'>>({
        chantierId: selectedChantierId === 'all' ? 0 : (selectedChantierId || 0),
        titre: '',
        category: 'Gros œuvre',
    });

    const [viewingChecklist, setViewingChecklist] = useState<Checklist | null>(null);

    const [isNewSafetyChecklistOpen, setIsNewSafetyChecklistOpen] = useState(false);
    const [newSafetyChecklist, setNewSafetyChecklist] = useState<Omit<SafetyChecklist, 'id' | 'authorId' | 'createdAt'>>({
        chantierId: selectedChantierId === 'all' ? 0 : (selectedChantierId || 0),
        titre: '',
        category: 'EPI',
    });
    const [viewingSafetyChecklist, setViewingSafetyChecklist] = useState<SafetyChecklist | null>(null);

    const filteredIncidents = useMemo(() => incidents.filter(i => selectedChantierId === 'all' || i.chantierId === selectedChantierId), [incidents, selectedChantierId]);
    const filteredChecklists = useMemo(() => checklists.filter(c => selectedChantierId === 'all' || c.chantierId === selectedChantierId), [checklists, selectedChantierId]);
    const filteredSafetyChecklists = useMemo(() => safetyChecklists.filter(c => selectedChantierId === 'all' || c.chantierId === selectedChantierId), [safetyChecklists, selectedChantierId]);

    const checklistsByCategory = useMemo(() => {
        return filteredChecklists.reduce((acc, checklist) => {
            const category = checklist.category;
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(checklist);
            return acc;
        }, {} as Record<ChecklistCategory, Checklist[]>);
    }, [filteredChecklists]);
    
    const safetyChecklistsByCategory = useMemo(() => {
        return filteredSafetyChecklists.reduce((acc, checklist) => {
            const category = checklist.category;
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(checklist);
            return acc;
        }, {} as Record<SafetyChecklistCategory, SafetyChecklist[]>);
    }, [filteredSafetyChecklists]);


    const handleCreateIncident = () => {
        if (!newIncident.chantierId || !newIncident.description) {
            toast({ variant: "destructive", title: "Données invalides", description: "Veuillez sélectionner un chantier et fournir une description." });
            return;
        }
        const newIncidentData: Incident = {
            id: Date.now(),
            reportedBy: currentUser.id,
            isResolved: false,
            ...newIncident,
        };
        setIncidents(prev => [newIncidentData, ...prev]);
        toast({ title: "Incident déclaré", description: `L'incident sur le chantier a été enregistré.` });
        setIsNewIncidentOpen(false);
    };

    const handleCreateChecklist = () => {
        if (!newChecklist.chantierId || !newChecklist.titre) {
            toast({ variant: "destructive", title: "Données invalides", description: "Veuillez sélectionner un chantier et un titre." });
            return;
        }
        const newChecklistData: Checklist = {
            id: Date.now(),
            authorId: currentUser.id,
            createdAt: new Date().toISOString(),
            ...newChecklist
        };
        setChecklists(prev => [newChecklistData, ...prev]);
        toast({ title: "Checklist créée" });
        setIsNewChecklistOpen(false);
    };
    
    const handleCreateSafetyChecklist = () => {
        if (!newSafetyChecklist.chantierId || !newSafetyChecklist.titre) {
            toast({ variant: "destructive", title: "Données invalides", description: "Veuillez sélectionner un chantier et un titre." });
            return;
        }
        const newChecklistData: SafetyChecklist = {
            id: Date.now(),
            authorId: currentUser.id,
            createdAt: new Date().toISOString(),
            ...newSafetyChecklist
        };
        setSafetyChecklists(prev => [newChecklistData, ...prev]);
        toast({ title: "Checklist de sécurité créée" });
        setIsNewSafetyChecklistOpen(false);
    };


    const handleItemStatusChange = (itemId: number, status: ChecklistItemStatus) => {
        setChecklistItems(prev => prev.map(item =>
            item.id === itemId
                ? { ...item, status, commentaire: status === 'Non conforme' ? item.commentaire : '', severity: status === 'Non conforme' ? item.severity : undefined }
                : item
        ));
    };

    const handleItemChange = (itemId: number, field: 'commentaire' | 'severity', value: string) => {
        setChecklistItems(prev => prev.map(item =>
            item.id === itemId ? { ...item, [field]: value } : item
        ));
    };
    
    const handleSafetyItemStatusChange = (itemId: number, status: ChecklistItemStatus) => {
        setSafetyChecklistItems(prev => prev.map(item =>
            item.id === itemId
                ? { ...item, status, commentaire: status === 'Non conforme' ? item.commentaire : '', severity: status === 'Non conforme' ? item.severity : undefined }
                : item
        ));
    };

    const handleSafetyItemChange = (itemId: number, field: 'commentaire' | 'severity', value: string) => {
        setSafetyChecklistItems(prev => prev.map(item =>
            item.id === itemId ? { ...item, [field]: value } : item
        ));
    };

    const calculateCompliance = (checklistId: number, items: (ChecklistItem | SafetyChecklistItem)[]) => {
        const relevantItems = items.filter(item => item.checklistId === checklistId);
        if (relevantItems.length === 0) return { rate: 100, color: 'bg-green-500' };
        
        const conformeCount = relevantItems.filter(item => item.status === 'Conforme').length;
        const rate = Math.round((conformeCount / relevantItems.length) * 100);
        
        let color = 'bg-green-500';
        if (rate < 100) color = 'bg-yellow-500';
        if (rate < 75) color = 'bg-red-500';

        return { rate, color };
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                          <ArrowLeft size={14} className="mr-2" /> Retour
                        </Button>
                        <CardTitle className="font-headline text-lg text-black dark:text-white">Qualité &amp; Sécurité</CardTitle>
                        <CardDescription>Suivi des incidents, de la qualité et des contrôles de sécurité sur les chantiers.</CardDescription>
                    </div>
                     <div className="flex gap-2">
                        <Select value={String(selectedChantierId)} onValueChange={(value) => setSelectedChantierId(value === 'all' ? 'all' : Number(value))}>
                          <SelectTrigger className="w-full sm:w-[280px]"><SelectValue placeholder="Sélectionner un chantier" /></SelectTrigger>
                          <SelectContent><SelectItem value="all">Tous les chantiers</SelectItem>{allChantiers.map((chantier) => (<SelectItem key={chantier.id} value={String(chantier.id)}>{chantier.nom}</SelectItem>))}</SelectContent>
                        </Select>
                     </div>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="quality">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="incidents"><FileWarning className="w-4 h-4 mr-2"/>Incidents &amp; Accidents</TabsTrigger>
                            <TabsTrigger value="quality"><ListChecks className="w-4 h-4 mr-2"/>Checklists Qualité</TabsTrigger>
                            <TabsTrigger value="security"><ShieldAlert className="w-4 h-4 mr-2"/>Contrôles Sécurité</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="incidents" className="mt-6">
                            <div className="text-right mb-4">
                                <Dialog open={isNewIncidentOpen} onOpenChange={setIsNewIncidentOpen}>
                                    <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" /><span className="text-white">Déclarer un incident</span></Button></DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader><DialogTitle>Déclarer un nouvel incident</DialogTitle></DialogHeader>
                                        <div className="space-y-4 py-2">
                                            <div className="space-y-1">
                                                <Label>Chantier</Label>
                                                <Select value={String(newIncident.chantierId)} onValueChange={(v) => setNewIncident({...newIncident, chantierId: Number(v)})}>
                                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                                    <SelectContent>{allChantiers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>)}</SelectContent>
                                                </Select>
                                            </div>
                                             <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <Label>Type</Label>
                                                    <Select value={newIncident.type} onValueChange={(v: IncidentType) => setNewIncident({...newIncident, type: v})}>
                                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                                        <SelectContent>{incidentTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1">
                                                    <Label>Sévérité</Label>
                                                    <Select value={newIncident.severity} onValueChange={(v: IncidentSeverity) => setNewIncident({...newIncident, severity: v})}>
                                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                                        <SelectContent>{incidentSeverities.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <Label htmlFor="date">Date</Label>
                                                <Input id="date" type="date" value={newIncident.date} onChange={(e) => setNewIncident({...newIncident, date: e.target.value})} />
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Description</Label>
                                                <Textarea value={newIncident.description} onChange={(e) => setNewIncident({...newIncident, description: e.target.value})} placeholder="Décrivez l'incident en détail..." />
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Actions immédiates</Label>
                                                <Textarea value={newIncident.actionsTaken} onChange={(e) => setNewIncident({...newIncident, actionsTaken: e.target.value})} placeholder="Quelles actions ont été prises suite à l'incident ?"/>
                                            </div>
                                        </div>
                                        <DialogFooter><Button onClick={handleCreateIncident}><span className="text-white">Déclarer</span></Button></DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                            <Table>
                               <TableHeader><TableRow><TableHead>Chantier</TableHead><TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Sévérité</TableHead><TableHead className="w-[30%]">Description</TableHead><TableHead>Statut</TableHead></TableRow></TableHeader>
                               <TableBody>
                                {filteredIncidents.map(incident => {
                                    const chantier = allChantiers.find(c => c.id === incident.chantierId);
                                    return (
                                        <TableRow key={incident.id}>
                                            <TableCell>{chantier?.nom}</TableCell>
                                            <TableCell>{formatDate(incident.date)}</TableCell>
                                            <TableCell><Badge variant="secondary">{incident.type}</Badge></TableCell>
                                            <TableCell>{getSeverityBadge(incident.severity)}</TableCell>
                                            <TableCell className="text-xs">{incident.description}</TableCell>
                                            <TableCell>
                                                <Badge className={cn("border-none", incident.isResolved ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800')}>
                                                    {incident.isResolved ? 'Résolu' : 'En cours'}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                               </TableBody>
                            </Table>
                        </TabsContent>

                        <TabsContent value="quality" className="mt-6">
                             <div className="text-right mb-4">
                                <Dialog open={isNewChecklistOpen} onOpenChange={setIsNewChecklistOpen}>
                                    <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" /><span className="text-white">Nouvelle Checklist</span></Button></DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader><DialogTitle>Créer une checklist</DialogTitle></DialogHeader>
                                        <div className="space-y-4 py-2">
                                            <div className="space-y-1">
                                                <Label>Titre</Label>
                                                <Input value={newChecklist.titre} onChange={(e) => setNewChecklist({...newChecklist, titre: e.target.value})} />
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Chantier</Label>
                                                <Select value={String(newChecklist.chantierId)} onValueChange={(v) => setNewChecklist({...newChecklist, chantierId: Number(v)})}>
                                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                                    <SelectContent>{allChantiers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>)}</SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Catégorie</Label>
                                                <Select value={newChecklist.category} onValueChange={(v: ChecklistCategory) => setNewChecklist({...newChecklist, category: v})}>
                                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                                    <SelectContent>{checklistCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <DialogFooter><Button onClick={handleCreateChecklist}><span className="text-white">Créer</span></Button></DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                            <Accordion type="multiple" className="w-full" defaultValue={Object.keys(checklistsByCategory)}>
                                {Object.entries(checklistsByCategory).map(([category, checklists]) => (
                                    <AccordionItem value={category} key={category}>
                                        <AccordionTrigger className="text-sm font-semibold">{category}</AccordionTrigger>
                                        <AccordionContent className="pl-2 space-y-2">
                                            {checklists.map(checklist => {
                                                const compliance = calculateCompliance(checklist.id, checklistItems);
                                                return(
                                                    <Card key={checklist.id} className="cursor-pointer hover:bg-accent/50" onClick={() => setViewingChecklist(checklist)}>
                                                        <CardContent className="p-3 flex items-center justify-between">
                                                            <div>
                                                                <p className="font-medium text-sm">{checklist.titre}</p>
                                                                <p className="text-xs text-muted-foreground">{allChantiers.find(c => c.id === checklist.chantierId)?.nom}</p>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xs">{compliance.rate}% conforme</span>
                                                                <Progress value={compliance.rate} className={cn("h-1.5 w-24", compliance.color.replace('bg-', 'bg-opacity-20'))} indicatorClassName={compliance.color} />
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                )
                                            })}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </TabsContent>

                        <TabsContent value="security" className="mt-6">
                            <div className="text-right mb-4">
                                <Dialog open={isNewSafetyChecklistOpen} onOpenChange={setIsNewSafetyChecklistOpen}>
                                    <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" /><span className="text-white">Nouvelle Checklist Sécurité</span></Button></DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader><DialogTitle>Créer une checklist de sécurité</DialogTitle></DialogHeader>
                                        <div className="space-y-4 py-2">
                                            <div className="space-y-1">
                                                <Label>Titre</Label>
                                                <Input value={newSafetyChecklist.titre} onChange={(e) => setNewSafetyChecklist({...newSafetyChecklist, titre: e.target.value})} />
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Chantier</Label>
                                                <Select value={String(newSafetyChecklist.chantierId)} onValueChange={(v) => setNewSafetyChecklist({...newSafetyChecklist, chantierId: Number(v)})}>
                                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                                    <SelectContent>{allChantiers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>)}</SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Catégorie</Label>
                                                <Select value={newSafetyChecklist.category} onValueChange={(v: SafetyChecklistCategory) => setNewSafetyChecklist({...newSafetyChecklist, category: v})}>
                                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                                    <SelectContent>{safetyChecklistCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <DialogFooter><Button onClick={handleCreateSafetyChecklist}><span className="text-white">Créer</span></Button></DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                            <Accordion type="multiple" className="w-full" defaultValue={Object.keys(safetyChecklistsByCategory)}>
                                {Object.entries(safetyChecklistsByCategory).map(([category, checklists]) => (
                                    <AccordionItem value={category} key={category}>
                                        <AccordionTrigger className="text-sm font-semibold">{category}</AccordionTrigger>
                                        <AccordionContent className="pl-2 space-y-2">
                                            {checklists.map(checklist => {
                                                const compliance = calculateCompliance(checklist.id, safetyChecklistItems);
                                                return(
                                                    <Card key={checklist.id} className="cursor-pointer hover:bg-accent/50" onClick={() => setViewingSafetyChecklist(checklist)}>
                                                        <CardContent className="p-3 flex items-center justify-between">
                                                            <div>
                                                                <p className="font-medium text-sm">{checklist.titre}</p>
                                                                <p className="text-xs text-muted-foreground">{allChantiers.find(c => c.id === checklist.chantierId)?.nom}</p>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xs">{compliance.rate}% conforme</span>
                                                                <Progress value={compliance.rate} className={cn("h-1.5 w-24", compliance.color.replace('bg-', 'bg-opacity-20'))} indicatorClassName={compliance.color} />
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                )
                                            })}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            {viewingChecklist && (
                <Dialog open={!!viewingChecklist} onOpenChange={(open) => !open && setViewingChecklist(null)}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>{viewingChecklist.titre}</DialogTitle>
                            <DialogDescription>{allChantiers.find(c => c.id === viewingChecklist.chantierId)?.nom} - {viewingChecklist.category}</DialogDescription>
                        </DialogHeader>
                        <ScrollArea className="max-h-[60vh] -mx-6 px-6">
                            <div className="space-y-4 py-4">
                                {checklistItems.filter(item => item.checklistId === viewingChecklist.id).map(item => (
                                    <div key={item.id} className="p-3 border rounded-lg space-y-3">
                                        <div className="flex justify-between items-start">
                                            <p className="font-medium text-sm pr-4">{item.pointDeControle}</p>
                                            <RadioGroup
                                                value={item.status}
                                                onValueChange={(status: ChecklistItemStatus) => handleItemStatusChange(item.id, status)}
                                                className="flex gap-4"
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="Conforme" id={`status-conforme-${item.id}`} className="text-green-500 border-green-500"/>
                                                    <Label htmlFor={`status-conforme-${item.id}`} className="text-xs">Conforme</Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="Non conforme" id={`status-nonconforme-${item.id}`} className="text-red-500 border-red-500"/>
                                                    <Label htmlFor={`status-nonconforme-${item.id}`} className="text-xs">Non conforme</Label>
                                                </div>
                                                 <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="N/A" id={`status-na-${item.id}`} />
                                                    <Label htmlFor={`status-na-${item.id}`} className="text-xs">N/A</Label>
                                                </div>
                                            </RadioGroup>
                                        </div>
                                        {item.status === 'Non conforme' && (
                                            <div className="pl-4 border-l-2 border-red-500/50 space-y-3">
                                                <div className="grid w-full gap-1.5">
                                                    <Label htmlFor={`comment-${item.id}`} className="text-xs">Commentaire (obligatoire)</Label>
                                                    <Textarea 
                                                        id={`comment-${item.id}`} 
                                                        placeholder="Expliquez la non-conformité..." 
                                                        value={item.commentaire}
                                                        onChange={(e) => handleItemChange(item.id, 'commentaire', e.target.value)}
                                                        className="text-xs"
                                                    />
                                                </div>
                                                <div className="grid w-full max-w-sm items-center gap-1.5">
                                                    <Label className="text-xs">Sévérité</Label>
                                                    <Select value={item.severity} onValueChange={(v: ChecklistItemSeverity) => handleItemChange(item.id, 'severity', v)}>
                                                        <SelectTrigger className="h-8 text-xs"><SelectValue/></SelectTrigger>
                                                        <SelectContent>{checklistItemSeverities.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}</SelectContent>
                                                    </Select>
                                                </div>
                                                <Button variant="outline" size="sm" className="text-xs"><Camera className="w-3.5 h-3.5 mr-2" />Ajouter une photo</Button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                        <DialogFooter>
                            <Button onClick={() => setViewingChecklist(null)}><span className="text-white">Terminé</span></Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}

            {viewingSafetyChecklist && (
                <Dialog open={!!viewingSafetyChecklist} onOpenChange={(open) => !open && setViewingSafetyChecklist(null)}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>{viewingSafetyChecklist.titre}</DialogTitle>
                            <DialogDescription>{allChantiers.find(c => c.id === viewingSafetyChecklist.chantierId)?.nom} - {viewingSafetyChecklist.category}</DialogDescription>
                        </DialogHeader>
                        <ScrollArea className="max-h-[60vh] -mx-6 px-6">
                            <div className="space-y-4 py-4">
                                {safetyChecklistItems.filter(item => item.checklistId === viewingSafetyChecklist.id).map(item => (
                                    <div key={item.id} className="p-3 border rounded-lg space-y-3">
                                        <div className="flex justify-between items-start">
                                            <p className="font-medium text-sm pr-4">{item.pointDeControle}</p>
                                            <RadioGroup
                                                value={item.status}
                                                onValueChange={(status: ChecklistItemStatus) => handleSafetyItemStatusChange(item.id, status)}
                                                className="flex gap-4"
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="Conforme" id={`s-status-conforme-${item.id}`} className="text-green-500 border-green-500"/>
                                                    <Label htmlFor={`s-status-conforme-${item.id}`} className="text-xs">Conforme</Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="Non conforme" id={`s-status-nonconforme-${item.id}`} className="text-red-500 border-red-500"/>
                                                    <Label htmlFor={`s-status-nonconforme-${item.id}`} className="text-xs">Non conforme</Label>
                                                </div>
                                                 <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="N/A" id={`s-status-na-${item.id}`} />
                                                    <Label htmlFor={`s-status-na-${item.id}`} className="text-xs">N/A</Label>
                                                </div>
                                            </RadioGroup>
                                        </div>
                                        {item.status === 'Non conforme' && (
                                            <div className="pl-4 border-l-2 border-red-500/50 space-y-3">
                                                <div className="grid w-full gap-1.5">
                                                    <Label htmlFor={`s-comment-${item.id}`} className="text-xs">Commentaire (obligatoire)</Label>
                                                    <Textarea 
                                                        id={`s-comment-${item.id}`} 
                                                        placeholder="Expliquez la non-conformité..." 
                                                        value={item.commentaire}
                                                        onChange={(e) => handleSafetyItemChange(item.id, 'commentaire', e.target.value)}
                                                        className="text-xs"
                                                    />
                                                </div>
                                                <div className="grid w-full max-w-sm items-center gap-1.5">
                                                    <Label className="text-xs">Sévérité</Label>
                                                    <Select value={item.severity} onValueChange={(v: ChecklistItemSeverity) => handleSafetyItemChange(item.id, 'severity', v)}>
                                                        <SelectTrigger className="h-8 text-xs"><SelectValue/></SelectTrigger>
                                                        <SelectContent>{checklistItemSeverities.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}</SelectContent>
                                                    </Select>
                                                </div>
                                                <Button variant="outline" size="sm" className="text-xs"><Camera className="w-3.5 h-3.5 mr-2" />Ajouter une photo</Button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                        <DialogFooter>
                            <Button onClick={() => setViewingSafetyChecklist(null)}><span className="text-white">Terminé</span></Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
