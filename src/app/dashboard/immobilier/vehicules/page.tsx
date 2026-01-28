
'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { chantiers as allChantiers, users as allUsers, vehicules as initialVehicules, maintenances as initialMaintenances } from '@/lib/data';
import type { Chantier, User, Vehicule, Maintenance, VehiculeStatus, VehiculeType, MaintenanceStatus, MaintenanceType } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Wrench, Siren, Car, Construction, Calendar, Clock, Filter, SlidersHorizontal, MoreVertical, Edit } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy', { locale: fr });
    } catch (error) {
        return dateString;
    }
};

const getStatusBadge = (status: VehiculeStatus) => {
    const colors: Record<VehiculeStatus, string> = {
        'Disponible': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        'En utilisation': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        'En maintenance': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
        'En panne': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };
    return <Badge className={cn("border-none text-xs", colors[status])}>{status}</Badge>;
};

const getMaintenanceStatusBadge = (status: MaintenanceStatus) => {
    const colors: Record<MaintenanceStatus, string> = {
        'À faire': 'bg-gray-100 text-gray-800',
        'En cours': 'bg-yellow-100 text-yellow-800',
        'Terminée': 'bg-green-100 text-green-800',
    };
    return <Badge className={cn("border-none text-xs", colors[status])}>{status}</Badge>;
};

const getMaintenanceTypeBadge = (type: MaintenanceType) => {
    const colors: Record<MaintenanceType, string> = {
        'Préventive': 'bg-blue-100 text-blue-800',
        'Panne': 'bg-red-100 text-red-800',
    };
    return <Badge className={cn("border-none text-xs", colors[type])}>{type}</Badge>;
};

const vehiculeTypes: VehiculeType[] = ['Engin de chantier', 'Utilitaire', 'Voiture de société'];

