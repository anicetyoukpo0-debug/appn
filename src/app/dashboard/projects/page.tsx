'use client';

import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { getFilteredData, users as allUsers } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Plus, Eye, Edit, Trash2, ChevronDown, Search } from "lucide-react";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Project, User } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format, parseISO } from "date-fns";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";


const initialNewProjectState: Omit<Project, 'id' > = {
    name: "",
    description: "",
    status: "À faire",
    progress: 0,
    startDate: new Date().toISOString().split('T')[0],
    deadline: "",
    priority: "Moyenne",
    managerId: 0,
    members: [],
};

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch (error) {
        return dateString;
    }
};


export default function ProjectsPage() {
    const { currentUser } = useAuth();
    if (!currentUser) return null;

    const { projects: initialProjects } = getFilteredData(currentUser);
    const [projects, setProjects] = useState<Project[]>(initialProjects);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
    const [newProject, setNewProject] = useState(initialNewProjectState);
    const [isEditing, setIsEditing] = useState(false);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [isNewProjectDialogOpen, setIsNewProjectDialogOpen] = useState(false);
    const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);
    const [newlyAddedProjectId, setNewlyAddedProjectId] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const { toast } = useToast();

    const [openEditMemberSelector, setOpenEditMemberSelector] = useState(false);
    const assignableUsers = allUsers;
    const projectManagers = allUsers;

    const handleViewProject = (project: Project) => {
        setSelectedProject({ ...project });
        setIsEditing(false);
        setIsViewDialogOpen(true);
    };

    const handleEditProject = (project: Project) => {
        setSelectedProject({ ...project, members: [...project.members] });
        setIsEditing(true);
        setIsViewDialogOpen(true);
    };

    const handleDeleteProject = (project: Project) => {
        setProjectToDelete(project);
    };
    
    const confirmDeleteProject = () => {
        if (projectToDelete) {
            setProjects(projects.filter(p => p.id !== projectToDelete.id));
            toast({
                title: "Projet supprimé",
                description: `Le projet "${projectToDelete.name}" a été supprimé avec succès.`,
            });
            setProjectToDelete(null);
        }
    };
    
    const handleOpenNewProjectDialog = () => {
        setNewProject({...initialNewProjectState, managerId: currentUser.id, members: []});
        setIsNewProjectDialogOpen(true);
    };

    const handleProjectChange = (field: keyof Project, value: any) => {
        if (selectedProject) {
            setSelectedProject({ ...selectedProject, [field]: value });
        }
    };
    
    const handleNewProjectChange = (field: keyof typeof newProject, value: any) => {
        setNewProject(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveChanges = () => {
        if (selectedProject) {
            const updatedProject = { ...selectedProject, members: [...selectedProject.members, selectedProject.managerId].filter((v, i, a) => a.indexOf(v) === i) };

            setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
            toast({
                title: "Projet mis à jour",
                description: `Le projet "${updatedProject.name}" a été mis à jour avec succès.`,
            });
            setIsViewDialogOpen(false);
            setSelectedProject(null);
            setIsEditing(false);
        }
    };
    
    const handleCreateProject = () => {
        if (!newProject.name || !newProject.deadline || !newProject.managerId) {
             toast({
                variant: "destructive",
                title: "Erreur",
                description: "Le nom, le chef de projet et la date d'échéance sont obligatoires.",
            });
            return;
        }
        
        const newProjectData: Project = {
            id: Date.now(),
            ...newProject,
            members: [newProject.managerId],
        };

        setProjects(prev => [newProjectData, ...prev]);
        toast({
            title: "Projet créé",
            description: `Le projet "${newProject.name}" a été créé avec succès.`,
        });
        
        setIsNewProjectDialogOpen(false);
        setNewlyAddedProjectId(newProjectData.id);
        setTimeout(() => {
            setNewlyAddedProjectId(null);
        }, 3000); // Animation duration
    };

    const toggleEditMember = (userId: number) => {
       if (selectedProject) {
            const selected = selectedProject.members;
            const index = selected.indexOf(userId);
            if (index > -1) {
                handleProjectChange('members', selected.filter(id => id !== userId));
            } else {
                handleProjectChange('members', [...selected, userId]);
            }
       }
    };

     const getSelectedMembersText = (memberIds: number[]) => {
        if (memberIds.length === 0) return "Sélectionner les membres";
        if (memberIds.length === 1) {
            const user = assignableUsers.find(u => u.id === memberIds[0]);
            return user?.name || "1 membre sélectionné";
        }
        return `${memberIds.length} membres sélectionnés`;
    };
    
    const filteredProjects = projects.filter(project => {
        if (!searchTerm) return true;
        const searchTermLower = searchTerm.toLowerCase();
    
        const nameMatch = project.name.toLowerCase().includes(searchTermLower);
        const idMatch = String(project.id).includes(searchTermLower);
        
        const memberMatch = project.members.some(memberId => {
            const member = allUsers.find(u => u.id === memberId);
            return member && member.name.toLowerCase().includes(searchTermLower);
        });
    
        return nameMatch || idMatch || memberMatch;
    });


    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-headline text-lg text-black dark:text-white">Projets</CardTitle>
                    <Dialog open={isNewProjectDialogOpen} onOpenChange={setIsNewProjectDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="text-xs h-7" onClick={handleOpenNewProjectDialog}>
                                <Plus size={14} className="mr-2 text-white" /> <span className="text-white">Nouveau projet</span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md bg-card">
                            <DialogHeader>
                                <DialogTitle className="text-sm">Créer un nouveau projet</DialogTitle>
                                <DialogDescription className="text-xs">
                                    Remplissez les informations ci-dessous. Les champs marqués d'un <span className="text-destructive">*</span> sont obligatoires.
                                </DialogDescription>
                            </DialogHeader>
                            <ScrollArea className="max-h-[70vh] pr-6">
                            <div className="grid gap-2 py-4 text-xs">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="new-name" className="text-right text-xs">Nom <span className="text-destructive">*</span></Label>
                                    <Input id="new-name" value={newProject.name} onChange={(e) => handleNewProjectChange('name', e.target.value)} className="col-span-3 h-8 text-xs" />
                                </div>
                                <div className="grid grid-cols-4 items-start gap-4">
                                    <Label htmlFor="new-description" className="text-right text-xs pt-2">À réaliser</Label>
                                    <Textarea id="new-description" value={newProject.description} onChange={(e) => handleNewProjectChange('description', e.target.value)} className="col-span-3 h-8 text-xs" />
                                </div>
                                 <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="new-manager" className="text-right text-xs">Chef de projet <span className="text-destructive">*</span></Label>
                                    <Select value={String(newProject.managerId)} onValueChange={(value) => handleNewProjectChange('managerId', Number(value))}>
                                        <SelectTrigger className="col-span-3 h-8 text-xs">
                                            <SelectValue placeholder="Sélectionner un chef de projet" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {projectManagers.map(user => (
                                                <SelectItem key={user.id} value={String(user.id)} className="text-xs">{user.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="new-status" className="text-right text-xs">Statut</Label>
                                    <Select value={newProject.status} onValueChange={(value) => handleNewProjectChange('status', value)}>
                                        <SelectTrigger className="col-span-3 h-8 text-xs">
                                            <SelectValue placeholder="Selectionner un statut" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="À faire" className="text-xs">À faire</SelectItem>
                                            <SelectItem value="En cours" className="text-xs">En cours</SelectItem>
                                            <SelectItem value="Terminé" className="text-xs">Terminé</SelectItem>
                                            <SelectItem value="En retard" className="text-xs">En retard</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="new-priority" className="text-right text-xs">Priorité</Label>
                                        <Select value={newProject.priority} onValueChange={(value) => handleNewProjectChange('priority', value)}>
                                        <SelectTrigger className="col-span-3 h-8 text-xs">
                                            <SelectValue placeholder="Selectionner une priorité" />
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
                                    <Label htmlFor="new-startDate" className="text-right text-xs">date de creation</Label>
                                    <Input id="new-startDate" type="date" value={newProject.startDate} onChange={(e) => handleNewProjectChange('startDate', e.target.value)} className="col-span-3 h-8 text-xs" />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="new-deadline" className="text-right text-xs">Échéance <span className="text-destructive">*</span></Label>
                                    <Input id="new-deadline" type="date" value={newProject.deadline} onChange={(e) => handleNewProjectChange('deadline', e.target.value)} className="col-span-3 h-8 text-xs" />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="new-progress" className="text-right text-xs">Progression</Label>
                                    <Input id="new-progress" type="number" value={newProject.progress} onChange={(e) => handleNewProjectChange('progress', parseInt(e.target.value, 10))} className="col-span-3 h-8 text-xs" />
                                </div>
                            </div>
                            </ScrollArea>
                            <DialogFooter>
                                <Button onClick={handleCreateProject} size="sm" className="text-xs"><span className="text-white text-xs">Créer le projet</span></Button>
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
                                    <DialogTitle>Rechercher un projet</DialogTitle>
                                </DialogHeader>
                                <div className="relative w-full">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input 
                                        placeholder="Nom, membre, ID..." 
                                        className="pl-8 w-full h-9 text-xs" 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-primary/10 hover:bg-primary/20">
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Projet</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Statut</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Priorité</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Échéance</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white border-r">Progression</TableHead>
                                    <TableHead className="text-xs font-bold text-black dark:text-white">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredProjects.map(project => (
                                    <TableRow 
                                        key={project.id} 
                                        onClick={() => handleViewProject(project)}
                                        className={cn("text-xs cursor-pointer hover:bg-blue-100/50 dark:hover:bg-blue-900/20", {
                                            "animate-flash": project.id === newlyAddedProjectId,
                                        })}
                                    >
                                        <TableCell className="font-medium text-foreground border-r">{project.name}</TableCell>
                                        <TableCell className="border-r"><StatusBadge status={project.status} /></TableCell>
                                        <TableCell className="border-r"><PriorityBadge priority={project.priority} /></TableCell>
                                        <TableCell className="border-r">{formatDate(project.deadline)}</TableCell>
                                        <TableCell className="border-r">
                                            <div className="flex items-center gap-2">
                                                <Progress value={project.progress} className="h-1.5 w-20" />
                                                <span>{project.progress}%</span>
                                            </div>
                                        </TableCell>
                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center space-x-1">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleViewProject(project)}>
                                                    <Eye size={16} />
                                                </Button>
                                                {currentUser.role !== 'COLLABORATEUR' && (
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEditProject(project)}>
                                                        <Edit size={16} />
                                                    </Button>
                                                )}
                                                {(currentUser.role === 'ADMIN' || currentUser.name === 'top manager') && (
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={(e) => { e.stopPropagation(); handleDeleteProject(project); }}>
                                                                <Trash2 size={16} />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle className="text-sm">Êtes-vous sûr de vouloir supprimer ce projet ?</AlertDialogTitle>
                                                                <AlertDialogDescription className="text-xs">
                                                                    Cette action est irréversible. Le projet "{project.name}" sera définitivement supprimé.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel onClick={() => setProjectToDelete(null)} size="sm" className="text-xs h-8">Annuler</AlertDialogCancel>
                                                                <AlertDialogAction onClick={confirmDeleteProject} variant="destructive" size="sm" className="text-xs h-8 text-white">Supprimer</AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                {selectedProject && (
                    <DialogContent className="sm:max-w-lg bg-card">
                        <DialogHeader>
                            <DialogTitle className="text-sm">{isEditing ? 'Modifier le projet' : selectedProject.name}</DialogTitle>
                            <DialogDescription className="text-xs">
                                {isEditing ? 'Modifiez les informations du projet ci-dessous.' : "Détails complets du projet."}
                            </DialogDescription>
                        </DialogHeader>
                        <ScrollArea className="max-h-[70vh] pr-6">
                        <div className="grid gap-4 py-4 text-xs">
                            {isEditing ? (
                                <>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="name" className="text-right text-xs">Nom</Label>
                                        <Input id="name" value={selectedProject.name} onChange={(e) => handleProjectChange('name', e.target.value)} className="col-span-3 h-8 text-xs" />
                                    </div>
                                     <div className="grid grid-cols-4 items-start gap-4">
                                        <Label htmlFor="edit-description" className="text-right text-xs pt-2">À réaliser</Label>
                                        <Textarea id="edit-description" value={selectedProject.description} onChange={(e) => handleProjectChange('description', e.target.value)} className="col-span-3 text-xs" />
                                    </div>
                                     <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="edit-manager" className="text-right text-xs">Chef de projet</Label>
                                        <Select value={String(selectedProject.managerId)} onValueChange={(value) => handleProjectChange('managerId', Number(value))}>
                                            <SelectTrigger className="col-span-3 h-8 text-xs">
                                                <SelectValue placeholder="Sélectionner un chef de projet" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {projectManagers.map(user => (
                                                    <SelectItem key={user.id} value={String(user.id)} className="text-xs">{user.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="members" className="text-right text-xs">Membres</Label>
                                        <Popover open={openEditMemberSelector} onOpenChange={setOpenEditMemberSelector}>
                                            <PopoverTrigger asChild>
                                                <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={openEditMemberSelector}
                                                className="col-span-3 h-8 justify-between text-xs font-normal"
                                                >
                                                <span className="truncate">{getSelectedMembersText(selectedProject.members)}</span>
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-[300px] p-0">
                                                <Command>
                                                    <CommandInput placeholder="Rechercher un membre..." className="h-9 text-xs" />
                                                    <CommandEmpty>Aucun membre trouvé.</CommandEmpty>
                                                    <CommandGroup>
                                                        {assignableUsers.map(user => (
                                                            <CommandItem
                                                                key={user.id}
                                                                value={user.name}
                                                                onSelect={() => {
                                                                    toggleEditMember(user.id);
                                                                }}
                                                                className="text-xs"
                                                            >
                                                                <Checkbox
                                                                    checked={selectedProject.members.includes(user.id)}
                                                                    className="mr-2"
                                                                />
                                                                {user.name}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </Command>
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="status" className="text-right text-xs">Statut</Label>
                                        <Select value={selectedProject.status} onValueChange={(value) => handleProjectChange('status', value)}>
                                            <SelectTrigger className="col-span-3 h-8 text-xs">
                                                <SelectValue placeholder="Selectionner un statut" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="À faire" className="text-xs">À faire</SelectItem>
                                                <SelectItem value="En cours" className="text-xs">En cours</SelectItem>
                                                <SelectItem value="Terminé" className="text-xs">Terminé</SelectItem>
                                                <SelectItem value="En retard" className="text-xs">En retard</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="priority" className="text-right text-xs">Priorité</Label>
                                         <Select value={selectedProject.priority} onValueChange={(value) => handleProjectChange('priority', value)}>
                                            <SelectTrigger className="col-span-3 h-8 text-xs">
                                                <SelectValue placeholder="Selectionner une priorité" />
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
                                        <Label htmlFor="startDate" className="text-right text-xs">date de creation</Label>
                                        <Input id="startDate" type="date" value={selectedProject.startDate} onChange={(e) => handleProjectChange('startDate', e.target.value)} className="col-span-3 h-8 text-xs" />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="deadline" className="text-right text-xs">Échéance</Label>
                                        <Input id="deadline" type="date" value={selectedProject.deadline} onChange={(e) => handleProjectChange('deadline', e.target.value)} className="col-span-3 h-8 text-xs" />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="progress" className="text-right text-xs">Progression</Label>
                                        <Input id="progress" type="number" value={selectedProject.progress} onChange={(e) => handleProjectChange('progress', parseInt(e.target.value, 10))} className="col-span-3 h-8 text-xs" />
                                    </div>
                                </>
                            ) : (
                                <>
                                     <div className="space-y-1">
                                        <span className="text-muted-foreground">À réaliser</span>
                                        <p className="p-2 bg-muted/50 rounded-md text-foreground">{selectedProject.description || "Aucune description"}</p>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-muted-foreground">Statut</span>
                                        <StatusBadge status={selectedProject.status} />
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-muted-foreground">Priorité</span>
                                        <PriorityBadge priority={selectedProject.priority} />
                                    </div>
                                     <div className="flex items-center justify-between text-xs">
                                        <span className="text-muted-foreground">date de creation</span>
                                        <span>{formatDate(selectedProject.startDate)}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-muted-foreground">Échéance</span>
                                        <span>{formatDate(selectedProject.deadline)}</span>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Progression</span>
                                            <span className="font-medium text-foreground">{selectedProject.progress}%</span>
                                        </div>
                                        <Progress value={selectedProject.progress} className="h-1.5" />
                                    </div>
                                </>
                            )}
                            
                            <div className="border-t pt-4 mt-2">
                                <h4 className="text-xs text-muted-foreground mb-2">Équipe projet</h4>
                                <div className="space-y-3">
                                {(() => {
                                    const manager = allUsers.find(u => u.id === selectedProject.managerId);
                                    const members = allUsers.filter(u => selectedProject.members.includes(u.id) && u.id !== selectedProject.managerId);
                                    
                                    return (
                                        <>
                                            {manager && (
                                                <div className="flex items-center gap-3 p-2 bg-primary/10 rounded-md">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarFallback className="bg-primary/20 text-primary font-bold text-xs">{manager.avatar}</AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-semibold text-primary">{manager.name}</p>
                                                        <p className="text-xs text-primary/80">Chef de projet</p>
                                                    </div>
                                                </div>
                                            )}
                                            {members.map(member => (
                                                <div key={member.id} className="flex items-center gap-3 p-2 bg-muted rounded-md">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarFallback className="text-xs">{member.avatar}</AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-semibold text-foreground">{member.name}</p>
                                                        <p className="text-xs text-muted-foreground">{member.fonction || 'Membre'}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </>
                                    );
                                })()}
                                </div>
                            </div>
                        </div>
                        </ScrollArea>
                        {isEditing && (
                            <DialogFooter>
                                <Button onClick={handleSaveChanges} size="sm" className="text-xs"><span className="text-white">Sauvegarder</span></Button>
                            </DialogFooter>
                        )}
                    </DialogContent>
                )}
            </Dialog>

             {projectToDelete && (
                <AlertDialog open={!!projectToDelete} onOpenChange={(open) => !open && setProjectToDelete(null)}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-sm">Êtes-vous sûr de vouloir supprimer ce projet ?</AlertDialogTitle>
                            <AlertDialogDescription className="text-xs">
                                Cette action est irréversible. Le projet "{projectToDelete.name}" sera définitivement supprimé.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setProjectToDelete(null)} size="sm" className="text-xs h-8">Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={confirmDeleteProject} variant="destructive" size="sm" className="text-xs h-8 text-white">Supprimer</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </div>
    );
}

    







    

    

    









    