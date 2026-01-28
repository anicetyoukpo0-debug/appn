'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { 
    prestataires as initialPrestataires,
    tasks as allTasks
} from '@/lib/data';
import type { Prestataire, PrestataireCategory, PrestataireStatus } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Edit, Trash2, Eye, Search, Star, Phone, Mail, Globe, HardHat } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

const prestataireCategories: PrestataireCategory[] = ['Gros œuvre', 'Second œuvre', 'Fluides', 'Bureau d\'études', 'Contrôle technique', 'Autre'];
const prestataireStatuses: PrestataireStatus[] = ['Actif', 'Inactif', 'En validation'];

const initialNewPrestataireState: Omit<Prestataire, 'id' | 'rating'> = {
    name: '',
    category: 'Autre',
    specialty: '',
    status: 'Actif',
    contactName: '',
    phone: '',
    email: '',
    address: '',
};

const getStatusBadge = (status: PrestataireStatus) => {
    const colors: Record<PrestataireStatus, string> = {
        'Actif': 'bg-green-100 text-green-800',
        'Inactif': 'bg-gray-100 text-gray-800',
        'En validation': 'bg-yellow-100 text-yellow-800',
    };
    return <Badge className={cn("border-none text-xs", colors[status])}>{status}</Badge>;
};

const StarRating = ({ rating, size = 'sm' }: { rating: number, size?: 'sm' | 'md' }) => {
    const starSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
    return (
        <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
            <Star key={i} className={cn(starSize, i < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300")} />
            ))}
        </div>
    );
};

export default function PrestatairesPage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    if (!currentUser) return null;

    const [prestataires, setPrestataires] = useState<Prestataire[]>(initialPrestataires);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<PrestataireCategory | 'all'>('all');
    const [statusFilter, setStatusFilter] = useState<PrestataireStatus | 'all'>('all');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPrestataire, setEditingPrestataire] = useState<Prestataire | null>(null);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [viewingPrestataire, setViewingPrestataire] = useState<Prestataire | null>(null);
    const [prestataireToDelete, setPrestataireToDelete] = useState<Prestataire | null>(null);

    const filteredPrestataires = useMemo(() => {
        return prestataires.filter(f => {
            const searchMatch = f.name.toLowerCase().includes(searchTerm.toLowerCase()) || f.specialty.toLowerCase().includes(searchTerm.toLowerCase());
            const categoryMatch = categoryFilter === 'all' || f.category === categoryFilter;
            const statusMatch = statusFilter === 'all' || f.status === statusFilter;
            return searchMatch && categoryMatch && statusMatch;
        });
    }, [prestataires, searchTerm, categoryFilter, statusFilter]);

    const handleOpenForm = (prestataire: Prestataire | null) => {
        setEditingPrestataire(prestataire);
        setIsFormOpen(true);
    };

    const handleSavePrestataire = (formData: Prestataire) => {
        if (editingPrestataire) {
            setPrestataires(prestataires.map(f => f.id === formData.id ? formData : f));
            toast({ title: "Prestataire mis à jour" });
        } else {
            const newPrestataire = { ...formData, id: Date.now() };
            setPrestataires(prev => [newPrestataire, ...prev]);
            toast({ title: "Prestataire ajouté" });
        }
        setIsFormOpen(false);
    };

    const handleDelete = (prestataire: Prestataire) => {
        setPrestataires(prestataires.map(f => f.id === prestataire.id ? { ...f, status: 'Inactif' } : f));
        toast({ title: 'Prestataire archivé', description: `${prestataire.name} a été marqué comme inactif.` });
        setPrestataireToDelete(null);
    };
    
    const openViewDialog = (prestataire: Prestataire) => {
        setViewingPrestataire(prestataire);
        setIsViewOpen(true);
    }
    
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                                <ArrowLeft size={14} className="mr-2" /> Retour
                            </Button>
                            <CardTitle className="font-headline text-lg">Gestion des Prestataires</CardTitle>
                            <CardDescription>Gérez vos sous-traitants, bureaux d'études et autres partenaires de service.</CardDescription>
                        </div>
                        <Button size="sm" className="text-xs h-9" onClick={() => handleOpenForm(null)}>
                            <Plus size={14} className="mr-2" /> <span className="text-white">Nouveau prestataire</span>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-3 mb-6">
                        <div className="relative w-full sm:w-auto sm:flex-grow">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Rechercher par nom, spécialité..." 
                                className="pl-8 w-full h-9 text-xs" 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Select value={categoryFilter} onValueChange={(v: any) => setCategoryFilter(v)}>
                            <SelectTrigger className="w-full sm:w-[180px] h-9 text-xs"><SelectValue placeholder="Catégorie"/></SelectTrigger>
                            <SelectContent><SelectItem value="all">Toutes les catégories</SelectItem>{prestataireCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                        <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
                            <SelectTrigger className="w-full sm:w-[160px] h-9 text-xs"><SelectValue placeholder="Statut"/></SelectTrigger>
                            <SelectContent><SelectItem value="all">Tous les statuts</SelectItem>{prestataireStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[30%]">Prestataire</TableHead>
                                <TableHead>Spécialité</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead>Notation</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredPrestataires.map(p => (
                                <TableRow key={p.id} className="cursor-pointer" onClick={() => openViewDialog(p)}>
                                    <TableCell className="font-medium">{p.name}</TableCell>
                                    <TableCell><Badge variant="outline">{p.specialty}</Badge></TableCell>
                                    <TableCell>
                                        <div className="text-xs">
                                            <p>{p.contactName}</p>
                                            <p className="text-muted-foreground">{p.phone}</p>
                                        </div>
                                    </TableCell>
                                    <TableCell>{getStatusBadge(p.status)}</TableCell>
                                    <TableCell><StarRating rating={p.rating || 0} /></TableCell>
                                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openViewDialog(p)}><Eye className="h-4 w-4" /></Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenForm(p)}><Edit className="h-4 w-4" /></Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={(e) => { e.stopPropagation(); setPrestataireToDelete(p); }}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Archiver ce prestataire ?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        {p.name} sera marqué comme "Inactif". Vous pourrez le réactiver plus tard.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                                    <AlertDialogAction variant="destructive" onClick={() => handleDelete(p)}>Archiver</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {(isFormOpen || editingPrestataire) && 
                <PrestataireFormDialog 
                    open={isFormOpen} 
                    onOpenChange={setIsFormOpen} 
                    prestataire={editingPrestataire} 
                    onSave={handleSavePrestataire}
                />
            }
            {viewingPrestataire &&
                <PrestataireViewDialog
                    open={isViewOpen}
                    onOpenChange={setIsViewOpen}
                    prestataire={viewingPrestataire}
                />
            }
        </div>
    );
}

