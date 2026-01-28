'use client';

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { chantiers as initialChantiers, users as allUsers, jalons as allJalons } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Plus, Eye, Edit, Trash2, Search, Upload, FileText as FileIcon, CheckCircle, Package, HardHat, Building2, Calendar, Milestone, AlertTriangle, ArrowLeft } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import type { Chantier, ChantierStatus, User, Jalon } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format, parseISO, isPast } from "date-fns";
import { fr } from "date-fns/locale";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

const initialNewChantierState: Omit<Chantier, 'id'> = {
    nom: "",
    adresse: "",
    status: "Planifié",
    progression: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: "",
    budget: 0,
    depenses: 0,
    chefDeChantierId: 0,
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(value);
};

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd MMM yyyy', { locale: fr });
    } catch (error) {
        return dateString;
    }
};

const getStatusBadge = (status: ChantierStatus) => {
    const colors: Record<ChantierStatus, string> = {
        'Planifié': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100',
        'En cours': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        'Terminé': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        'En retard': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
        'Bloqué': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };
    return <Badge className={cn("border-none text-xs", colors[status])}>{status}</Badge>;
};

const lots = ['Gros œuvre', 'Second œuvre', 'Électricité', 'Plomberie', 'CVC', 'Peinture', 'Aménagements extérieurs'];
const mockPlans = [
    { name: 'Plan architectural - RDC.pdf', size: '2.5 MB' },
    { name: 'Plan de structure - Fondations.dwg', size: '5.1 MB' },
    { name: 'Plan électrique - TGBT.pdf', size: '1.2 MB' },
];