export default function VehiculesPage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    if (!currentUser) return null;

    const [vehicules, setVehicules] = useState<Vehicule[]>(initialVehicules);
    const [maintenances, setMaintenances] = useState<Maintenance[]>(initialMaintenances);

    const [isNewVehicleOpen, setIsNewVehicleOpen] = useState(false);
    const [newVehicle, setNewVehicle] = useState<Omit<Vehicule, 'id' | 'status'>>({
        nom: '', type: 'Utilitaire', immatriculation: '', prochainEntretien: '', heuresUtilisation: 0
    });
    const [newVehiclePhoto, setNewVehiclePhoto] = useState<File | null>(null);
    const [newVehiclePhotoPreview, setNewVehiclePhotoPreview] = useState<string | null>(null);
    
    const [isNewMaintenanceOpen, setIsNewMaintenanceOpen] = useState(false);
    const [maintenanceVehicle, setMaintenanceVehicle] = useState<Vehicule | null>(null);
    const [newMaintenance, setNewMaintenance] = useState<Omit<Maintenance, 'id' | 'vehiculeId' | 'status'>>({
        type: 'Préventive', description: '', date: new Date().toISOString().split('T')[0]
    });

    const [isEditVehicleOpen, setIsEditVehicleOpen] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState<Vehicule | null>(null);
    const [editingVehiclePhotoPreview, setEditingVehiclePhotoPreview] = useState<string | null>(null);

    const [typeFilter, setTypeFilter] = useState<VehiculeType | 'all'>('all');
    const [statusFilter, setStatusFilter] = useState<VehiculeStatus | 'all'>('all');

    const filteredVehicles = useMemo(() => {
        return vehicules.filter(v => 
            (typeFilter === 'all' || v.type === typeFilter) &&
            (statusFilter === 'all' || v.status === statusFilter)
        );
    }, [vehicules, typeFilter, statusFilter]);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                toast({
                    variant: "destructive",
                    title: "Fichier trop volumineux",
                    description: "La taille de l'image ne doit pas dépasser 5Mo.",
                });
                return;
            }
            setNewVehiclePhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewVehiclePhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleEditPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                toast({
                    variant: "destructive",
                    title: "Fichier trop volumineux",
                    description: "La taille de l'image ne doit pas dépasser 5Mo.",
                });
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setEditingVehiclePhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCreateVehicle = () => {
        if (!newVehicle.nom || !newVehicle.immatriculation || !newVehicle.prochainEntretien) {
            toast({ variant: 'destructive', title: 'Champs manquants' });
            return;
        }
        const newVehicleData: Vehicule = { 
            id: Date.now(), 
            status: 'Disponible', 
            ...newVehicle,
            photoUrl: newVehiclePhotoPreview || `https://picsum.photos/seed/${Date.now()}/400/300`
        };
        setVehicules(prev => [newVehicleData, ...prev]);
        toast({ title: 'Véhicule ajouté' });
        setIsNewVehicleOpen(false);
        setNewVehicle({ nom: '', type: 'Utilitaire', immatriculation: '', prochainEntretien: '', heuresUtilisation: 0 });
        setNewVehiclePhoto(null);
        setNewVehiclePhotoPreview(null);
    };

    const handleCreateMaintenance = () => {
        if (!maintenanceVehicle || !newMaintenance.description) {
            toast({ variant: 'destructive', title: 'Champs manquants' });
            return;
        }
        const newMaintenanceData: Maintenance = { 
            id: Date.now(), 
            vehiculeId: maintenanceVehicle.id, 
            status: newMaintenance.type === 'Panne' ? 'En cours' : 'À faire',
            ...newMaintenance 
        };
        setMaintenances(prev => [newMaintenanceData, ...prev]);

        if (newMaintenance.type === 'Panne') {
            setVehicules(prev => prev.map(v => v.id === maintenanceVehicle.id ? { ...v, status: 'En panne' } : v));
        } else {
             setVehicules(prev => prev.map(v => v.id === maintenanceVehicle.id ? { ...v, status: 'En maintenance' } : v));
        }

        toast({ title: newMaintenance.type === 'Panne' ? 'Panne déclarée' : 'Entretien planifié' });
        setIsNewMaintenanceOpen(false);
        setMaintenanceVehicle(null);
    };
    
    const openMaintenanceDialog = (vehicle: Vehicule, type: MaintenanceType) => {
        setMaintenanceVehicle(vehicle);
        setNewMaintenance({ type, description: '', date: new Date().toISOString().split('T')[0] });
        setIsNewMaintenanceOpen(true);
    };

    const handleUpdateMaintenanceStatus = (id: number, status: MaintenanceStatus) => {
        setMaintenances(prev => prev.map(m => {
            if (m.id === id) {
                if (status === 'Terminée') {
                     setVehicules(v_prev => v_prev.map(v => v.id === m.vehiculeId ? {...v, status: 'Disponible'} : v));
                }
                return { ...m, status };
            }
            return m;
        }));
        toast({ title: 'Statut de maintenance mis à jour' });
    };

    const handleOpenEditDialog = (vehicle: Vehicule) => {
        setEditingVehicle({ ...vehicle });
        setEditingVehiclePhotoPreview(vehicle.photoUrl || null);
        setIsEditVehicleOpen(true);
    };

    const handleUpdateVehicle = () => {
        if (!editingVehicle) return;

        const updatedVehicle: Vehicule = {
            ...editingVehicle,
            photoUrl: editingVehiclePhotoPreview || editingVehicle.photoUrl,
        };

        setVehicules(prev => prev.map(v => v.id === updatedVehicle.id ? updatedVehicle : v));
        toast({ title: 'Véhicule mis à jour' });
        
        setIsEditVehicleOpen(false);
        setEditingVehicle(null);
        setEditingVehiclePhotoPreview(null);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                                <ArrowLeft size={14} className="mr-2" /> Retour
                            </Button>
                            <CardTitle className="font-headline text-lg">Gestion des Machines & Équipements</CardTitle>
                            <CardDescription>Suivez votre flotte de véhicules et la maintenance.</CardDescription>
                        </div>
                        <Button size="sm" className="text-xs h-9" onClick={() => setIsNewVehicleOpen(true)}>
                            <Plus size={14} className="mr-2" /> <span className="text-white">Nouveau véhicule</span>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="flotte">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="flotte"><Construction className="w-4 h-4 mr-2"/>Flotte de véhicules</TabsTrigger>
                            <TabsTrigger value="maintenance"><Wrench className="w-4 h-4 mr-2"/>Maintenance & Pannes</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="flotte" className="mt-6">
                            <div className="flex flex-wrap items-center gap-2 mb-6">
                                <SlidersHorizontal className="h-4 w-4 text-muted-foreground"/>
                                <Select value={typeFilter} onValueChange={(v: any) => setTypeFilter(v)}>
                                    <SelectTrigger className="w-[180px] h-8 text-xs"><SelectValue/></SelectTrigger>
                                    <SelectContent><SelectItem value="all">Tous les types</SelectItem>{vehiculeTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                                </Select>
                                <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
                                    <SelectTrigger className="w-[180px] h-8 text-xs"><SelectValue/></SelectTrigger>
                                    <SelectContent><SelectItem value="all">Tous les statuts</SelectItem>{['Disponible', 'En utilisation', 'En maintenance', 'En panne'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredVehicles.map(v => (
                                    <Card key={v.id} className="overflow-hidden flex flex-col">
                                        <div className="relative h-40 w-full">
                                            <Image src={v.photoUrl || 'https://picsum.photos/seed/placeholder/400/300'} alt={v.nom} fill style={{objectFit:"contain"}} data-ai-hint="construction vehicle"/>
                                        </div>
                                        <CardHeader className="p-4 flex-grow relative">
                                            <div className="absolute top-2 right-2">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-7 w-7">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => handleOpenEditDialog(v)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            <span>Modifier</span>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                            <div className="flex justify-between items-start gap-2 pr-8">
                                                <div>
                                                    <CardTitle className="text-base">{v.nom}</CardTitle>
                                                    <CardDescription className="text-xs">{v.type} - {v.immatriculation}</CardDescription>
                                                </div>
                                                {getStatusBadge(v.status)}
                                            </div>
                                             <div className="space-y-2 text-xs mt-4">
                                                <div className="flex justify-between items-center gap-2"><span className="text-muted-foreground shrink-0">Chantier</span><span className="font-medium text-right truncate">{allChantiers.find(c=>c.id === v.chantierActuelId)?.nom || 'Aucun'}</span></div>
                                                <div className="flex justify-between items-center"><span className="text-muted-foreground">Heures d'utilisation</span><span className="font-medium">{v.heuresUtilisation.toLocaleString()} h</span></div>
                                                <div className="flex justify-between items-center"><span className="text-muted-foreground">Prochain entretien</span><span className="font-medium">{formatDate(v.prochainEntretien)}</span></div>
                                            </div>
                                        </CardHeader>
                                        <CardFooter className="p-4 pt-0 flex gap-2">
                                            <Button size="sm" variant="destructive" className="text-xs" onClick={() => openMaintenanceDialog(v, 'Panne')}><Siren className="h-4 w-4 mr-2"/>Déclarer</Button>
                                            <Button size="sm" variant="outline" className="text-xs" onClick={() => openMaintenanceDialog(v, 'Préventive')}><Wrench className="h-4 w-4 mr-2"/>Planifier</Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        </TabsContent>
                        
                        <TabsContent value="maintenance" className="mt-6">
                             <Table>
                                <TableHeader><TableRow><TableHead>Véhicule</TableHead><TableHead>Type</TableHead><TableHead>Description</TableHead><TableHead>Date</TableHead><TableHead>Statut</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {maintenances.map(m => {
                                        const vehicle = vehicules.find(v => v.id === m.vehiculeId);
                                        return(
                                        <TableRow key={m.id}>
                                            <TableCell>{vehicle?.nom}</TableCell>
                                            <TableCell>{getMaintenanceTypeBadge(m.type)}</TableCell>
                                            <TableCell>{m.description}</TableCell>
                                            <TableCell>{formatDate(m.date)}</TableCell>
                                            <TableCell>{getMaintenanceStatusBadge(m.status)}</TableCell>
                                            <TableCell>
                                                {m.status !== 'Terminée' && <Button size="xs" onClick={() => handleUpdateMaintenanceStatus(m.id, 'Terminée')}><span className="text-white">Clôturer</span></Button>}
                                            </TableCell>
                                        </TableRow>
                                    )})}
                                </TableBody>
                            </Table>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <Dialog open={isNewVehicleOpen} onOpenChange={(open) => {
                if (!open) {
                    setNewVehicle({ nom: '', type: 'Utilitaire', immatriculation: '', prochainEntretien: '', heuresUtilisation: 0 });
                    setNewVehiclePhoto(null);
                    setNewVehiclePhotoPreview(null);
                }
                setIsNewVehicleOpen(open);
            }}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Ajouter un nouveau véhicule</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-1">
                            <Label>Photo du véhicule</Label>
                            <Input type="file" accept="image/*" onChange={handlePhotoChange} className="h-auto p-0 border-0" />
                            {newVehiclePhotoPreview && (
                                <div className="relative h-40 w-full mt-2">
                                    <Image src={newVehiclePhotoPreview} alt="Aperçu" fill style={{objectFit:"cover"}} className="rounded-md" />
                                </div>
                            )}
                        </div>
                        <div className="space-y-1"><Label>Nom</Label><Input value={newVehicle.nom} onChange={(e) => setNewVehicle({...newVehicle, nom: e.target.value})} /></div>
                        <div className="space-y-1"><Label>Type</Label><Select value={newVehicle.type} onValueChange={(v: any) => setNewVehicle({...newVehicle, type:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{vehiculeTypes.map(t=><SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                        <div className="space-y-1"><Label>Immatriculation</Label><Input value={newVehicle.immatriculation} onChange={(e) => setNewVehicle({...newVehicle, immatriculation: e.target.value})} /></div>
                        <div className="space-y-1"><Label>Prochain entretien</Label><Input type="date" value={newVehicle.prochainEntretien} onChange={(e) => setNewVehicle({...newVehicle, prochainEntretien: e.target.value})} /></div>
                        <div className="space-y-1"><Label>Heures d'utilisation</Label><Input type="number" value={newVehicle.heuresUtilisation} onChange={(e) => setNewVehicle({...newVehicle, heuresUtilisation: Number(e.target.value)})} /></div>
                    </div>
                    <DialogFooter><Button onClick={handleCreateVehicle}><span className="text-white">Ajouter</span></Button></DialogFooter>
                </DialogContent>
            </Dialog>
            
            <Dialog open={isNewMaintenanceOpen} onOpenChange={setIsNewMaintenanceOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{newMaintenance.type === 'Panne' ? 'Déclarer une panne' : 'Planifier un entretien'}</DialogTitle><DialogDescription>Pour : {maintenanceVehicle?.nom}</DialogDescription></DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-1"><Label>Description</Label><Input value={newMaintenance.description} onChange={(e) => setNewMaintenance({...newMaintenance, description: e.target.value})} /></div>
                        <div className="space-y-1"><Label>Date</Label><Input type="date" value={newMaintenance.date} onChange={(e) => setNewMaintenance({...newMaintenance, date: e.target.value})} /></div>
                    </div>
                    <DialogFooter><Button onClick={handleCreateMaintenance}><span className="text-white">{newMaintenance.type === 'Panne' ? 'Déclarer' : 'Planifier'}</span></Button></DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isEditVehicleOpen} onOpenChange={(open) => {
                if (!open) {
                    setEditingVehicle(null);
                    setEditingVehiclePhotoPreview(null);
                }
                setIsEditVehicleOpen(open);
            }}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Modifier le véhicule</DialogTitle></DialogHeader>
                    {editingVehicle && (
                        <>
                        <div className="space-y-4 py-2">
                            <div className="space-y-1">
                                <Label>Photo du véhicule</Label>
                                <Input type="file" accept="image/*" onChange={handleEditPhotoChange} className="h-auto p-0 border-0" />
                                {editingVehiclePhotoPreview && (
                                    <div className="relative h-40 w-full mt-2">
                                        <Image src={editingVehiclePhotoPreview} alt="Aperçu" fill style={{objectFit:"cover"}} className="rounded-md" />
                                    </div>
                                )}
                            </div>
                            <div className="space-y-1"><Label>Nom</Label><Input value={editingVehicle.nom} onChange={(e) => setEditingVehicle({...editingVehicle, nom: e.target.value})} /></div>
                            <div className="space-y-1"><Label>Type</Label><Select value={editingVehicle.type} onValueChange={(v: any) => setEditingVehicle({...editingVehicle, type:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{vehiculeTypes.map(t=><SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                            <div className="space-y-1"><Label>Immatriculation</Label><Input value={editingVehicle.immatriculation} onChange={(e) => setEditingVehicle({...editingVehicle, immatriculation: e.target.value})} /></div>
                            <div className="space-y-1"><Label>Prochain entretien</Label><Input type="date" value={editingVehicle.prochainEntretien} onChange={(e) => setEditingVehicle({...editingVehicle, prochainEntretien: e.target.value})} /></div>
                            <div className="space-y-1"><Label>Heures d'utilisation</Label><Input type="number" value={editingVehicle.heuresUtilisation} onChange={(e) => setEditingVehicle({...editingVehicle, heuresUtilisation: Number(e.target.value)})} /></div>
                        </div>
                        <DialogFooter><Button onClick={handleUpdateVehicle}><span className="text-white">Sauvegarder</span></Button></DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
