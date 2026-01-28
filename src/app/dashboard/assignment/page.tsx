'use client';

import React, { useState, useMemo } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { getFilteredData, users as allUsers, projects as allProjects } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, AlertCircle, Search } from "lucide-react";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import type { Task, TaskStatus, Priority, User } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format, parseISO } from "date-fns";

const initialNewTaskState: Omit<Task, 'id' | 'hoursSpent' | 'departments'> = {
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

export default function AssignmentPage() {
    const { currentUser } = useAuth();
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

    const handleViewTask = (task: Task) => {
        setSelectedTask(task);
        setIsDetailDialogOpen(true);
    };

    if (!currentUser) {
        return (
            <Card>
                <CardContent className="text-center py-12">
                    <AlertCircle className="mx-auto text-destructive mb-4" size={48} />
                    <h3 className="text-xl font-semibold text-foreground mb-2 font-headline">Accès refusé</h3>
                    <p className="text-muted-foreground">Vous n'avez pas les permissions pour accéder à cette page.</p>
                </CardContent>
            </Card>
        );
    }

    if (currentUser.role === 'COLLABORATEUR') {
        return (
            <Card>
                <CardContent className="text-center py-12">
                    <AlertCircle className="mx-auto text-destructive mb-4" size={48} />
                    <h3 className="text-xl font-semibold text-foreground mb-2 font-headline">Accès refusé</h3>
                    <p className="text-muted-foreground">Vous n'avez pas les permissions pour accéder à cette page.</p>
                </CardContent>
            </Card>
        );
    }
    const { tasks: initialTasks } = getFilteredData(currentUser);

    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
    const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [isNewTaskDialogOpen, setIsNewTaskDialogOpen] = useState(false);
    const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);
    const [newTask, setNewTask] = useState(initialNewTaskState);
    const { toast } = useToast();
    
    const assignableUsers = allUsers.filter(u => u.role === 'COLLABORATEUR' || u.role === 'MANAGER');
    
    const usersByDepartment = useMemo(() => {
        return assignableUsers.reduce((acc, user) => {
            const department = user.department || 'Sans département';
            if (!acc[department]) {
                acc[department] = [];
            }
            acc[department].push(user);
            return acc;
        }, {} as Record<string, User[]>);
    }, [assignableUsers]);
    
    const handleNewTaskChange = (field: keyof typeof newTask, value: any) => {
        setNewTask(prev => ({ ...prev, [field]: value }));
    };
    
    const handleAssignTask = () => {
        if (!newTask.title || !newTask.projectId || !newTask.assignedTo || !newTask.startDate || !newTask.deadline) {
            toast({
                variant: "destructive",
                title: "Champs obligatoires manquants",
                description: "Veuillez remplir le titre, le projet, assigner un collaborateur, la date de début et l'échéance.",
            });
            return;
        }
        
        const newTaskData: Task = {
            id: Date.now() + newTask.assignedTo, 
            title: newTask.title,
            description: newTask.description,
            assignedTo: newTask.assignedTo,
            status: newTask.status,
            priority: newTask.priority,
            startDate: newTask.startDate,
            deadline: newTask.deadline,
            progress: newTask.progress,
            projectId: newTask.projectId,
            hoursSpent: 0,
            objective: newTask.objective,
            result: newTask.result,
        };


        setTasks(prev => [newTaskData, ...prev]);
        
        toast({
            title: "Tâche assignée",
            description: `La tâche "${newTask.title}" a été assignée.`,
        });
        setIsNewTaskDialogOpen(false);
        setNewTask(initialNewTaskState);
    };

    const filteredTasks = tasks.filter(task => {
        const statusMatch = statusFilter === 'all' || task.status === statusFilter;
        const priorityMatch = priorityFilter === 'all' || task.priority === priorityFilter;
        const assignedUser = allUsers.find(u => u.id === task.assignedTo);
        const searchMatch = !searchTerm || assignedUser?.name.toLowerCase().includes(searchTerm.toLowerCase());
        return statusMatch && priorityMatch && searchMatch;
    });

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-headline text-lg text-black dark:text-white">Gestion d’affectation</CardTitle>
                    <Dialog open={isNewTaskDialogOpen} onOpenChange={setIsNewTaskDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="text-xs h-7">
                                <Plus size={14} className="mr-2" /> <span className="text-white">Assigner une tâche</span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md bg-card">
                            <DialogHeader>
                                <DialogTitle className="text-sm">Assigner une nouvelle tâche</DialogTitle>
                                <DialogDescription className="text-xs">
                                    Remplissez les détails pour assigner une nouvelle tâche. Les champs marqués d'un <span className="text-destructive">*</span> sont obligatoires.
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
                                        <Label htmlFor="project" className="text-right text-[11px]">Projet <span className="text-destructive">*</span></Label>
                                        <Select value={String(newTask.projectId)} onValueChange={(value) => handleNewTaskChange('projectId', Number(value))}>
                                            <SelectTrigger className="col-span-3 h-8 text-[11px]">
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
                                        <Label htmlFor="assignedTo" className="text-right text-[11px]">Assignation Collaborateur <span className="text-destructive">*</span></Label>
                                        <Select value={newTask.assignedTo ? String(newTask.assignedTo) : ""} onValueChange={(value) => handleNewTaskChange('assignedTo', Number(value))}>
                                            <SelectTrigger className="col-span-3 h-8 text-[11px]">
                                                <SelectValue placeholder="Sélectionner un collaborateur" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(usersByDepartment).map(([department, users]) => (
                                                    <SelectGroup key={department}>
                                                        <SelectLabel className="pl-2 py-1.5 text-xs font-semibold">{department}</SelectLabel>
                                                        {users.map(user => (
                                                            <SelectItem key={user.id} value={String(user.id)} className="text-xs">{user.name}</SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="priority" className="text-right text-[11px]">Priorité</Label>
                                        <Select value={newTask.priority} onValueChange={(value) => handleNewTaskChange('priority', value)}>
                                            <SelectTrigger className="col-span-3 h-8 text-[11px]">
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
                                        <Label htmlFor="startDate" className="text-right text-[11px]">Date de début <span className="text-destructive">*</span></Label>
                                        <Input id="startDate" type="date" value={newTask.startDate} onChange={(e) => handleNewTaskChange('startDate', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="deadline" className="text-right text-[11px]">Échéance <span className="text-destructive">*</span></Label>
                                        <Input id="deadline" type="date" value={newTask.deadline} onChange={(e) => handleNewTaskChange('deadline', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                                    </div>
                                </div>
                            </ScrollArea>
                            <DialogFooter>
                                <Button onClick={handleAssignTask} size="sm" className="text-xs"><span className="text-white">Assigner la tâche</span></Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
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
                                    <DialogTitle>Rechercher un collaborateur</DialogTitle>
                                </DialogHeader>
                                <div className="relative w-full">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input 
                                        placeholder="Nom du collaborateur..." 
                                        className="pl-8 w-full h-9 text-xs" 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </DialogContent>
                        </Dialog>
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
                                    <TableHead className="w-[40%] text-xs font-bold text-black dark:text-white border-r">Tâche</TableHead>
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
                                    return (
                                        <TableRow key={task.id} className="text-xs hover:bg-blue-100/50 dark:hover:bg-blue-900/20 cursor-pointer" onClick={() => handleViewTask(task)}>
                                            <TableCell className="font-medium text-foreground border-r">{task.title}</TableCell>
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
                </CardContent>
            </Card>
            {selectedTask && (
                <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
                    <DialogContent className="sm:max-w-md bg-card">
                        <DialogHeader>
                            <DialogTitle className="text-sm">Détails de la tâche</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 text-xs">
                             <h3 className="font-semibold text-base text-foreground -mb-2">{selectedTask.title}</h3>
                            
                             <div className="space-y-1">
                                <Label className="text-muted-foreground">Description</Label>
                                <p className="p-2 bg-muted/50 rounded-md text-foreground">{selectedTask.description || "Aucune description"}</p>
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
        </div>
    );
}
    