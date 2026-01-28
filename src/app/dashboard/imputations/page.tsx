'use client';

import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { getFilteredData, users as allUsers, projects as allProjects } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, Calendar, User, ChevronsRight } from "lucide-react";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Task, TaskStatus } from "@/lib/types";

export default function ImputationsPage() {
    const { currentUser } = useAuth();
    if (!currentUser) return null;

    const { tasks: initialTasks, projects } = getFilteredData(currentUser);
    
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isDetailViewOpen, setIsDetailViewOpen] = useState(false);
    const { toast } = useToast();

    const openTaskDetails = (task: Task) => {
        setSelectedTask(task);
        setIsDetailViewOpen(true);
    };

    const handleStatusChange = (newStatus: TaskStatus) => {
        if (selectedTask) {
            const updatedTask = { ...selectedTask, status: newStatus };
            setSelectedTask(updatedTask);
            setTasks(tasks.map(t => t.id === selectedTask.id ? updatedTask : t));
            toast({
                title: "Statut de la tâche mis à jour",
                description: `La tâche "${selectedTask.title}" est maintenant "${newStatus}".`,
            });
        }
    };
    
    const getAssigner = (task: Task) => {
        const project = allProjects.find(p => p.id === task.projectId);
        if(!project) return null;
        const manager = allUsers.find(u => u.id === project.managerId);
        return manager;
    };

    if (tasks.length === 0) {
        return (
             <Card>
                <CardContent className="text-center py-12">
                    <h3 className="text-xl font-semibold text-foreground mb-2 font-headline">Mes Imputations</h3>
                    <p className="text-muted-foreground">Aucune tâche ne vous a encore été assignée.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-lg">Mes Imputations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {tasks.map(task => {
                         const assigner = getAssigner(task);
                         const project = allProjects.find(p => p.id === task.projectId);
                        return (
                            <Card key={task.id} className="hover:bg-accent/50 transition-colors">
                                <CardHeader className="p-4">
                                     <div className="flex items-start justify-between">
                                        <p className="font-semibold text-foreground text-sm">{task.title}</p>
                                        <StatusBadge status={task.status} />
                                     </div>
                                      <p className="text-xs text-muted-foreground pt-1">
                                        Projet: {project?.name || 'N/A'}
                                    </p>
                                </CardHeader>
                                <CardFooter className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                        <PriorityBadge priority={task.priority} />
                                        <div className="flex items-center gap-1">
                                            <Calendar size={14} />
                                            <span>{task.deadline}</span>
                                        </div>
                                         {assigner && (
                                            <div className="flex items-center gap-1">
                                                <User size={14} />
                                                <span>{assigner.name}</span>
                                            </div>
                                        )}
                                    </div>
                                    <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => openTaskDetails(task)}>
                                        Voir les détails <Eye size={14} className="ml-2" />
                                    </Button>
                                </CardFooter>
                            </Card>
                        )
                    })}
                </CardContent>
            </Card>

            <Dialog open={isDetailViewOpen} onOpenChange={setIsDetailViewOpen}>
                <DialogContent className="sm:max-w-md bg-card">
                    <DialogHeader>
                        <DialogTitle className="text-sm">Détails de la tâche</DialogTitle>
                        <DialogDescription className="text-xs">
                           Consultez les informations détaillées de votre tâche et mettez à jour son statut.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedTask && (
                         <div className="grid gap-4 py-4 text-xs">
                            <h3 className="font-semibold text-base text-foreground -mb-2">{selectedTask.title}</h3>
                            
                             <div className="space-y-1">
                                <Label className="text-muted-foreground">Description</Label>
                                <p className="p-2 bg-muted/50 rounded-md text-foreground">{selectedTask.description || "Aucune description"}</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Objectif</Label>
                                    <p className="p-2 bg-muted/50 rounded-md text-foreground">{selectedTask.objective || "Non défini"}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Résultat attendu</Label>
                                    <p className="p-2 bg-muted/50 rounded-md text-foreground">{selectedTask.result || "Non défini"}</p>
                                </div>
                            </div>
                            
                            <div className="border-t border-border my-2"></div>
                            
                            <div className="grid grid-cols-2 gap-4 items-center">
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Date de début</Label>
                                    <p className="font-medium text-foreground">{selectedTask.startDate}</p>
                                </div>
                                 <div className="space-y-1">
                                    <Label className="text-muted-foreground">Date de fin</Label>
                                    <p className="font-medium text-foreground">{selectedTask.deadline}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-muted-foreground">Priorité</Label>
                                    <div><PriorityBadge priority={selectedTask.priority} /></div>
                                </div>
                                {getAssigner(selectedTask) && (
                                     <div className="space-y-1">
                                        <Label className="text-muted-foreground">Assigné par</Label>
                                        <p className="font-medium text-foreground">{getAssigner(selectedTask)?.name}</p>
                                    </div>
                                )}
                            </div>

                             <div className="space-y-2">
                                <Label htmlFor="status" className="text-muted-foreground">Mettre à jour le statut</Label>
                                <Select value={selectedTask.status} onValueChange={handleStatusChange}>
                                    <SelectTrigger className="h-8 text-xs">
                                        <SelectValue placeholder="Changer le statut" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="À faire" className="text-xs">À faire</SelectItem>
                                        <SelectItem value="En cours" className="text-xs">En cours</SelectItem>
                                        <SelectItem value="Terminé" className="text-xs">Terminé</SelectItem>
                                        <SelectItem value="En stand by" className="text-xs">En stand by</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
