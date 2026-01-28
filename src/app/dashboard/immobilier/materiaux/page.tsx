'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { 
    chantiers as allChantiers, 
    users as allUsers, 
    materiaux as allMateriaux, 
    commandesMateriaux as allCommandes, 
    mouvementsStock as allMouvements 
} from '@/lib/data';
import type { Chantier, Materiel, CommandeMateriel, MouvementStock, User, CommandeStatus, MaterielCategory, MouvementStockType } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Package, AlertTriangle, Truck, Check, X, Search, Warehouse, ShoppingCart, ArrowRightLeft } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd MMM yyyy', { locale: fr });
    } catch (error) {
        return dateString;
    }
};

const getCommandeStatusBadge = (status: CommandeStatus) => {
    const colors: Record<CommandeStatus, string> = {
        'En attente': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        'Validée': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        'Livrée': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        'Refusée': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };
    return <Badge className={cn("border-none text-xs", colors[status])}>{status}</Badge>;
};

const materielCategories: MaterielCategory[] = ['Gros œuvre', 'Second œuvre', 'Électricité', 'Plomberie', 'Finitions'];
const mouvementTypes: MouvementStockType[] = ['Entrée', 'Sortie', 'Correction'];

export default function MateriauxPage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    if (!currentUser) return null;

    const [materiaux, setMateriaux] = useState<Materiel[]>(allMateriaux);
    const [commandes, setCommandes] = useState<CommandeMateriel[]>(allCommandes);
    const [mouvements, setMouvements] = useState<MouvementStock[]>(allMouvements);

    const [selectedChantierId, setSelectedChantierId] = useState<'all' | number>(allChantiers[0]?.id || 'all');
    
    const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
    const [newOrder, setNewOrder] = useState({ materielId: 0, quantite: 0, chantierId: selectedChantierId === 'all' ? 0 : selectedChantierId, dateCommande: new Date().toISOString().split('T')[0] });

    const [isNewMovementOpen, setIsNewMovementOpen] = useState(false);
    const [newMovement, setNewMovement] = useState({ materielId: 0, quantite: 0, type: 'Sortie' as MouvementStockType, chantierId: selectedChantierId === 'all' ? 0 : selectedChantierId, description: '' });
    
    const [commandeToUpdate, setCommandeToUpdate] = useState<{ id: number, status: CommandeStatus } | null>(null);

    const { toast } = useToast();

    const filteredCommandes = useMemo(() => commandes.filter(c => selectedChantierId === 'all' || c.chantierId === selectedChantierId), [commandes, selectedChantierId]);
    const filteredMouvements = useMemo(() => mouvements.filter(m => selectedChantierId === 'all' || m.chantierId === selectedChantierId), [mouvements, selectedChantierId]);
    
    const handleCreateOrder = () => {
        if (newOrder.materielId <= 0 || newOrder.quantite <= 0 || newOrder.chantierId <= 0 || !newOrder.dateCommande) {
            toast({ variant: "destructive", title: "Données invalides", description: "Veuillez sélectionner un matériau, une quantité, un chantier et une date." });
            return;
        }
        const newCommandeData: CommandeMateriel = {
            id: Date.now(),
            status: 'En attente',
            dateLivraisonPrevue: new Date(new Date(newOrder.dateCommande).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            ...newOrder,
        };
        setCommandes(prev => [newCommandeData, ...prev]);
        toast({ title: "Commande créée", description: `La commande pour ${materiaux.find(m=>m.id === newOrder.materielId)?.nom} a été soumise.` });
        setIsNewOrderOpen(false);
        setNewOrder({ materielId: 0, quantite: 0, chantierId: selectedChantierId === 'all' ? 0 : selectedChantierId, dateCommande: new Date().toISOString().split('T')[0] });
    };

    const handleCreateMovement = () => {
        if (newMovement.materielId <= 0 || newMovement.quantite <= 0 || newMovement.chantierId <= 0) {
            toast({ variant: "destructive", title: "Données invalides", description: "Veuillez sélectionner un matériau, une quantité et un chantier." });
            return;
        }

        const newMouvementData: MouvementStock = {
            id: Date.now(),
            date: new Date().toISOString(),
            userId: currentUser.id,
            ...newMovement
        };
        setMouvements(prev => [newMouvementData, ...prev]);

        // Update stock
        setMateriaux(prev => prev.map(mat => {
            if (mat.id === newMovement.materielId) {
                const newStock = newMovement.type === 'Entrée' ? mat.stockActuel + newMovement.quantite : mat.stockActuel - newMovement.quantite;
                return { ...mat, stockActuel: newStock };
            }
            return mat;
        }));

        toast({ title: "Mouvement enregistré", description: `Le mouvement de stock pour ${materiaux.find(m=>m.id === newMovement.materielId)?.nom} a été enregistré.` });
        setIsNewMovementOpen(false);
        setNewMovement({ materielId: 0, quantite: 0, type: 'Sortie', chantierId: selectedChantierId === 'all' ? 0 : selectedChantierId, description: '' });
    };
    
    const handleUpdateCommandeStatus = () => {
        if (!commandeToUpdate) return;
        
        setCommandes(prev => prev.map(c => {
            if (c.id === commandeToUpdate.id) {
                // If order is delivered, update stock
                if (commandeToUpdate.status === 'Livrée') {
                     setMateriaux(prevMat => prevMat.map(mat => {
                        if (mat.id === c.materielId) {
                            const newMouvementData: MouvementStock = {
                                id: Date.now(),
                                date: new Date().toISOString(),
                                userId: currentUser.id,
                                materielId: mat.id,
                                quantite: c.quantite,
                                type: 'Entrée',
                                chantierId: c.chantierId,
                                description: `Livraison commande #${c.id}`
                            };
                            setMouvements(prevMvt => [newMouvementData, ...prevMvt]);
                            return { ...mat, stockActuel: mat.stockActuel + c.quantite };
                        }
                        return mat;
                    }));
                }
                return { ...c, status: commandeToUpdate.status };
            }
            return c;
        }));
        
        toast({ title: "Statut de commande mis à jour" });
        setCommandeToUpdate(null);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                          <ArrowLeft size={14} className="mr-2" /> Retour
                        </Button>
                        <CardTitle className="font-headline text-lg text-black dark:text-white">Gestion des Stocks &amp; Matériaux</CardTitle>
                        <CardDescription>Suivi de l'inventaire, des commandes et des mouvements de matériaux.</CardDescription>
                    </div>
                     <div className="flex gap-2">
                        <Select value={String(selectedChantierId)} onValueChange={(value) => setSelectedChantierId(value === 'all' ? 'all' : Number(value))}>
                          <SelectTrigger className="w-full sm:w-[280px]"><SelectValue placeholder="Sélectionner un chantier" /></SelectTrigger>
                          <SelectContent><SelectItem value="all">Tous les chantiers</SelectItem>{allChantiers.map((chantier) => (<SelectItem key={chantier.id} value={String(chantier.id)}>{chantier.nom}</SelectItem>))}</SelectContent>
                        </Select>
                     </div>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="stock">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="stock"><Warehouse className="w-4 h-4 mr-2"/>État du Stock</TabsTrigger>
                            <TabsTrigger value="commandes"><ShoppingCart className="w-4 h-4 mr-2"/>Commandes</TabsTrigger>
                            <TabsTrigger value="mouvements"><ArrowRightLeft className="w-4 h-4 mr-2"/>Mouvements</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="stock" className="mt-6">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[40%]">Matériau</TableHead>
                                        <TableHead>Catégorie</TableHead>
                                        <TableHead>Stock Actuel</TableHead>
                                        <TableHead>Statut</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {materiaux.map(mat => {
                                        const stockPercentage = Math.min((mat.stockActuel / (mat.seuilAlerte * 2)) * 100, 100);
                                        const isLowStock = mat.stockActuel <= mat.seuilAlerte;
                                        return (
                                            <TableRow key={mat.id} className={cn(isLowStock && 'bg-red-500/10')}>
                                                <TableCell className="font-medium">{mat.nom}</TableCell>
                                                <TableCell><Badge variant="secondary">{mat.categorie}</Badge></TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-semibold">{mat.stockActuel} {mat.unite}</span>
                                                        <Progress value={stockPercentage} className="h-2 w-24" indicatorClassName={isLowStock ? 'bg-red-500' : 'bg-green-500'} />
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {isLowStock ? <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1"/>Niveau bas</Badge> : <Badge className="bg-green-100 text-green-800 border-none">En stock</Badge>}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TabsContent>

                        <TabsContent value="commandes" className="mt-6">
                             <div className="text-right mb-4">
                                <Dialog open={isNewOrderOpen} onOpenChange={setIsNewOrderOpen}>
                                    <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" /><span className="text-white">Nouvelle Commande</span></Button></DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader><DialogTitle>Créer une commande</DialogTitle></DialogHeader>
                                        <div className="space-y-4 py-2">
                                            <div className="space-y-1"><Label>Chantier</Label><Select value={String(newOrder.chantierId)} onValueChange={(v) => setNewOrder({...newOrder, chantierId: Number(v)})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{allChantiers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>)}</SelectContent></Select></div>
                                            <div className="space-y-1"><Label>Matériau</Label><Select value={String(newOrder.materielId)} onValueChange={(v) => setNewOrder({...newOrder, materielId: Number(v)})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{materiaux.map(m => <SelectItem key={m.id} value={String(m.id)}>{m.nom}</SelectItem>)}</SelectContent></Select></div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1"><Label>Quantité</Label><Input type="number" value={newOrder.quantite} onChange={(e) => setNewOrder({...newOrder, quantite: Number(e.target.value)})} /></div>
                                                <div className="space-y-1"><Label>Date de commande</Label><Input type="date" value={newOrder.dateCommande} onChange={(e) => setNewOrder({...newOrder, dateCommande: e.target.value})} /></div>
                                            </div>
                                        </div>
                                        <DialogFooter><Button onClick={handleCreateOrder}><span className="text-white">Créer</span></Button></DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                            <Table>
                               <TableHeader><TableRow><TableHead>Chantier</TableHead><TableHead>Matériau</TableHead><TableHead>Quantité</TableHead><TableHead>Date</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                               <TableBody>
                                {filteredCommandes.map(cmd => {
                                    const mat = materiaux.find(m => m.id === cmd.materielId);
                                    const chantier = allChantiers.find(c => c.id === cmd.chantierId);
                                    return (
                                        <TableRow key={cmd.id}>
                                            <TableCell>{chantier?.nom}</TableCell>
                                            <TableCell>{mat?.nom}</TableCell>
                                            <TableCell>{cmd.quantite} {mat?.unite}</TableCell>
                                            <TableCell>{formatDate(cmd.dateCommande)}</TableCell>
                                            <TableCell>{getCommandeStatusBadge(cmd.status)}</TableCell>
                                            <TableCell className="text-right">
                                                {(cmd.status === 'En attente' || cmd.status === 'Validée') && (currentUser.role === 'ADMIN' || currentUser.role === 'AdminImmobilier' || currentUser.role === 'MANAGER') && (
                                                    <AlertDialog>
                                                        <Select onValueChange={(status: CommandeStatus) => setCommandeToUpdate({ id: cmd.id, status })}>
                                                          <SelectTrigger className="w-32 h-8 text-xs">
                                                            <SelectValue placeholder="Action..."/>
                                                          </SelectTrigger>
                                                          <SelectContent>
                                                            {cmd.status === 'En attente' && <SelectItem value="Validée">Valider</SelectItem>}
                                                            {cmd.status === 'Validée' && <SelectItem value="Livrée">Marquer comme livrée</SelectItem>}
                                                            {cmd.status === 'En attente' && <SelectItem value="Refusée">Refuser</SelectItem>}
                                                          </SelectContent>
                                                        </Select>
                                                        <AlertDialogContent>
                                                          <AlertDialogHeader><AlertDialogTitle>Confirmer l'action</AlertDialogTitle><AlertDialogDescription>Voulez-vous vraiment changer le statut de cette commande ?</AlertDialogDescription></AlertDialogHeader>
                                                          <AlertDialogFooter><AlertDialogCancel onClick={() => setCommandeToUpdate(null)}>Annuler</AlertDialogCancel><AlertDialogAction onClick={handleUpdateCommandeStatus}>Confirmer</AlertDialogAction></AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                               </TableBody>
                            </Table>
                        </TabsContent>

                        <TabsContent value="mouvements" className="mt-6">
                            <div className="text-right mb-4">
                                <Dialog open={isNewMovementOpen} onOpenChange={setIsNewMovementOpen}>
                                    <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" /><span className="text-white">Nouveau Mouvement</span></Button></DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader><DialogTitle>Enregistrer un mouvement de stock</DialogTitle></DialogHeader>
                                        <div className="space-y-4 py-2">
                                             <div className="space-y-1"><Label>Chantier</Label><Select value={String(newMovement.chantierId)} onValueChange={(v) => setNewMovement({...newMovement, chantierId: Number(v)})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{allChantiers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>)}</SelectContent></Select></div>
                                             <div className="space-y-1"><Label>Matériau</Label><Select value={String(newMovement.materielId)} onValueChange={(v) => setNewMovement({...newMovement, materielId: Number(v)})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{materiaux.map(m => <SelectItem key={m.id} value={String(m.id)}>{m.nom}</SelectItem>)}</SelectContent></Select></div>
                                             <div className="space-y-1"><Label>Type</Label><Select value={newMovement.type} onValueChange={(v: MouvementStockType) => setNewMovement({...newMovement, type: v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{mouvementTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                                             <div className="space-y-1"><Label>Quantité</Label><Input type="number" value={newMovement.quantite} onChange={(e) => setNewMovement({...newMovement, quantite: Number(e.target.value)})} /></div>
                                             <div className="space-y-1"><Label>Description</Label><Input value={newMovement.description} onChange={(e) => setNewMovement({...newMovement, description: e.target.value})} /></div>
                                        </div>
                                        <DialogFooter><Button onClick={handleCreateMovement}><span className="text-white">Enregistrer</span></Button></DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                            <Table>
                               <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Matériau</TableHead><TableHead>Chantier</TableHead><TableHead>Type</TableHead><TableHead>Quantité</TableHead><TableHead>Opérateur</TableHead></TableRow></TableHeader>
                               <TableBody>
                                 {filteredMouvements.map(mvt => {
                                    const mat = materiaux.find(m => m.id === mvt.materielId);
                                    const chantier = allChantiers.find(c => c.id === mvt.chantierId);
                                    const user = allUsers.find(u => u.id === mvt.userId);
                                    return (
                                        <TableRow key={mvt.id}>
                                            <TableCell>{formatDate(mvt.date)}</TableCell>
                                            <TableCell>{mat?.nom}</TableCell>
                                            <TableCell>{chantier?.nom}</TableCell>
                                            <TableCell><Badge variant={mvt.type === 'Entrée' ? 'default' : 'secondary'}>{mvt.type}</Badge></TableCell>
                                            <TableCell className="font-semibold">{mvt.quantite} {mat?.unite}</TableCell>
                                            <TableCell>{user?.name}</TableCell>
                                        </TableRow>
                                    )
                                 })}
                               </TableBody>
                            </Table>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
