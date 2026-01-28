'use client';

import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { getFilteredData, users as allUsers } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Check, X, Eye, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Request, RequestStatus, RequestType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";

const requestTypes: RequestType[] = ['Congé payé', 'Congé sans solde', 'Maladie', 'Permission', 'Télétravail'];
const requestStatuses: RequestStatus[] = ['En attente', 'Approuvée', 'Refusée'];

const getStatusColor = (status: RequestStatus) => {
    return {
        'En attente': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        'Approuvée': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        'Refusée': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    }[status];
};

const initialNewRequestState: Omit<Request, 'id' | 'userId' | 'status'> = {
    type: "Congé payé",
    startDate: "",
    endDate: "",
    reason: "",
};

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch (error) {
        return dateString;
    }
};

export default function RequestsPage() {
    const { currentUser, addNotification } = useAuth();
    if (!currentUser) return null;

    const { requests: initialRequests } = getFilteredData(currentUser);

    const [requests, setRequests] = useState<Request[]>(initialRequests);
    const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);
    const [isEditRequestOpen, setIsEditRequestOpen] = useState(false);
    const [isViewRequestOpen, setIsViewRequestOpen] = useState(false);
    const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [editingRequest, setEditingRequest] = useState<Request | null>(null);
    const [managerComment, setManagerComment] = useState("");
    const [newRequest, setNewRequest] = useState(initialNewRequestState);
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState<RequestType | 'all'>('all');
    const [statusFilter, setStatusFilter] = useState<RequestStatus | 'all'>('all');
    const { toast } = useToast();
    
    const [requestToUpdate, setRequestToUpdate] = useState<{id: number, status: RequestStatus} | null>(null);
    const [requestToConfirm, setRequestToConfirm] = useState<Request | null>(null);

    const canCreateRequest = [
        'COLLABORATEUR',
        'Manager RH',
        'Manager Marketing et Communication',
        'Manager Finance et Comptabilité',
        'Manager Logistique',
        'Manager Système Informatique',
        'Manager Technique'
    ].includes(currentUser.role);


    const handleNewRequestChange = (field: keyof typeof newRequest, value: any) => {
        setNewRequest(prev => ({ ...prev, [field]: value }));
    };

    const handleEditingRequestChange = (field: keyof Request, value: any) => {
        setEditingRequest(prev => (prev ? { ...prev, [field]: value } : null));
    };

    const handleSubmitRequest = () => {
        if (!newRequest.type || !newRequest.startDate || !newRequest.endDate || !newRequest.reason) {
            toast({ variant: "destructive", title: "Champs manquants", description: "Veuillez remplir tous les champs obligatoires." });
            return;
        }
        const newRequestData: Request = {
            id: Date.now(),
            userId: currentUser.id,
            status: 'En attente',
            ...newRequest,
        };
        setRequests(prev => [newRequestData, ...prev]);

        // Create notification for manager
        if (currentUser.managerId) {
            addNotification({
                userId: currentUser.managerId,
                title: 'Nouvelle demande d\'absence',
                message: `${currentUser.name} a soumis une nouvelle demande de ${newRequest.type}.`,
                link: '/dashboard/requests',
            });
        }
        // Also notify ADMIN
        const admin = allUsers.find(u => u.role === 'ADMIN');
        if (admin) {
            addNotification({
                userId: admin.id,
                title: `Demande d'absence de ${currentUser.name}`,
                message: `${currentUser.name} a soumis une nouvelle demande de ${newRequest.type}.`,
                link: '/dashboard/requests',
            });
        }


        toast({ title: "Demande soumise", description: "Votre demande a été envoyée pour approbation." });
        setIsNewRequestOpen(false);
        setNewRequest(initialNewRequestState);
    };

    const handleUpdateRequest = () => {
        if (!editingRequest) return;
        if (!editingRequest.type || !editingRequest.startDate || !editingRequest.endDate || !editingRequest.reason) {
            toast({ variant: "destructive", title: "Champs manquants", description: "Veuillez remplir tous les champs obligatoires." });
            return;
        }
        setRequests(prev => prev.map(r => r.id === editingRequest.id ? editingRequest : r));
        toast({ title: "Demande modifiée", description: "Votre demande a été mise à jour." });
        setIsEditRequestOpen(false);
        setEditingRequest(null);
    };
    
    const handleViewRequest = (request: Request) => {
        setSelectedRequest(request);
        setManagerComment(request.managerComment || "");
        setIsViewRequestOpen(true);
    };

    const handleEditRequest = (request: Request) => {
        setEditingRequest({ ...request });
        setIsEditRequestOpen(true);
    };
    
    const processRequestUpdate = (id: number, status: RequestStatus) => {
        const requestToUpdate = requests.find(r => r.id === id);
        if (!requestToUpdate) return;
    
        if (currentUser.role !== 'COLLABORATEUR' && status === 'Refusée' && !managerComment.trim()) {
            toast({
                variant: "destructive",
                title: "Commentaire requis",
                description: "Veuillez laisser un commentaire pour justifier votre décision de refus.",
            });
            return;
        }
    
        const finalComment = managerComment || (status === 'Approuvée' ? 'Approuvé' : requestToUpdate.managerComment);
        const updatedRequest = { ...requestToUpdate, status, managerComment: finalComment };
        setRequests(requests.map(req => req.id === id ? updatedRequest : req));
        
        const collaborator = allUsers.find(u => u.id === updatedRequest.userId);
        
        toast({ 
            title: `Demande ${status.toLowerCase()}`, 
            description: `La demande de ${collaborator?.name} a été ${status.toLowerCase()}.`
        });
        
        // Notify collaborator of the decision
        addNotification({
            userId: updatedRequest.userId,
            title: `Votre demande a été ${status.toLowerCase()}`,
            message: `Votre demande de ${updatedRequest.type} du ${formatDate(updatedRequest.startDate)} au ${formatDate(updatedRequest.endDate)} a été ${status.toLowerCase()}.`,
            link: '/dashboard/requests'
        });

        if(isViewRequestOpen) {
          setIsViewRequestOpen(false);
        }
        setRequestToConfirm(null);
        setManagerComment("");
        setSelectedRequest(null);
    };
    
    const filteredRequests = requests.filter(req => {
        const user = allUsers.find(u => u.id === req.userId);
        const searchMatch = searchTerm === "" || (user && user.name.toLowerCase().includes(searchTerm.toLowerCase()));
        const typeMatch = typeFilter === 'all' || req.type === typeFilter;
        const statusMatch = statusFilter === 'all' || req.status === statusFilter;
        return searchMatch && typeMatch && statusMatch;
    });

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-headline text-lg text-black dark:text-white">Demande d'absence</CardTitle>
                    {canCreateRequest && (
                    <Dialog open={isNewRequestOpen} onOpenChange={setIsNewRequestOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="text-xs h-7">
                                <Plus size={14} className="mr-2" /> <span className="text-white">Nouvelle demande</span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md bg-card">
                            <DialogHeader>
                                <DialogTitle className="text-sm">Nouvelle demande d'absence</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4 text-xs">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="type" className="text-right text-[11px]">Type <span className="text-destructive">*</span></Label>
                                    <Select value={newRequest.type} onValueChange={(v: RequestType) => handleNewRequestChange('type', v)}>
                                        <SelectTrigger className="col-span-3 h-8 text-[11px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{requestTypes.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="startDate" className="text-right text-[11px]">Date de début <span className="text-destructive">*</span></Label>
                                    <Input id="startDate" type="date" value={newRequest.startDate} onChange={(e) => handleNewRequestChange('startDate', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="endDate" className="text-right text-[11px]">Date de fin <span className="text-destructive">*</span></Label>
                                    <Input id="endDate" type="date" value={newRequest.endDate} onChange={(e) => handleNewRequestChange('endDate', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                                </div>
                                <div className="grid grid-cols-4 items-start gap-4">
                                    <Label htmlFor="reason" className="text-right pt-2 text-[11px]">Motif <span className="text-destructive">*</span></Label>
                                    <Textarea id="reason" value={newRequest.reason} onChange={(e) => handleNewRequestChange('reason', e.target.value)} className="col-span-3 min-h-[60px] text-[11px]" />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="attachment" className="text-right text-[11px]">Pièce jointe</Label>
                                    <Input id="attachment" type="file" className="col-span-3 h-8 text-[11px]" />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleSubmitRequest} size="sm" className="text-xs"><span className="text-white">Soumettre la demande</span></Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    )}
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-3 mb-6">
                        <Dialog open={isSearchDialogOpen} onOpenChange={setIsSearchDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground">
                                    <Search className="h-4 w-4" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-xs">
                                <DialogHeader>
                                    <DialogTitle>Rechercher un employé</DialogTitle>
                                </DialogHeader>
                                <div className="relative w-full">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input 
                                        placeholder="Nom de l'employé..." 
                                        className="pl-8 w-full h-9 text-xs" 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </DialogContent>
                        </Dialog>
                        <Select value={typeFilter} onValueChange={(value: RequestType | 'all') => setTypeFilter(value)}>
                            <SelectTrigger className="w-full sm:w-[180px] h-9 text-xs"><SelectValue placeholder="Tous les types" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">Tous les types</SelectItem>
                                {requestTypes.map(t=><SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <Select value={statusFilter} onValueChange={(value: RequestStatus | 'all') => setStatusFilter(value)}>
                            <SelectTrigger className="w-full sm:w-[180px] h-9 text-xs"><SelectValue placeholder="Tous les statuts" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">Tous les statuts</SelectItem>
                                {requestStatuses.map(s=><SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-primary/10 hover:bg-primary/20">
                                    {currentUser.role !== 'COLLABORATEUR' && <TableHead className="text-xs font-bold text-black dark:text-white border-r">Employé</TableHead>}
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Type</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Période</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Statut</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRequests.map(req => {
                                    const user = allUsers.find(u => u.id === req.userId);
                                    return (
                                        <TableRow 
                                            key={req.id} 
                                            className="text-xs hover:bg-blue-100/50 dark:hover:bg-blue-900/20 cursor-pointer"
                                            onClick={() => handleViewRequest(req)}
                                        >
                                            {currentUser.role !== 'COLLABORATEUR' && <TableCell className="font-medium text-foreground border-r">{user?.name}</TableCell>}
                                            <TableCell className="border-r">{req.type}</TableCell>
                                            <TableCell className="border-r">{formatDate(req.startDate)} au {formatDate(req.endDate)}</TableCell>
                                            <TableCell className="border-r"><Badge className={cn("border-none", getStatusColor(req.status))}>{req.status}</Badge></TableCell>
                                            <TableCell onClick={(e) => e.stopPropagation()}>
                                                <div className="flex items-center space-x-1">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleViewRequest(req)}>
                                                        <Eye size={16} />
                                                    </Button>
                                                    {req.userId === currentUser.id && req.status === 'En attente' && (
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEditRequest(req)}>
                                                            <Edit size={16} />
                                                        </Button>
                                                    )}
                                                    {currentUser.role !== 'COLLABORATEUR' && req.status === 'En attente' && (
                                                        <>
                                                            <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-green-500 hover:text-green-600"><Check size={16} /></Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>Confirmer l'approbation</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            Êtes-vous sûr de vouloir approuver la demande de {user?.name} ?
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                                                                        <AlertDialogAction onClick={() => processRequestUpdate(req.id, 'Approuvée')}>Confirmer</AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                             <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600"><X size={16} /></Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>Confirmer le refus</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            Êtes-vous sûr de vouloir refuser la demande de {user?.name} ? Un commentaire est requis pour cette action.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <div className="py-4">
                                                                        <Textarea 
                                                                            placeholder="Motif du refus..."
                                                                            value={managerComment}
                                                                            onChange={(e) => setManagerComment(e.target.value)}
                                                                        />
                                                                    </div>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel onClick={() => setManagerComment('')}>Annuler</AlertDialogCancel>
                                                                        <AlertDialogAction variant="destructive" onClick={() => processRequestUpdate(req.id, 'Refusée')}>Confirmer le refus</AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        </>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {selectedRequest && (
                <Dialog open={isViewRequestOpen} onOpenChange={setIsViewRequestOpen}>
                    <DialogContent className="bg-card">
                        <DialogHeader>
                            <DialogTitle className="text-sm">Détails de la demande</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 text-xs py-4">
                           <div><strong>Employé:</strong> {allUsers.find(u=> u.id === selectedRequest.userId)?.name}</div>
                           <div><strong>Département:</strong> {allUsers.find(u => u.id === selectedRequest.userId)?.department}</div>
                           <div><strong>Type:</strong> {selectedRequest.type}</div>
                           <div><strong>Période:</strong> Du {formatDate(selectedRequest.startDate)} au {formatDate(selectedRequest.endDate)}</div>
                           <div><strong>Motif:</strong> {selectedRequest.reason}</div>
                           <div><strong>Statut:</strong> <Badge className={cn("border-none", getStatusColor(selectedRequest.status))}>{selectedRequest.status}</Badge></div>
                           {selectedRequest.attachmentUrl && <Button variant="link" className="text-xs p-0 h-auto">Voir la pièce jointe</Button>}
                           {selectedRequest.managerComment && <div><strong>Commentaire du manager:</strong> {selectedRequest.managerComment}</div>}

                           {currentUser.role !== 'COLLABORATEUR' && selectedRequest.status === 'En attente' && (
                                <div className="space-y-2 pt-4">
                                    <Label htmlFor="managerComment" className="text-xs font-semibold">Commentaire (obligatoire si refus)</Label>
                                    <Textarea 
                                        id="managerComment"
                                        value={managerComment}
                                        onChange={(e) => setManagerComment(e.target.value)}
                                        placeholder="Ajoutez un motif clair et professionnel pour votre décision..."
                                        className="text-xs"
                                    />
                                </div>
                           )}
                        </div>
                        {currentUser.role !== 'COLLABORATEUR' && selectedRequest.status === 'En attente' && (
                             <DialogFooter>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" size="sm" className="text-xs"><X size={14} className="mr-2" /> Refuser</Button>
                                    </AlertDialogTrigger>
                                     <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Confirmer le refus</AlertDialogTitle>
                                        </AlertDialogHeader>
                                         <AlertDialogDescription>
                                             Êtes-vous sûr de vouloir refuser cette demande ? Le commentaire que vous avez saisi sera enregistré.
                                         </AlertDialogDescription>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                                            <AlertDialogAction variant="destructive" onClick={() => processRequestUpdate(selectedRequest.id, 'Refusée')}>Confirmer le refus</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                         <Button variant="default" size="sm" className="text-xs"><Check size={14} className="mr-2" /> <span className="text-white">Approuver</span></Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Confirmer l'approbation</AlertDialogTitle>
                                        </AlertDialogHeader>
                                        <AlertDialogDescription>
                                            Êtes-vous sûr de vouloir approuver cette demande ?
                                        </AlertDialogDescription>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => processRequestUpdate(selectedRequest.id, 'Approuvée')}>Confirmer</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </DialogFooter>
                        )}
                    </DialogContent>
                </Dialog>
            )}

            {editingRequest && (
                 <Dialog open={isEditRequestOpen} onOpenChange={setIsEditRequestOpen}>
                    <DialogContent className="sm:max-w-md bg-card">
                        <DialogHeader>
                            <DialogTitle className="text-sm">Modifier la demande d'absence</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 text-xs">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-type" className="text-right text-[11px]">Type <span className="text-destructive">*</span></Label>
                                <Select value={editingRequest.type} onValueChange={(v: RequestType) => handleEditingRequestChange('type', v)}>
                                    <SelectTrigger className="col-span-3 h-8 text-[11px]"><SelectValue /></SelectTrigger>
                                    <SelectContent>{requestTypes.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-startDate" className="text-right text-[11px]">Date de début <span className="text-destructive">*</span></Label>
                                <Input id="edit-startDate" type="date" value={editingRequest.startDate} onChange={(e) => handleEditingRequestChange('startDate', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-endDate" className="text-right text-[11px]">Date de fin <span className="text-destructive">*</span></Label>
                                <Input id="edit-endDate" type="date" value={editingRequest.endDate} onChange={(e) => handleEditingRequestChange('endDate', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                            </div>
                            <div className="grid grid-cols-4 items-start gap-4">
                                <Label htmlFor="edit-reason" className="text-right pt-2 text-[11px]">Motif <span className="text-destructive">*</span></Label>
                                <Textarea id="edit-reason" value={editingRequest.reason} onChange={(e) => handleEditingRequestChange('reason', e.target.value)} className="col-span-3 min-h-[60px] text-[11px]" />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-attachment" className="text-right text-[11px]">Pièce jointe</Label>
                                <Input id="edit-attachment" type="file" className="col-span-3 h-8 text-[11px]" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={() => setIsEditRequestOpen(false)} variant="ghost" size="sm" className="text-xs">Annuler</Button>
                            <Button onClick={handleUpdateRequest} size="sm" className="text-xs"><span className="text-white">Sauvegarder</span></Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
