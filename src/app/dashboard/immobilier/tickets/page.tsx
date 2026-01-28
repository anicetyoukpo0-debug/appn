
'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { chantiers as allChantiers, users as allUsers, tickets as initialTickets } from '@/lib/data';
import type { Chantier, User, Ticket, Priority, TicketStatus } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Eye, Edit, Check, X } from 'lucide-react';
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
import { PriorityBadge } from '@/components/shared/priority-badge';

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd MMM yyyy, HH:mm', { locale: fr });
    } catch (error) {
        return dateString;
    }
};

const getTicketStatusBadge = (status: TicketStatus) => {
    const colors: Record<TicketStatus, string> = {
        'Ouvert': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
        'En cours': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        'Résolu': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        'Fermé': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    };
    return <Badge className={cn("border-none text-xs", colors[status])}>{status}</Badge>;
};

const ticketPriorities: Priority[] = ['Basse', 'Moyenne', 'Haute', 'Urgente'];

export default function TicketsPage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    if (!currentUser) return null;

    const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
    const [selectedChantierId, setSelectedChantierId] = useState<'all' | number>(allChantiers[0]?.id || 'all');
    const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
    const [viewingTicket, setViewingTicket] = useState<Ticket | null>(null);
    
    const initialNewTicketState: Omit<Ticket, 'id' | 'createdAt' | 'reportedById'> = {
        chantierId: selectedChantierId === 'all' ? 0 : selectedChantierId,
        title: '',
        description: '',
        priority: 'Moyenne',
        status: 'Ouvert',
    };
    const [newTicket, setNewTicket] = useState(initialNewTicketState);

    const filteredTickets = useMemo(() => {
        return tickets.filter(r => selectedChantierId === 'all' || r.chantierId === selectedChantierId)
            .sort((a,b) => parseISO(b.createdAt).getTime() - parseISO(a.createdAt).getTime());
    }, [tickets, selectedChantierId]);
    
    const assignableUsers = allUsers.filter(u => ['AgentTerrain', 'AdminImmobilier', 'MANAGER', 'ADMIN'].includes(u.role));

    const handleCreateTicket = () => {
        if (!newTicket.chantierId || !newTicket.title || !newTicket.description) {
            toast({ variant: "destructive", title: "Données invalides", description: "Veuillez sélectionner un chantier, un titre et une description." });
            return;
        }
        const newTicketData: Ticket = {
            id: Date.now(),
            createdAt: new Date().toISOString(),
            reportedById: currentUser.id,
            ...newTicket,
        };
        setTickets(prev => [newTicketData, ...prev]);
        toast({ title: "Ticket créé", description: "Le ticket a été enregistré et notifié." });
        setIsNewTicketOpen(false);
        setNewTicket(initialNewTicketState);
    };

    const handleUpdateTicket = (ticket: Ticket, newStatus: TicketStatus) => {
        const updatedTicket = { ...ticket, status: newStatus };
        if (newStatus === 'Fermé' || newStatus === 'Résolu') {
            updatedTicket.resolvedAt = new Date().toISOString();
        }
        setTickets(prev => prev.map(t => t.id === ticket.id ? updatedTicket : t));
        toast({ title: `Ticket #${ticket.id} mis à jour`, description: `Nouveau statut: ${newStatus}` });
        setViewingTicket(updatedTicket);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                          <ArrowLeft size={14} className="mr-2" /> Retour
                        </Button>
                        <CardTitle className="font-headline text-lg text-black dark:text-white">Tickets & Interventions</CardTitle>
                        <CardDescription>Suivi des pannes, anomalies et demandes d'intervention sur les chantiers.</CardDescription>
                    </div>
                     <div className="flex gap-2">
                        <Select value={String(selectedChantierId)} onValueChange={(value) => setSelectedChantierId(value === 'all' ? 'all' : Number(value))}>
                          <SelectTrigger className="w-full sm:w-[280px]"><SelectValue placeholder="Sélectionner un chantier" /></SelectTrigger>
                          <SelectContent>
                              <SelectItem value="all">Tous les chantiers</SelectItem>
                              {allChantiers.map((chantier) => (<SelectItem key={chantier.id} value={String(chantier.id)}>{chantier.nom}</SelectItem>))}
                          </SelectContent>
                        </Select>
                        <Dialog open={isNewTicketOpen} onOpenChange={setIsNewTicketOpen}>
                            <DialogTrigger asChild><Button size="sm" className="h-9"><Plus className="w-4 h-4 mr-2" /><span className="text-white">Nouveau Ticket</span></Button></DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader><DialogTitle>Créer un nouveau ticket</DialogTitle></DialogHeader>
                                <div className="space-y-4 py-2 text-xs">
                                    <div className="space-y-1">
                                        <Label>Chantier</Label>
                                        <Select value={String(newTicket.chantierId)} onValueChange={(v) => setNewTicket({...newTicket, chantierId: Number(v)})}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>{allChantiers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>)}</SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Titre</Label>
                                        <Input value={newTicket.title} onChange={(e) => setNewTicket({...newTicket, title: e.target.value})} placeholder="Ex: Panne électrique compresseur..."/>
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Description de l'anomalie</Label>
                                        <Textarea value={newTicket.description} onChange={(e) => setNewTicket({...newTicket, description: e.target.value})} placeholder="Détaillez le problème rencontré..."/>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <Label>Priorité</Label>
                                            <Select value={newTicket.priority} onValueChange={(v: Priority) => setNewTicket({...newTicket, priority: v})}>
                                                <SelectTrigger><SelectValue/></SelectTrigger>
                                                <SelectContent>{ticketPriorities.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                                            </Select>
                                        </div>
                                         <div className="space-y-1">
                                            <Label>Assigner à (optionnel)</Label>
                                            <Select value={newTicket.assignedToId ? String(newTicket.assignedToId) : ''} onValueChange={(v) => setNewTicket({...newTicket, assignedToId: Number(v)})}>
                                                <SelectTrigger><SelectValue placeholder="Choisir un technicien"/></SelectTrigger>
                                                <SelectContent>{assignableUsers.map(u => <SelectItem key={u.id} value={String(u.id)}>{u.name}</SelectItem>)}</SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter><Button onClick={handleCreateTicket}><span className="text-white">Créer le ticket</span></Button></DialogFooter>
                            </DialogContent>
                        </Dialog>
                     </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[35%]">Ticket</TableHead>
                                <TableHead>Chantier</TableHead>
                                <TableHead>Priorité</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead>Assigné à</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredTickets.map(ticket => {
                                const chantier = allChantiers.find(c => c.id === ticket.chantierId);
                                const assignedUser = allUsers.find(u => u.id === ticket.assignedToId);
                                return (
                                    <TableRow key={ticket.id} className="cursor-pointer" onClick={() => setViewingTicket(ticket)}>
                                        <TableCell className="font-medium">{ticket.title}</TableCell>
                                        <TableCell>{chantier?.nom}</TableCell>
                                        <TableCell><PriorityBadge priority={ticket.priority} /></TableCell>
                                        <TableCell>{getTicketStatusBadge(ticket.status)}</TableCell>
                                        <TableCell>{assignedUser?.name || 'Non assigné'}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{formatDate(ticket.createdAt)}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => {e.stopPropagation(); setViewingTicket(ticket)}}>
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

            {viewingTicket && (
                <Dialog open={!!viewingTicket} onOpenChange={(open) => !open && setViewingTicket(null)}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">#{viewingTicket.id}: {viewingTicket.title}</DialogTitle>
                            <DialogDescription>Chantier: {allChantiers.find(c => c.id === viewingTicket.chantierId)?.nom}</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4 text-sm">
                            <p><strong className="text-muted-foreground">Description:</strong> {viewingTicket.description}</p>
                            <div className="grid grid-cols-2 gap-4">
                                <div><strong className="text-muted-foreground">Signalé par:</strong> {allUsers.find(u => u.id === viewingTicket.reportedById)?.name}</div>
                                <div><strong className="text-muted-foreground">Le:</strong> {formatDate(viewingTicket.createdAt)}</div>
                                <div><strong className="text-muted-foreground">Priorité:</strong> <PriorityBadge priority={viewingTicket.priority}/></div>
                                <div><strong className="text-muted-foreground">Statut:</strong> {getTicketStatusBadge(viewingTicket.status)}</div>
                                <div><strong className="text-muted-foreground">Assigné à:</strong> {allUsers.find(u => u.id === viewingTicket.assignedToId)?.name || 'Non assigné'}</div>
                                {viewingTicket.resolvedAt && <div><strong className="text-muted-foreground">Résolu le:</strong> {formatDate(viewingTicket.resolvedAt)}</div>}
                            </div>
                        </div>
                        {currentUser.role !== 'COLLABORATEUR' && (
                        <DialogFooter>
                            {viewingTicket.status === 'Ouvert' && (
                                <Button variant="outline" size="sm" onClick={() => handleUpdateTicket(viewingTicket, 'En cours')}>Marquer "En cours"</Button>
                            )}
                            {viewingTicket.status === 'En cours' && (
                                <Button variant="outline" size="sm" onClick={() => handleUpdateTicket(viewingTicket, 'Résolu')}>Marquer "Résolu"</Button>
                            )}
                            {viewingTicket.status === 'Résolu' && (
                                 <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleUpdateTicket(viewingTicket, 'Fermé')}>Clôturer le ticket</Button>
                            )}
                        </DialogFooter>
                        )}
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
