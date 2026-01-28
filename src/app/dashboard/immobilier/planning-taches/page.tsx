'use client';

import React, { useState, useMemo } from "react";
import { useRouter } from 'next/navigation';
import { useAuth } from "@/components/auth/auth-provider";
import { getFilteredData, users as allUsers, chantiers as allChantiers } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, ArrowLeft, GanttChartSquare } from "lucide-react";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import type { Task, TaskStatus, Priority, User, Chantier } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format, parseISO } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GanttChartView } from "@/components/dashboard/planning/gantt-chart-view";

const initialNewTaskState: Omit<Task, 'id' | 'hoursSpent'> = {
    title: "",
    description: "",
    assignedTo: 0,
    status: "À faire",
    priority: "Moyenne",
    startDate: "",
    deadline: "",
    progress: 0,
    projectId: 0,
    objective: "",
    result: "",
};

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch (error) {
        return dateString;
    }
};

export default function PlanningTachesPage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    if (!currentUser) return null;

    const { tasks: initialTasks, chantiers } = getFilteredData(currentUser);
    const chantierIds = useMemo(() => chantiers.map(c => c.id), [chantiers]);
    const initialChantierTasks = useMemo(() => initialTasks.filter(t => chantierIds.includes(t.projectId)), [initialTasks, chantierIds]);
    
    const [tasks, setTasks] = useState<Task[]>(initialChantierTasks);
    const [chantierFilter, setChantierFilter] = useState<number | 'all'>('all');
    const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
    const [isNewTaskDialogOpen, setIsNewTaskDialogOpen] = useState(false);
    const [newTask, setNewTask] = useState(initialNewTaskState);
    const { toast } = useToast();
    
    const assignableUsers = allUsers.filter(u => u.role === 'AgentTerrain' || u.role === 'AdminImmobilier');

    const handleNewTaskChange = (field: keyof typeof newTask, value: any) => {
        setNewTask(prev => ({ ...prev, [field]: value }));
    };
    
    const handleAssignTask = () => {
        if (!newTask.title || !newTask.projectId || !newTask.assignedTo || !newTask.startDate || !newTask.deadline) {
            toast({
                variant: "destructive",
                title: "Champs obligatoires manquants",
                description: "Veuillez remplir le titre, le chantier, assigner un collaborateur, la date de début et l'échéance.",
            });
            return;
        }
        
        const newTaskData: Task = {
            id: Date.now(),
            ...newTask,
            hoursSpent: 0,
        };

        setTasks(prev => [newTaskData, ...prev]);
        
        toast({
            title: "Tâche créée",
            description: `La tâche "${newTask.title}" a été créée pour le chantier sélectionné.`,
        });
        setIsNewTaskDialogOpen(false);
        setNewTask(initialNewTaskState);
    };

    const filteredTasks = tasks.filter(task => {
        const chantierMatch = chantierFilter === 'all' || task.projectId === chantierFilter;
        const statusMatch = statusFilter === 'all' || task.status === statusFilter;
        return chantierMatch && statusMatch;
    });

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                     <div>
                        <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                            <ArrowLeft size={14} className="mr-2" /> Retour
                        </Button>
                        <CardTitle className="font-headline text-lg text-black dark:text-white">Planning & Suivi des Tâches</CardTitle>
                    </div>
                    <Dialog open={isNewTaskDialogOpen} onOpenChange={setIsNewTaskDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="text-xs h-7">
                                <Plus size={14} className="mr-2" /> <span className="text-white">Nouvelle Tâche</span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md bg-card">
                            <DialogHeader>
                                <DialogTitle className="text-sm">Créer une nouvelle tâche de chantier</DialogTitle>
                                <DialogDescription className="text-xs">
                                    Remplissez les détails pour créer une nouvelle tâche. Les champs marqués d'un <span className="text-destructive">*</span> sont obligatoires.
                                </DialogDescription>
                            </DialogHeader>
                             <ScrollArea className="max-h-[70vh] pr-6">
                                <div className="grid gap-4 py-4 text-xs">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="title" className="text-right text-[11px]">Titre <span className="text-destructive">*</span></Label>
                                        <Input id="title" value={newTask.title} onChange={(e) => handleNewTaskChange('title', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                                    </div>
                                    <div className="grid grid-cols-4 items-start gap-4">
                                        <Label htmlFor="description" className="text-right pt-2 text-[11px]">Description</Label>
                                        <Textarea id="description" value={newTask.description} onChange={(e) => handleNewTaskChange('description', e.target.value)} className="col-span-3 min-h-[28px] text-[11px]" />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="chantier" className="text-right text-[11px]">Chantier <span className="text-destructive">*</span></Label>
                                        <Select value={String(newTask.projectId)} onValueChange={(value) => handleNewTaskChange('projectId', Number(value))}>
                                            <SelectTrigger className="col-span-3 h-8 text-[11px]">
                                                <SelectValue placeholder="Sélectionner un chantier" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {chantiers.map(chantier => (
                                                    <SelectItem key={chantier.id} value={String(chantier.id)} className="text-xs">{chantier.nom}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="assignedTo" className="text-right text-[11px]">Assigné à <span className="text-destructive">*</span></Label>
                                        <Select value={newTask.assignedTo ? String(newTask.assignedTo) : ""} onValueChange={(value) => handleNewTaskChange('assignedTo', Number(value))}>
                                            <SelectTrigger className="col-span-3 h-8 text-[11px]">
                                                <SelectValue placeholder="Sélectionner un collaborateur" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {assignableUsers.map(user => (
                                                    <SelectItem key={user.id} value={String(user.id)} className="text-xs">{user.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="priority" className="text-right text-[11px]">Priorité</Label>
                                        <Select value={newTask.priority} onValueChange={(value) => handleNewTaskChange('priority', value)}>
                                            <SelectTrigger className="col-span-3 h-8 text-[11px]"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Basse" className="text-xs">Basse</SelectItem>
                                                <SelectItem value="Moyenne" className="text-xs">Moyenne</SelectItem>
                                                <SelectItem value="Haute" className="text-xs">Haute</SelectItem>
                                                <SelectItem value="Urgente" className="text-xs">Urgente</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="startDate" className="text-right text-[11px]">Date de début <span className="text-destructive">*</span></Label>
                                        <Input id="startDate" type="date" value={newTask.startDate} onChange={(e) => handleNewTaskChange('startDate', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="deadline" className="text-right text-[11px]">Échéance <span className="text-destructive">*</span></Label>
                                        <Input id="deadline" type="date" value={newTask.deadline} onChange={(e) => handleNewTaskChange('deadline', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                                    </div>
                                     <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="progress" className="text-right text-[11px]">Progression (%)</Label>
                                        <Input id="progress" type="number" min="0" max="100" value={newTask.progress} onChange={(e) => handleNewTaskChange('progress', Number(e.target.value))} className="col-span-3 h-8 text-[11px]" />
                                    </div>
                                </div>
                            </ScrollArea>
                            <DialogFooter>
                                <Button onClick={handleAssignTask} size="sm" className="text-xs"><span className="text-white">Créer la tâche</span></Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="list">
                        <div className="flex justify-between items-center mb-6">
                            <TabsList>
                                <TabsTrigger value="list">Liste</TabsTrigger>
                                <TabsTrigger value="gantt">Gantt</TabsTrigger>
                            </TabsList>
                            <div className="flex flex-wrap gap-3">
                                <Select value={String(chantierFilter)} onValueChange={(value) => setChantierFilter(value === 'all' ? 'all' : Number(value))}>
                                    <SelectTrigger className="w-full sm:w-[200px] h-9 text-xs">
                                        <SelectValue placeholder="Tous les chantiers" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all" className="text-xs">Tous les chantiers</SelectItem>
                                        {chantiers.map(c => <SelectItem key={c.id} value={String(c.id)} className="text-xs">{c.nom}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Select value={statusFilter} onValueChange={(value: TaskStatus | 'all') => setStatusFilter(value)}>
                                    <SelectTrigger className="w-full sm:w-[180px] h-9 text-xs">
                                        <SelectValue placeholder="Tous les statuts" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all" className="text-xs">Tous les statuts</SelectItem>
                                        <SelectItem value="À faire" className="text-xs">À faire</SelectItem>
                                        <SelectItem value="En cours" className="text-xs">En cours</SelectItem>
                                        <SelectItem value="Terminé" className="text-xs">Terminé</SelectItem>
                                        <SelectItem value="En stand by" className="text-xs">En stand by</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <TabsContent value="list">
                             <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-primary/10 hover:bg-primary/20">
                                            <TableHead className="w-[30%] text-xs font-bold text-black dark:text-white border-r">Tâche</TableHead>
                                            <TableHead className="text-xs font-bold text-black dark:text-white border-r">Chantier</TableHead>
                                            <TableHead className="text-xs font-bold text-black dark:text-white border-r">Assigné à</TableHead>
                                            <TableHead className="text-xs font-bold text-black dark:text-white border-r">Priorité</TableHead>
                                            <TableHead className="text-xs font-bold text-black dark:text-white border-r">Échéance</TableHead>
                                            <TableHead className="text-xs font-bold text-black dark:text-white border-r">Statut</TableHead>
                                            <TableHead className="text-xs font-bold text-black dark:text-white">Progression</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredTasks.map(task => {
                                            const assignedUser = allUsers.find(u => u.id === task.assignedTo);
                                            const chantier = allChantiers.find(c => c.id === task.projectId);
                                            return (
                                                <TableRow key={task.id} className="text-xs hover:bg-blue-100/50 dark:hover:bg-blue-900/20 cursor-pointer">
                                                    <TableCell className="font-medium text-foreground border-r">{task.title}</TableCell>
                                                    <TableCell className="border-r">{chantier?.nom || 'N/A'}</TableCell>
                                                    <TableCell className="border-r">{assignedUser?.name}</TableCell>
                                                    <TableCell className="border-r"><PriorityBadge priority={task.priority} /></TableCell>
                                                    <TableCell className="border-r">{formatDate(task.deadline)}</TableCell>
                                                    <TableCell className="border-r"><StatusBadge status={task.status} /></TableCell>
                                                    <TableCell className="font-medium text-foreground">
                                                        <div className="flex items-center gap-2">
                                                            <Progress value={task.progress || 0} className="h-1.5 w-20" />
                                                            <span>{task.progress || 0}%</span>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </TabsContent>
                        <TabsContent value="gantt">
                            <GanttChartView tasks={filteredTasks} />
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
