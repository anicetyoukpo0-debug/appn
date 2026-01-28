'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { 
    commandesMateriaux as allCommandes,
    fournisseurs as initialFournisseurs,
    materiaux as allMateriaux
} from '@/lib/data';
import type { Fournisseur, FournisseurCategory, FournisseurStatus, CommandeMateriel } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Edit, Trash2, Eye, Search, Star, Phone, Mail, Globe } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ScrollArea } from '@/components/ui/scroll-area';

const fournisseurCategories: FournisseurCategory[] = ['Matériaux', 'Équipements', 'Services', 'Sous-traitant'];
const fournisseurStatuses: FournisseurStatus[] = ['Actif', 'Inactif', 'En attente de validation'];

const initialNewFournisseurState: Omit<Fournisseur, 'id' | 'rating'> = {
    name: '',
    category: 'Matériaux',
    status: 'Actif',
    contactName: '',
    phone: '',
    email: '',
    address: '',
};

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd MMM yyyy', { locale: fr });
    } catch (error) {
        return dateString;
    }
};

const getStatusBadge = (status: FournisseurStatus) => {
    const colors: Record<FournisseurStatus, string> = {
        'Actif': 'bg-green-100 text-green-800',
        'Inactif': 'bg-gray-100 text-gray-800',
        'En attente de validation': 'bg-yellow-100 text-yellow-800',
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


export default function FournisseursPage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    if (!currentUser) return null;

    const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>(initialFournisseurs);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<FournisseurCategory | 'all'>('all');
    const [statusFilter, setStatusFilter] = useState<FournisseurStatus | 'all'>('all');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingFournisseur, setEditingFournisseur] = useState<Fournisseur | null>(null);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [viewingFournisseur, setViewingFournisseur] = useState<Fournisseur | null>(null);
    const [fournisseurToDelete, setFournisseurToDelete] = useState<Fournisseur | null>(null);

    const filteredFournisseurs = useMemo(() => {
        return fournisseurs.filter(f => {
            const searchMatch = f.name.toLowerCase().includes(searchTerm.toLowerCase()) || f.contactName.toLowerCase().includes(searchTerm.toLowerCase());
            const categoryMatch = categoryFilter === 'all' || f.category === categoryFilter;
            const statusMatch = statusFilter === 'all' || f.status === statusFilter;
            return searchMatch && categoryMatch && statusMatch;
        });
    }, [fournisseurs, searchTerm, categoryFilter, statusFilter]);

    const handleOpenForm = (fournisseur: Fournisseur | null) => {
        setEditingFournisseur(fournisseur);
        setIsFormOpen(true);
    };

    const handleSaveFournisseur = (formData: Fournisseur) => {
        if (editingFournisseur) {
            setFournisseurs(fournisseurs.map(f => f.id === formData.id ? formData : f));
            toast({ title: "Fournisseur mis à jour" });
        } else {
            const newFournisseur = { ...formData, id: Date.now() };
            setFournisseurs(prev => [newFournisseur, ...prev]);
            toast({ title: "Fournisseur ajouté" });
        }
        setIsFormOpen(false);
    };

    const handleDelete = (fournisseur: Fournisseur) => {
        setFournisseurs(fournisseurs.map(f => f.id === fournisseur.id ? { ...f, status: 'Inactif' } : f));
        toast({ title: 'Fournisseur archivé', description: `${fournisseur.name} a été marqué comme inactif.` });
        setFournisseurToDelete(null);
    };
    
    const openViewDialog = (fournisseur: Fournisseur) => {
        setViewingFournisseur(fournisseur);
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
                            <CardTitle className="font-headline text-lg">Gestion des Fournisseurs</CardTitle>
                            <CardDescription>Centralisez et gérez vos relations avec vos partenaires.</CardDescription>
                        </div>
                        <Button size="sm" className="text-xs h-9" onClick={() => handleOpenForm(null)}>
                            <Plus size={14} className="mr-2" /> <span className="text-white">Nouveau fournisseur</span>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-3 mb-6">
                        <div className="relative w-full sm:w-auto sm:flex-grow">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Rechercher par nom, contact..." 
                                className="pl-8 w-full h-9 text-xs" 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Select value={categoryFilter} onValueChange={(v: any) => setCategoryFilter(v)}>
                            <SelectTrigger className="w-full sm:w-[180px] h-9 text-xs"><SelectValue placeholder="Catégorie"/></SelectTrigger>
                            <SelectContent><SelectItem value="all">Toutes les catégories</SelectItem>{fournisseurCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                        <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
                            <SelectTrigger className="w-full sm:w-[160px] h-9 text-xs"><SelectValue placeholder="Statut"/></SelectTrigger>
                            <SelectContent><SelectItem value="all">Tous les statuts</SelectItem>{fournisseurStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[25%]">Fournisseur</TableHead>
                                <TableHead>Catégorie</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead>Notation</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredFournisseurs.map(f => (
                                <TableRow key={f.id} className="cursor-pointer" onClick={() => openViewDialog(f)}>
                                    <TableCell className="font-medium">{f.name}</TableCell>
                                    <TableCell><Badge variant="secondary">{f.category}</Badge></TableCell>
                                    <TableCell>
                                        <div className="text-xs">
                                            <p>{f.contactName}</p>
                                            <p className="text-muted-foreground">{f.phone}</p>
                                        </div>
                                    </TableCell>
                                    <TableCell>{getStatusBadge(f.status)}</TableCell>
                                    <TableCell><StarRating rating={f.rating || 0} /></TableCell>
                                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openViewDialog(f)}><Eye className="h-4 w-4" /></Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenForm(f)}><Edit className="h-4 w-4" /></Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={(e) => { e.stopPropagation(); setFournisseurToDelete(f); }}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Archiver ce fournisseur ?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        {f.name} sera marqué comme "Inactif". Vous pourrez le réactiver plus tard.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                                    <AlertDialogAction variant="destructive" onClick={() => handleDelete(f)}>Archiver</AlertDialogAction>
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

            {(isFormOpen || editingFournisseur) && 
                <FournisseurFormDialog 
                    open={isFormOpen} 
                    onOpenChange={setIsFormOpen} 
                    fournisseur={editingFournisseur} 
                    onSave={handleSaveFournisseur}
                />
            }
            {viewingFournisseur &&
                <FournisseurViewDialog
                    open={isViewOpen}
                    onOpenChange={setIsViewOpen}
                    fournisseur={viewingFournisseur}
                />
            }
        </div>
    );
}

// Form Dialog Component
interface FormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    fournisseur: Fournisseur | null;
    onSave: (data: Fournisseur) => void;
}

function FournisseurFormDialog({ open, onOpenChange, fournisseur, onSave }: FormDialogProps) {
    const [formData, setFormData] = useState<Fournisseur>(fournisseur || initialNewFournisseurState as Fournisseur);

    const handleChange = (field: keyof Fournisseur, value: any) => {
        setFormData(prev => ({...prev, [field]: value}));
    };
    
    const handleSaveClick = () => {
        onSave(formData);
    }
    
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{fournisseur ? 'Modifier le fournisseur' : 'Nouveau Fournisseur'}</DialogTitle>
                </DialogHeader>
                <ScrollArea className="max-h-[70vh] pr-4">
                <div className="space-y-4 py-2 text-xs">
                    <div className="space-y-1"><Label>Nom de l'entreprise</Label><Input value={formData.name} onChange={(e) => handleChange('name', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Catégorie</Label><Select value={formData.category} onValueChange={(v: FournisseurCategory) => handleChange('category', v)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{fournisseurCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                    <div className="space-y-1"><Label>Nom du contact</Label><Input value={formData.contactName} onChange={(e) => handleChange('contactName', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Téléphone</Label><Input value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Email</Label><Input type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Adresse</Label><Textarea value={formData.address} onChange={(e) => handleChange('address', e.target.value)} /></div>
                    <div className="space-y-1"><Label>N° SIRET/Fiscal</Label><Input value={formData.siret || ''} onChange={(e) => handleChange('siret', e.target.value)} /></div>
                    <div className="space-y-1"><Label>Conditions de paiement</Label><Input value={formData.paymentTerms || ''} onChange={(e) => handleChange('paymentTerms', e.target.value)} /></div>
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
    fournisseur: Fournisseur | null;
}

function FournisseurViewDialog({ open, onOpenChange, fournisseur }: ViewDialogProps) {
    const fournisseurCommandes = useMemo(() => {
        if (!fournisseur) return [];
        return allCommandes.filter(cmd => cmd.fournisseurId === fournisseur.id);
    }, [fournisseur]);

    if (!fournisseur) return null;
    
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <CardTitle className="text-lg">{fournisseur.name}</CardTitle>
                    <CardDescription>{fournisseur.category}</CardDescription>
                    <div className="flex items-center pt-2">
                        <StarRating rating={fournisseur.rating || 0} size="md" />
                        <span className="ml-2 text-sm text-muted-foreground">({fournisseur.rating || 0}/5)</span>
                    </div>
                </DialogHeader>
                <ScrollArea className="max-h-[70vh] pr-4">
                    <Tabs defaultValue="info" className="mt-4">
                        <TabsList>
                            <TabsTrigger value="info">Informations</TabsTrigger>
                            <TabsTrigger value="commandes">Commandes ({fournisseurCommandes.length})</TabsTrigger>
                            <TabsTrigger value="catalogue">Catalogue</TabsTrigger>
                            <TabsTrigger value="evaluations">Évaluations</TabsTrigger>
                        </TabsList>
                        <TabsContent value="info" className="pt-4 text-sm space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground"/> {fournisseur.phone}</div>
                                <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground"/> {fournisseur.email}</div>
                                <div className="flex items-center gap-2 col-span-2"><Globe className="h-4 w-4 text-muted-foreground"/> {fournisseur.address}</div>
                            </div>
                            <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                                <h4 className="font-semibold text-xs">Informations administratives</h4>
                                <p className="text-xs"><strong className="text-muted-foreground">SIRET/N° Fiscal:</strong> {fournisseur.siret || 'N/A'}</p>
                                <p className="text-xs"><strong className="text-muted-foreground">Conditions de paiement:</strong> {fournisseur.paymentTerms || 'N/A'}</p>
                            </div>
                        </TabsContent>
                         <TabsContent value="commandes" className="pt-4">
                           <Table>
                             <TableHeader><TableRow><TableHead>Chantier</TableHead><TableHead>Matériau</TableHead><TableHead>Quantité</TableHead><TableHead>Date</TableHead><TableHead>Statut</TableHead></TableRow></TableHeader>
                             <TableBody>
                                {fournisseurCommandes.map(cmd => {
                                    const chantier = allChantiers.find(c => c.id === cmd.chantierId);
                                    const materiau = allMateriaux.find(m => m.id === cmd.materielId);
                                    return (
                                        <TableRow key={cmd.id}>
                                            <TableCell>{chantier?.nom}</TableCell>
                                            <TableCell>{materiau?.nom}</TableCell>
                                            <TableCell>{cmd.quantite} {materiau?.unite}</TableCell>
                                            <TableCell>{formatDate(cmd.dateCommande)}</TableCell>
                                            <TableCell>{cmd.status}</TableCell>
                                        </TableRow>
                                    );
                                })}
                             </TableBody>
                           </Table>
                         </TabsContent>
                         <TabsContent value="catalogue" className="pt-4 text-center text-muted-foreground">
                            <p className="text-xs">Catalogue de produits/services (en construction).</p>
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