export default function ProjetsLotsPage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    const [chantiers, setChantiers] = useState<Chantier[]>(initialChantiers);
    const [selectedChantier, setSelectedChantier] = useState<Chantier | null>(null);
    const [chantierToDelete, setChantierToDelete] = useState<Chantier | null>(null);
    const [newChantier, setNewChantier] = useState(initialNewChantierState);
    const [isEditing, setIsEditing] = useState(false);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [isNewChantierDialogOpen, setIsNewChantierDialogOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const { toast } = useToast();

    const chefsDeChantier = useMemo(() => allUsers.filter(u => u.role === 'AgentTerrain' || u.role === 'AdminImmobilier'), []);

    const handleViewChantier = (chantier: Chantier) => {
        setSelectedChantier({ ...chantier });
        setIsEditing(false);
        setIsViewDialogOpen(true);
    };

    const handleEditChantier = (chantier: Chantier) => {
        setSelectedChantier({ ...chantier });
        setIsEditing(true);
        setIsViewDialogOpen(true);
    };

    const handleOpenNewChantierDialog = () => {
        setNewChantier(initialNewChantierState);
        setIsNewChantierDialogOpen(true);
    };

    const handleSaveChanges = () => {
        if (selectedChantier) {
            setChantiers(chantiers.map(c => c.id === selectedChantier.id ? selectedChantier : c));
            toast({ title: "Chantier mis à jour", description: `Le chantier "${selectedChantier.nom}" a été mis à jour.` });
            setIsViewDialogOpen(false);
            setSelectedChantier(null);
        }
    };
    
    const handleCreateChantier = () => {
        if (!newChantier.nom || !newChantier.endDate || !newChantier.chefDeChantierId) {
             toast({ variant: "destructive", title: "Champs obligatoires manquants" });
            return;
        }
        const newChantierData: Chantier = { id: Date.now(), ...newChantier };
        setChantiers(prev => [newChantierData, ...prev]);
        toast({ title: "Chantier créé", description: `Le chantier "${newChantier.nom}" a été ajouté.` });
        setIsNewChantierDialogOpen(false);
    };

    const handleDeleteChantier = () => {
        if (chantierToDelete) {
            setChantiers(chantiers.filter(c => c.id !== chantierToDelete.id));
            toast({ title: "Chantier supprimé", description: `Le chantier "${chantierToDelete.nom}" a été supprimé.` });
            setChantierToDelete(null);
        }
    };

    const filteredChantiers = chantiers.filter(c => c.nom.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                            <ArrowLeft size={14} className="mr-2" /> Retour
                        </Button>
                        <CardTitle className="font-headline text-lg text-black dark:text-white">Gestion des Chantiers, Projets & Lots</CardTitle>
                        <CardDescription>Créez, suivez et gérez tous vos chantiers immobiliers.</CardDescription>
                    </div>
                    <Button size="sm" className="text-xs h-8" onClick={handleOpenNewChantierDialog}>
                        <Plus size={14} className="mr-2" /> <span className="text-white">Nouveau Chantier</span>
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="mb-6">
                        <div className="relative w-full max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Rechercher un chantier..." className="pl-8 h-9 text-xs" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50 hover:bg-muted/50">
                                    <TableHead className="w-[30%]">Chantier</TableHead>
                                    <TableHead>Statut</TableHead>
                                    <TableHead>Progression</TableHead>
                                    <TableHead>Échéance</TableHead>
                                    <TableHead>Budget</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredChantiers.map(chantier => (
                                    <TableRow key={chantier.id} className="cursor-pointer" onClick={() => handleViewChantier(chantier)}>
                                        <TableCell className="font-medium text-foreground">{chantier.nom}</TableCell>
                                        <TableCell>{getStatusBadge(chantier.status)}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Progress value={chantier.progression} className="h-1.5 w-20" />
                                                <span className="text-xs text-muted-foreground">{chantier.progression}%</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{formatDate(chantier.endDate)}</TableCell>
                                        <TableCell>{formatCurrency(chantier.budget)}</TableCell>
                                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditChantier(chantier)}><Edit size={16} /></Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setChantierToDelete(chantier)}><Trash2 size={16} /></Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="sm:max-w-2xl bg-card">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-base">
                            <Building2 className="h-5 w-5 text-primary" />
                            {selectedChantier?.nom}
                        </DialogTitle>
                        <DialogDescription>{selectedChantier?.adresse}</DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="max-h-[70vh] pr-4">
                        {selectedChantier && (
                            <div className="space-y-6 py-4">
                                {/* Section Details */}
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                                    <div><Label>Statut</Label><div className="mt-1">{getStatusBadge(selectedChantier.status)}</div></div>
                                    <div><Label>Chef de chantier</Label><p className="font-medium">{allUsers.find(u => u.id === selectedChantier.chefDeChantierId)?.name || 'N/A'}</p></div>
                                    <div><Label>Échéance</Label><p className="font-medium">{formatDate(selectedChantier.endDate)}</p></div>
                                    <div><Label>Budget</Label><p className="font-medium">{formatCurrency(selectedChantier.budget)}</p></div>
                                    <div><Label>Dépenses</Label><p className="font-medium">{formatCurrency(selectedChantier.depenses)}</p></div>
                                </div>
                                <div>
                                    <Label>Progression</Label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Progress value={selectedChantier.progression} className="h-2" />
                                        <span className="font-semibold text-sm">{selectedChantier.progression}%</span>
                                    </div>
                                </div>

                                 {/* Section Jalons */}
                                <div>
                                    <h4 className="flex items-center gap-2 font-semibold text-sm mb-2"><Milestone className="h-4 w-4 text-primary"/>Étapes & Livrables</h4>
                                    <div className="space-y-3">
                                        {allJalons.filter(j => j.chantierId === selectedChantier.id).map(jalon => (
                                            <div key={jalon.id} className="flex items-center justify-between text-xs p-2 bg-muted/50 rounded-md">
                                                <div className="flex items-center gap-2">
                                                    {jalon.completed ? <CheckCircle className="h-4 w-4 text-green-500"/> : <Calendar className={cn("h-4 w-4", isPast(parseISO(jalon.date)) ? 'text-red-500' : 'text-muted-foreground')}/>}
                                                    <span className={cn(jalon.completed && "line-through text-muted-foreground")}>{jalon.nom}</span>
                                                </div>
                                                <span className={cn("font-medium", jalon.completed ? 'text-muted-foreground' : isPast(parseISO(jalon.date)) && 'text-red-500')}>{formatDate(jalon.date)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Section Lots */}
                                <div>
                                    <h4 className="flex items-center gap-2 font-semibold text-sm mb-2"><HardHat className="h-4 w-4 text-primary"/>Lots Techniques</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {lots.map(lot => <Badge key={lot} variant="secondary">{lot}</Badge>)}
                                    </div>
                                </div>

                                {/* Section Plans */}
                                <div>
                                    <h4 className="flex items-center gap-2 font-semibold text-sm mb-2"><FileIcon className="h-4 w-4 text-primary"/>Plans du Projet</h4>
                                    <div className="space-y-2">
                                        {mockPlans.map(plan => (
                                            <div key={plan.name} className="flex items-center justify-between p-2 border rounded-md text-xs">
                                                <div className="flex items-center gap-2">
                                                    <FileIcon className="h-5 w-5 text-muted-foreground" />
                                                    <div>
                                                        <p className="font-medium text-foreground">{plan.name}</p>
                                                        <p className="text-muted-foreground">{plan.size}</p>
                                                    </div>
                                                </div>
                                                <Button variant="outline" size="sm" className="text-xs h-7">Télécharger</Button>
                                            </div>
                                        ))}
                                    </div>
                                    <Button variant="outline" size="sm" className="mt-4 w-full"><Upload className="h-4 w-4 mr-2" />Charger un nouveau plan</Button>
                                </div>
                            </div>
                        )}
                    </ScrollArea>
                    <DialogFooter>
                        {isEditing && <Button onClick={handleSaveChanges} size="sm" className="text-xs"><span className="text-white">Sauvegarder</span></Button>}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            
            <Dialog open={isNewChantierDialogOpen} onOpenChange={setIsNewChantierDialogOpen}>
                 <DialogContent className="sm:max-w-md bg-card">
                    <DialogHeader>
                        <DialogTitle className="text-sm">Nouveau Chantier</DialogTitle>
                        <DialogDescription className="text-xs">Remplissez les informations pour créer un nouveau chantier.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4 text-xs">
                        <div className="space-y-1">
                            <Label htmlFor="nom">Nom du chantier <span className="text-destructive">*</span></Label>
                            <Input id="nom" value={newChantier.nom} onChange={(e) => setNewChantier({...newChantier, nom: e.target.value})} className="h-8 text-xs" />
                        </div>
                         <div className="space-y-1">
                            <Label htmlFor="adresse">Adresse</Label>
                            <Input id="adresse" value={newChantier.adresse} onChange={(e) => setNewChantier({...newChantier, adresse: e.target.value})} className="h-8 text-xs" />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="chef">Chef de chantier <span className="text-destructive">*</span></Label>
                             <Select value={String(newChantier.chefDeChantierId)} onValueChange={(value) => setNewChantier({...newChantier, chefDeChantierId: Number(value)})}>
                                <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Sélectionner..." /></SelectTrigger>
                                <SelectContent>
                                    {chefsDeChantier.map(user => <SelectItem key={user.id} value={String(user.id)} className="text-xs">{user.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label htmlFor="startDate">Date de début</Label>
                                <Input id="startDate" type="date" value={newChantier.startDate} onChange={(e) => setNewChantier({...newChantier, startDate: e.target.value})} className="h-8 text-xs" />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="endDate">Échéance <span className="text-destructive">*</span></Label>
                                <Input id="endDate" type="date" value={newChantier.endDate} onChange={(e) => setNewChantier({...newChantier, endDate: e.target.value})} className="h-8 text-xs" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="budget">Budget prévisionnel</Label>
                            <Input id="budget" type="number" value={newChantier.budget} onChange={(e) => setNewChantier({...newChantier, budget: Number(e.target.value)})} className="h-8 text-xs" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleCreateChantier} size="sm" className="text-xs"><span className="text-white">Créer le chantier</span></Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

             <AlertDialog open={!!chantierToDelete} onOpenChange={(open) => !open && setChantierToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                        <AlertDialogDescription>Êtes-vous sûr de vouloir supprimer le chantier "{chantierToDelete?.nom}" ? Cette action est irréversible.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteChantier} variant="destructive">Supprimer</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
