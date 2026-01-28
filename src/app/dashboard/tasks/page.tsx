'use client';

import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { getFilteredData, projects as allProjects, users as allUsers } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Eye, Edit } from "lucide-react";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Task, TaskStatus, Priority } from "@/lib/types";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format, parseISO } from "date-fns";

const initialNewTaskState: Omit<Task, 'id' | 'assignedTo' | 'hoursSpent'> = {
    title: "",
    description: "",
    objective: "",
    result: "",
    projectId: 0,
    status: "À faire",
    priority: "Moyenne",
    startDate: "",
    deadline: "",
};

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch (error) {
        return dateString;
    }
};

export default function TasksPage() {
    const { currentUser } = useAuth();
    if (!currentUser) return null;

    const { tasks: initialTasks, projects } = getFilteredData(currentUser);
    
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
    const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
    const [isNewTaskDialogOpen, setIsNewTaskDialogOpen] = useState(false);
    const [isViewTaskDialogOpen, setIsViewTaskDialogOpen] = useState(false);
    const [isEditTaskDialogOpen, setIsEditTaskDialogOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [newTask, setNewTask] = useState(initialNewTaskState);
    const { toast } = useToast();

    const filteredTasks = tasks.filter(task => {
        const statusMatch = statusFilter === 'all' || task.status === statusFilter;
        const priorityMatch = priorityFilter === 'all' || task.priority === priorityFilter;
        return statusMatch && priorityMatch;
    });

    const handleNewTaskChange = (field: keyof typeof newTask, value: any) => {
        setNewTask(prev => ({ ...prev, [field]: value }));
    };

    const handleCreateTask = () => {
        if (!newTask.title || !newTask.description || !newTask.objective || !newTask.result || !newTask.projectId || !newTask.startDate || !newTask.deadline) {
            toast({
                variant: "destructive",
                title: "Champs obligatoires manquants",
                description: "Veuillez remplir tous les champs obligatoires.",
            });
            return;
        }

        const newTaskData: Task = {
            id: Date.now(),
            ...newTask,
            assignedTo: currentUser.id,
            hoursSpent: 0,
        };

        setTasks(prev => [newTaskData, ...prev]);

        toast({
            title: "Tâche créée",
            description: `La tâche "${newTask.title}" a été ajoutée.`,
        });
        setIsNewTaskDialogOpen(false);
        setNewTask(initialNewTaskState);
    };

    const handleViewTask = (task: Task) => {
        setSelectedTask(task);
        setIsViewTaskDialogOpen(true);
    }

    const handleEditTask = (task: Task) => {
        setEditingTask({ ...task });
        setIsEditTaskDialogOpen(true);
    };
    
    const handleUpdateTask = () => {
        if (!editingTask || !currentUser) return;
        
        if (!editingTask.title || !editingTask.description || !editingTask.objective || !editingTask.result || !editingTask.projectId || !editingTask.startDate || !editingTask.deadline) {
            toast({
                variant: "destructive",
                title: "Champs obligatoires manquants",
                description: "Veuillez remplir tous les champs obligatoires.",
            });
            return;
        }

        setTasks(tasks.map(task => task.id === editingTask.id ? editingTask : task));
        
        toast({
            title: "Tâche mise à jour",
            description: `La tâche "${editingTask.title}" a été modifiée.`,
        });
        setIsEditTaskDialogOpen(false);
        setEditingTask(null);
    };

    const handleEditingTaskChange = (field: keyof Task, value: any) => {
        if (editingTask) {
            setEditingTask(prev => prev ? { ...prev, [field]: value } : null);
        }
    };
    
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-headline text-lg text-black dark:text-white">Tâches</CardTitle>
                    <Dialog open={isNewTaskDialogOpen} onOpenChange={setIsNewTaskDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="text-xs h-7">
                                <Plus size={14} className="mr-2" /> <span className="text-white">Nouvelle tâche</span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md bg-card">
                            <DialogHeader>
                                <DialogTitle className="text-sm">Créer une nouvelle tâche</DialogTitle>
                                <DialogDescription className="text-xs">
                                    Remplissez les détails pour créer une nouvelle tâche. Les champs marqués d'un <span className="text-destructive">*</span> sont obligatoires.
                                </DialogDescription>
                            </DialogHeader>
                            <ScrollArea className="max-h-[70vh] pr-6">
                                <div className="grid gap-4 py-4 text-xs">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="title" className="text-right text-[10px]">Intitulé <span className="text-destructive">*</span></Label>
                                        <Input id="title" value={newTask.title} onChange={(e) => handleNewTaskChange('title', e.target.value)} className="col-span-3 h-8 text-[10px]" />
                                    </div>
                                    <div className="grid grid-cols-4 items-start gap-4">
                                        <Label htmlFor="description" className="text-right pt-2 text-[10px]">Description <span className="text-destructive">*</span></Label>
                                        <Textarea id="description" value={newTask.description} onChange={(e) => handleNewTaskChange('description', e.target.value)} className="col-span-3 min-h-[28px] text-[10px]" />
                                    </div>
                                    <div className="grid grid-cols-4 items-start gap-4">
                                        <Label htmlFor="objective" className="text-right pt-2 text-[10px]">Objectif (s ) visé(s ) <span className="text-destructive">*</span></Label>
                                        <Textarea id="objective" value={newTask.objective} onChange={(e) => handleNewTaskChange('objective', e.target.value)} className="col-span-3 min-h-[28px] text-[10px]" />
                                    </div>
                                    <div className="grid grid-cols-4 items-start gap-4">
                                        <Label htmlFor="result" className="text-right pt-2 text-[10px]">Résultats attendu <span className="text-destructive">*</span></Label>
                                        <Textarea id="result" value={newTask.result} onChange={(e) => handleNewTaskChange('result', e.target.value)} className="col-span-3 min-h-[28px] text-[10px]" />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="project" className="text-right text-[10px]">Projet</Label>
                                        <Select value={String(newTask.projectId)} onValueChange={(value) => handleNewTaskChange('projectId', Number(value))}>
                                            <SelectTrigger className="col-span-3 h-8 text-[10px]">
                                                <SelectValue placeholder="Sélectionner un projet" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {allProjects.map(project => (
                                                    <SelectItem key={project.id} value={String(project.id)} className="text-xs">{project.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="priority" className="text-right text-[10px]">Priorité</Label>
                                        <Select value={newTask.priority} onValueChange={(value: Priority) => handleNewTaskChange('priority', value)}>
                                            <SelectTrigger className="col-span-3 h-8 text-[10px]">
                                                <SelectValue placeholder="Sélectionner une priorité" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Basse" className="text-xs">Basse</SelectItem>
                                                <SelectItem value="Moyenne" className="text-xs">Moyenne</SelectItem>
                                                <SelectItem value="Haute" className="text-xs">Haute</SelectItem>
                                                <SelectItem value="Urgente" className="text-xs">Urgente</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="status" className="text-right text-[10px]">Statut</Label>
                                        <Select value={newTask.status} onValueChange={(value: TaskStatus) => handleNewTaskChange('status', value)}>
                                            <SelectTrigger className="col-span-3 h-8 text-[10px]">
                                                <SelectValue placeholder="Sélectionner un statut" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="À faire" className="text-xs">À faire</SelectItem>
                                                <SelectItem value="En cours" className="text-xs">En cours</SelectItem>
                                                <SelectItem value="Terminé" className="text-xs">Terminé</SelectItem>
                                                <SelectItem value="En stand by" className="text-xs">En stand by</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="startDate" className="text-right text-[10px]">Date de début <span className="text-destructive">*</span></Label>
                                        <Input id="startDate" type="date" value={newTask.startDate} onChange={(e) => handleNewTaskChange('startDate', e.target.value)} className="col-span-3 h-8 text-[10px]" />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="deadline" className="text-right text-[10px]">Échéance <span className="text-destructive">*</span></Label>
                                        <Input id="deadline" type="date" value={newTask.deadline} onChange={(e) => handleNewTaskChange('deadline', e.target.value)} className="col-span-3 h-8 text-[10px]" />
                                    </div>
                                </div>
                            </ScrollArea>
                            <DialogFooter>
                                <Button onClick={handleCreateTask} size="sm" className="text-xs"><span className="text-white">Créer la tâche</span></Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-3 mb-6">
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
                        <Select value={priorityFilter} onValueChange={(value: Priority | 'all') => setPriorityFilter(value)}>
                            <SelectTrigger className="w-full sm:w-[180px] h-9 text-xs">
                                <SelectValue placeholder="Toutes les priorités" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">Toutes les priorités</SelectItem>
                                <SelectItem value="Urgente" className="text-xs">Urgente</SelectItem>
                                <SelectItem value="Haute" className="text-xs">Haute</SelectItem>
                                <SelectItem value="Moyenne" className="text-xs">Moyenne</SelectItem>
                                <SelectItem value="Basse" className="text-xs">Basse</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-primary/10 hover:bg-primary/20">
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Tâche</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Projet</TableHead>
                                    {currentUser.role !== 'COLLABORATEUR' && <TableHead className="text-xs font-bold text-black dark:text-white border-r">Assigné à</TableHead>}
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Priorité</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Statut</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Échéance</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Heures</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredTasks.map(task => {
                                    const project = allProjects.find(p => p.id === task.projectId);
                                    const assignedUser = allUsers.find(u => u.id === task.assignedTo);
                                    return (
                                        <TableRow 
                                            key={task.id} 
                                            className="text-xs hover:bg-blue-100/50 dark:hover:bg-blue-900/20 cursor-pointer"
                                            onClick={() => handleViewTask(task)}
                                        >
                                            <TableCell className="font-medium text-foreground border-r">{task.title}</TableCell>
                                            <TableCell className="border-r">{project?.name}</TableCell>
                                            {currentUser.role !== 'COLLABORATEUR' && <TableCell className="border-r">{assignedUser?.name}</TableCell>}
                                            <TableCell className="border-r"><PriorityBadge priority={task.priority} /></TableCell>
                                            <TableCell className="border-r"><StatusBadge status={task.status} /></TableCell>
                                            <TableCell className="border-r">{formatDate(task.deadline)}</TableCell>
                                            <TableCell className="font-medium text-foreground border-r">{task.hoursSpent}h</TableCell>
                                            <TableCell onClick={(e) => e.stopPropagation()}>
                                                <div className="flex space-x-1">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleViewTask(task)}>
                                                        <Eye size={16} />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditTask(task)}>
                                                        <Edit size={16} />
                                                    </Button>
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

            {selectedTask && (
                <Dialog open={isViewTaskDialogOpen} onOpenChange={setIsViewTaskDialogOpen}>
                    <DialogContent className="sm:max-w-md bg-card">
                        <DialogHeader>
                            <DialogTitle className="text-sm">Détails de la tâche</DialogTitle>
                            <DialogDescription className="text-xs">
                                Consultez les informations détaillées de la tâche.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 text-xs">
                             <h3 className="font-semibold text-base text-foreground -mb-2">{selectedTask.title}</h3>
                            
                             <div className="space-y-1">
                                <Label className="text-muted-foreground">Description</Label>
                                <p className="p-2 bg-muted/50 rounded-md text-foreground">{selectedTask.description || "Aucune description"}</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Objectif (s ) visé(s )</Label>
                                    <p className="p-2 bg-muted/50 rounded-md text-foreground">{selectedTask.objective || "Non défini"}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Résultats attendu</Label>
                                    <p className="p-2 bg-muted/50 rounded-md text-foreground">{selectedTask.result || "Non défini"}</p>
                                </div>
                            </div>
                            
                            <div className="border-t border-border my-2"></div>
                            
                            <div className="grid grid-cols-2 gap-4 items-center">
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Projet</Label>
                                    <p className="font-medium text-foreground">{allProjects.find(p => p.id === selectedTask.projectId)?.name || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Assigné à</Label>
                                    <p className="font-medium text-foreground">{allUsers.find(u => u.id === selectedTask.assignedTo)?.name || 'N/A'}</p>
                                </div>
                                 <div className="space-y-1">
                                    <Label className="text-muted-foreground">Assigné par</Label>
                                    <p className="font-medium text-foreground">{allUsers.find(u => u.id === allProjects.find(p => p.id === selectedTask.projectId)?.managerId)?.name || 'N/A'}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Date de début</Label>
                                    <p className="font-medium text-foreground">{formatDate(selectedTask.startDate)}</p>
                                </div>
                                 <div className="space-y-1">
                                    <Label className="text-muted-foreground">Échéance</Label>
                                    <p className="font-medium text-foreground">{formatDate(selectedTask.deadline)}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Priorité</Label>
                                    <div><PriorityBadge priority={selectedTask.priority} /></div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Statut</Label>
                                    <div><StatusBadge status={selectedTask.status} /></div>
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}

            {editingTask && (
                <Dialog open={isEditTaskDialogOpen} onOpenChange={setIsEditTaskDialogOpen}>
                    <DialogContent className="sm:max-w-md bg-card">
                        <DialogHeader>
                            <DialogTitle className="text-sm">Modifier la tâche</DialogTitle>
                            <DialogDescription className="text-xs">
                                Mettez à jour les informations de la tâche.
                            </DialogDescription>
                        </DialogHeader>
                        <ScrollArea className="max-h-[70vh] pr-6">
                            <div className="grid gap-4 py-4 text-xs">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-title" className="text-right text-[10px]">Intitulé <span className="text-destructive">*</span></Label>
                                    <Input id="edit-title" value={editingTask.title} onChange={(e) => handleEditingTaskChange('title', e.target.value)} className="col-span-3 h-8 text-[10px]" />
                                </div>
                                <div className="grid grid-cols-4 items-start gap-4">
                                    <Label htmlFor="edit-description" className="text-right pt-2 text-[10px]">Description <span className="text-destructive">*</span></Label>
                                    <Textarea id="edit-description" value={editingTask.description} onChange={(e) => handleEditingTaskChange('description', e.target.value)} className="col-span-3 min-h-[28px] text-[10px]" />
                                </div>
                                <div className="grid grid-cols-4 items-start gap-4">
                                    <Label htmlFor="edit-objective" className="text-right pt-2 text-[10px]">Objectif (s ) visé(s ) <span className="text-destructive">*</span></Label>
                                    <Textarea id="edit-objective" value={editingTask.objective} onChange={(e) => handleEditingTaskChange('objective', e.target.value)} className="col-span-3 min-h-[28px] text-[10px]" />
                                </div>
                                <div className="grid grid-cols-4 items-start gap-4">
                                    <Label htmlFor="edit-result" className="text-right pt-2 text-[10px]">Résultats attendu <span className="text-destructive">*</span></Label>
                                    <Textarea id="edit-result" value={editingTask.result} onChange={(e) => handleEditingTaskChange('result', e.target.value)} className="col-span-3 min-h-[28px] text-[10px]" />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-project" className="text-right text-[10px]">Projet</Label>
                                    <Select value={String(editingTask.projectId)} onValueChange={(value) => handleEditingTaskChange('projectId', Number(value))}>
                                        <SelectTrigger className="col-span-3 h-8 text-[10px]">
                                            <SelectValue placeholder="Sélectionner un projet" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {allProjects.map(project => (
                                                <SelectItem key={project.id} value={String(project.id)} className="text-xs">{project.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-priority" className="text-right text-[10px]">Priorité</Label>
                                    <Select value={editingTask.priority} onValueChange={(value: Priority) => handleEditingTaskChange('priority', value)}>
                                        <SelectTrigger className="col-span-3 h-8 text-[10px]">
                                            <SelectValue placeholder="Sélectionner une priorité" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Basse" className="text-xs">Basse</SelectItem>
                                            <SelectItem value="Moyenne" className="text-xs">Moyenne</SelectItem>
                                            <SelectItem value="Haute" className="text-xs">Haute</SelectItem>
                                            <SelectItem value="Urgente" className="text-xs">Urgente</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-status" className="text-right text-[10px]">Statut</Label>
                                    <Select value={editingTask.status} onValueChange={(value: TaskStatus) => handleEditingTaskChange('status', value)}>
                                        <SelectTrigger className="col-span-3 h-8 text-[10px]">
                                            <SelectValue placeholder="Sélectionner un statut" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="À faire" className="text-xs">À faire</SelectItem>
                                            <SelectItem value="En cours" className="text-xs">En cours</SelectItem>
                                            <SelectItem value="Terminé" className="text-xs">Terminé</SelectItem>
                                            <SelectItem value="En stand by" className="text-xs">En stand by</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-startDate" className="text-right text-[10px]">Date de début <span className="text-destructive">*</span></Label>
                                    <Input id="edit-startDate" type="date" value={editingTask.startDate} onChange={(e) => handleEditingTaskChange('startDate', e.target.value)} className="col-span-3 h-8 text-[10px]" />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-deadline" className="text-right text-[10px]">Échéance <span className="text-destructive">*</span></Label>
                                    <Input id="edit-deadline" type="date" value={editingTask.deadline} onChange={(e) => handleEditingTaskChange('deadline', e.target.value)} className="col-span-3 h-8 text-[10px]" />
                                </div>
                            </div>
                        </ScrollArea>
                        <DialogFooter>
                            <Button onClick={handleUpdateTask} size="sm" className="text-xs"><span className="text-white">Sauvegarder</span></Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