// Form Dialog Component
interface FormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    prestataire: Prestataire | null;
    onSave: (data: Prestataire) => void;
}

function PrestataireFormDialog({ open, onOpenChange, prestataire, onSave }: FormDialogProps) {
    const [formData, setFormData] = useState<Prestataire>(prestataire || initialNewPrestataireState as Prestataire);

    const handleChange = (field: keyof Prestataire, value: any) => {
        setFormData(prev => ({...prev, [field]: value}));
    };
    
    const handleSaveClick = () => {
        onSave(formData);
    }
    
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{prestataire ? 'Modifier le prestataire' : 'Nouveau Prestataire'}</DialogTitle>
                </DialogHeader>
                <ScrollArea className="max-h-[70vh] pr-4">
                <div className="space-y-4 py-2 text-xs">
                    <div className="space-y-1"><Label>Nom de l'entreprise</Label><Input value={formData.name} onChange={(e) => handleChange('name', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Catégorie</Label><Select value={formData.category} onValueChange={(v: PrestataireCategory) => handleChange('category', v)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{prestataireCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                    <div className="space-y-1"><Label>Spécialité</Label><Input value={formData.specialty} onChange={(e) => handleChange('specialty', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Nom du contact</Label><Input value={formData.contactName} onChange={(e) => handleChange('contactName', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Téléphone</Label><Input value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Email</Label><Input type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Adresse</Label><Textarea value={formData.address} onChange={(e) => handleChange('address', e.target.value)} /></div>
                    <div className="space-y-1"><Label>N° SIRET/Fiscal</Label><Input value={formData.siret || ''} onChange={(e) => handleChange('siret', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Assurance (ex: Décennale)</Label><Input value={formData.insurance || ''} onChange={(e) => handleChange('insurance', e.target.value)} /></div>
                </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={handleSaveClick}><span className="text-white">Sauvegarder</span></Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// View Dialog Component
interface ViewDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    prestataire: Prestataire | null;
}

function PrestataireViewDialog({ open, onOpenChange, prestataire }: ViewDialogProps) {
    if (!prestataire) return null;
    
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-lg">{prestataire.name}</DialogTitle>
                    <DialogDescription>{prestataire.category} - {prestataire.specialty}</DialogDescription>
                    <div className="flex items-center pt-2">
                        <StarRating rating={prestataire.rating || 0} size="md" />
                        <span className="ml-2 text-sm text-muted-foreground">({prestataire.rating || 0}/5)</span>
                    </div>
                </DialogHeader>
                <ScrollArea className="max-h-[70vh] pr-4">
                    <Tabs defaultValue="info" className="mt-4">
                        <TabsList>
                            <TabsTrigger value="info">Informations</TabsTrigger>
                            <TabsTrigger value="interventions">Interventions</TabsTrigger>
                            <TabsTrigger value="contrats">Contrats & Docs</TabsTrigger>
                            <TabsTrigger value="evaluations">Évaluations</TabsTrigger>
                        </TabsList>
                        <TabsContent value="info" className="pt-4 text-sm space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground"/> {prestataire.phone}</div>
                                <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground"/> {prestataire.email}</div>
                                <div className="flex items-center gap-2 col-span-2"><Globe className="h-4 w-4 text-muted-foreground"/> {prestataire.address}</div>
                            </div>
                            <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                                <h4 className="font-semibold text-xs">Informations administratives</h4>
                                <p className="text-xs"><strong className="text-muted-foreground">SIRET/N° Fiscal:</strong> {prestataire.siret || 'N/A'}</p>
                                <p className="text-xs"><strong className="text-muted-foreground">Assurance:</strong> {prestataire.insurance || 'N/A'}</p>
                            </div>
                        </TabsContent>
                         <TabsContent value="interventions" className="pt-4 text-center text-muted-foreground">
                            <div className="flex flex-col items-center justify-center h-40">
                                <HardHat className="h-8 w-8 mb-2"/>
                                <p className="text-xs">Historique des interventions (en construction).</p>
                            </div>
                         </TabsContent>
                         <TabsContent value="contrats" className="pt-4 text-center text-muted-foreground">
                            <p className="text-xs">Gestion des contrats et devis (en construction).</p>
                         </TabsContent>
                         <TabsContent value="evaluations" className="pt-4 text-center text-muted-foreground">
                            <p className="text-xs">Historique des évaluations (en construction).</p>
                         </TabsContent>
                    </Tabs>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
