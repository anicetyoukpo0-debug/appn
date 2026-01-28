'use client';

import React, { useState, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Folder, Plus, MoreVertical, Edit, Trash2, ArrowLeft, List, Grid, RotateCcw, ArrowUp, ArrowDown, ArrowUpDown, Search, Upload, File as FileIcon, Download, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { format } from 'date-fns';
import { useAuth } from '@/components/auth/auth-provider';
import type { UserRole } from '@/lib/types';


type Dossier = {
    kind: 'folder';
    id: number;
    name: string;
    parentId: number | null;
    createdAt: Date;
    deletedAt?: Date;
};

type Fichier = {
    kind: 'file';
    id: number;
    name: string;
    parentId: number | null;
    createdAt: Date;
    deletedAt?: Date;
    type: string;
    size: number;
};

type Item = Dossier | Fichier;


type SortKey = 'name' | 'createdAt' | 'size' | 'type';
type SortDirection = 'asc' | 'desc';

const formatDate = (date: Date | undefined) => {
    if (!date) return '';
    try {
        return format(date, 'dd/MM/yyyy');
    } catch {
        return String(date);
    }
}

export default function DrivePage() {
    const { currentUser } = useAuth();
    const nextId = useRef(100);
    const [dossiers, setDossiers] = useState<Dossier[]>([
        { kind: 'folder', id: 1, name: 'Direction Générale', parentId: null, createdAt: new Date('2024-01-01') },
        { kind: 'folder', id: 2, name: 'Dossier ressource humaine', parentId: null, createdAt: new Date('2024-02-15') },
        { kind: 'folder', id: 3, name: 'Dossier Informatique', parentId: null, createdAt: new Date('2024-03-20') },
        { kind: 'folder', id: 4, name: 'Marketing et communication', parentId: null, createdAt: new Date('2024-04-10') },
        { kind: 'folder', id: 5, name: 'Dossier finance et comptabilité', parentId: null, createdAt: new Date('2024-05-05') },
        { kind: 'folder', id: 6, name: 'Dossier logistique', parentId: null, createdAt: new Date('2024-06-01') },
    ]);
    const [fichiers, setFichiers] = useState<Fichier[]>([]);
    const [currentPath, setCurrentPath] = useState<Dossier[]>([]);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const [isNewFolderDialogOpen, setIsNewFolderDialogOpen] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    
    const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false);
    const [itemToRename, setItemToRename] = useState<Item | null>(null);
    const [newItemName, setNewItemName] = useState('');

    const [itemToDelete, setItemToDelete] = useState<Item | null>(null);
    const [itemToPermanentlyDelete, setItemToPermanentlyDelete] = useState<Item | null>(null);
    
    const [viewingTrash, setViewingTrash] = useState(false);
    
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'name', direction: 'asc' });


    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const currentFolderId = useMemo(() => {
        if (viewingTrash) return null;
        return currentPath.length > 0 ? currentPath[currentPath.length - 1].id : null;
    }, [currentPath, viewingTrash]);

    const canAccessDrive = useMemo(() => {
        if (!currentUser) return false;
        const allowedRoles: UserRole[] = [
            'ADMIN',
            'MANAGER',
            'Manager RH',
            'Manager Marketing et Communication',
            'Manager Finance et Comptabilité',
            'Manager Logistique',
            'Manager Système Informatique',
            'Manager Technique',
        ];
        return allowedRoles.includes(currentUser.role);
    }, [currentUser]);

    const sortedItems = useMemo(() => {
        let items: Item[] = [];
        if (viewingTrash) {
            items = [
                ...dossiers.filter(d => d.deletedAt),
                ...fichiers.filter(f => f.deletedAt),
            ];
        } else {
            const currentFichiers = fichiers.filter(f => f.parentId === currentFolderId && !f.deletedAt);
            let visibleDossiers: Dossier[];

            if (currentFolderId === null) {
                // ROOT FOLDER LOGIC
                const rootDossiers = dossiers.filter(d => d.parentId === null && !d.deletedAt);

                if (!currentUser) {
                    visibleDossiers = [];
                } else if (currentUser.role === 'ADMIN' || currentUser.role === 'MANAGER') {
                    visibleDossiers = rootDossiers;
                } else if (currentUser.role === 'Manager RH') {
                    visibleDossiers = rootDossiers.filter(d => d.name === 'Dossier ressource humaine');
                } else if (currentUser.role === 'Manager Marketing et Communication') {
                    visibleDossiers = rootDossiers.filter(d => d.name === 'Marketing et communication');
                } else if (currentUser.role === 'Manager Finance et Comptabilité') {
                    visibleDossiers = rootDossiers.filter(d => d.name === 'Dossier finance et comptabilité');
                } else if (currentUser.role === 'Manager Logistique') {
                    visibleDossiers = rootDossiers.filter(d => d.name === 'Dossier logistique');
                } else if (currentUser.role === 'Manager Système Informatique') {
                    visibleDossiers = rootDossiers.filter(d => d.name === 'Dossier Informatique');
                } else if (currentUser.role === 'Manager Technique') {
                    visibleDossiers = rootDossiers.filter(d => d.name === 'Direction Technique');
                } else {
                    visibleDossiers = [];
                }

                items = [...visibleDossiers, ...currentFichiers];
            } else {
                // INSIDE A FOLDER
                visibleDossiers = dossiers.filter(d => d.parentId === currentFolderId && !d.deletedAt);
                items = [...visibleDossiers, ...currentFichiers];
            }
        }

        if (searchTerm) {
            items = items.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }

        items.sort((a, b) => {
            const { key, direction } = sortConfig;
            
            const aIsFolder = a.kind === 'folder';
            const bIsFolder = b.kind === 'folder';
            if (aIsFolder && !bIsFolder) return -1;
            if (!aIsFolder && bIsFolder) return 1;

            let aValue: any;
            let bValue: any;

            if (key === 'size') {
                aValue = a.kind === 'file' ? a.size : -1;
                bValue = b.kind === 'file' ? b.size : -1;
            } else if (key === 'type') {
                aValue = a.kind === 'file' ? a.type : 'dossier';
                bValue = b.kind === 'file' ? b.type : 'dossier';
            } else {
                aValue = a[key as keyof typeof a];
                bValue = b[key as keyof typeof b];
            }

            if (aValue < bValue) {
                return direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return direction === 'asc' ? 1 : -1;
            }
            return 0;
        });

        return items;
    }, [dossiers, fichiers, currentFolderId, viewingTrash, searchTerm, sortConfig, currentUser]);

    if (!canAccessDrive) {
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

    const handleNavigate = (dossier: Dossier) => {
        if(viewingTrash) return;
        setCurrentPath(prev => [...prev, dossier]);
    };

    const handleBreadcrumbClick = (index: number) => {
        if(viewingTrash) return;
        setCurrentPath(prev => prev.slice(0, index + 1));
    };

    const handleCreateFolder = () => {
        if (newFolderName.trim()) {
            const newFolder: Dossier = {
                kind: 'folder',
                id: nextId.current++,
                name: newFolderName,
                parentId: currentFolderId,
                createdAt: new Date(),
            };
            setDossiers(prev => [...prev, newFolder]);
            toast({
                title: 'Dossier créé',
                description: `Le dossier "${newFolderName}" a été créé.`,
            });
            setNewFolderName('');
            setIsNewFolderDialogOpen(false);
        }
    };
    
    const openRenameDialog = (item: Item) => {
        setItemToRename(item);
        setNewItemName(item.name);
        setIsRenameDialogOpen(true);
    };

    const handleRenameItem = () => {
        if (!itemToRename || !newItemName.trim()) {
            toast({
                variant: 'destructive',
                title: 'Nom invalide',
                description: 'Veuillez entrer un nom valide.',
            });
            return;
        }

        if (itemToRename.kind === 'file') {
            setFichiers(fichiers.map(f => f.id === itemToRename.id ? { ...f, name: newItemName } : f));
        } else {
            setDossiers(dossiers.map(d => d.id === itemToRename.id ? { ...d, name: newItemName } : d));
        }


        toast({
            title: 'Élément renommé',
            description: `"${itemToRename.name}" a été renommé en "${newItemName}".`,
        });

        setIsRenameDialogOpen(false);
        setItemToRename(null);
        setNewItemName('');
    };

    const confirmDeleteItem = () => {
        if (!itemToDelete) return;

        if (itemToDelete.kind === 'file') {
            setFichiers(fichiers.map(f => f.id === itemToDelete.id ? { ...f, deletedAt: new Date() } : f));
        } else {
            const foldersToSoftDelete = new Set<number>([itemToDelete.id]);
            const filesToSoftDelete = new Set<number>();
            const queue = [itemToDelete.id];

            while (queue.length > 0) {
                const parentId = queue.shift()!;
                dossiers.filter(d => d.parentId === parentId).forEach(child => {
                    foldersToSoftDelete.add(child.id);
                    queue.push(child.id);
                });
                fichiers.filter(f => f.parentId === parentId).forEach(childFile => {
                    filesToSoftDelete.add(childFile.id);
                });
            }

            setDossiers(dossiers.map(d => foldersToSoftDelete.has(d.id) ? { ...d, deletedAt: new Date() } : d));
            setFichiers(fichiers.map(f => filesToSoftDelete.has(f.id) ? { ...f, deletedAt: new Date() } : f));
            
            // If the deleted folder is part of the current path, navigate up.
            const indexInPath = currentPath.findIndex(p => p.id === itemToDelete.id);
            if (indexInPath !== -1) {
                setCurrentPath(path => path.slice(0, indexInPath));
            }
        }

        toast({
            title: 'Élément déplacé dans la corbeille',
            description: `"${itemToDelete.name}" a été déplacé dans la corbeille.`,
        });

        setItemToDelete(null);
    }
    
    const handleRestoreItem = (item: Item) => {
        if (item.kind === 'file') {
            setFichiers(fichiers.map(f => f.id === item.id ? { ...f, deletedAt: undefined } : f));
        } else {
            const foldersToRestore = new Set<number>([item.id]);

            let currentParentId = item.parentId;
            while (currentParentId !== null) {
                const parent = dossiers.find(d => d.id === currentParentId);
                if (parent && parent.deletedAt) {
                    foldersToRestore.add(parent.id);
                    currentParentId = parent.parentId;
                } else {
                    break;
                }
            }
            
            setDossiers(dossiers.map(d => foldersToRestore.has(d.id) ? { ...d, deletedAt: undefined } : d));
        }
        
        toast({
            title: 'Élément restauré',
            description: `"${item.name}" a été restauré.`,
        });
    };
    
    const handlePermanentlyDeleteItem = () => {
        if (!itemToPermanentlyDelete) return;
        
        if (itemToPermanentlyDelete.kind === 'file') {
            setFichiers(fichiers.filter(f => f.id !== itemToPermanentlyDelete.id));
        } else {
            const foldersToDelete = new Set<number>([itemToPermanentlyDelete.id]);
            const filesToDeleteInFolders = new Set<number>();
            const queue: number[] = [itemToPermanentlyDelete.id];

            while(queue.length > 0) {
                const parentId = queue.shift()!;
                dossiers.filter(d => d.parentId === parentId).forEach(child => {
                    foldersToDelete.add(child.id);
                    queue.push(child.id);
                });
                fichiers.filter(f => f.parentId === parentId).forEach(childFile => {
                    filesToDeleteInFolders.add(childFile.id);
                });
            }
            
            setDossiers(dossiers.filter(d => !foldersToDelete.has(d.id)));
            setFichiers(fichiers.filter(f => !filesToDeleteInFolders.has(f.id)));
        }

        toast({
            variant: "destructive",
            title: 'Élément supprimé définitivement',
            description: `"${itemToPermanentlyDelete.name}" a été supprimé pour toujours.`,
        });
        setItemToPermanentlyDelete(null);
    };

    const handleGoBack = () => {
        if (viewingTrash) {
            setViewingTrash(false);
        } else if (currentPath.length > 0) {
            setCurrentPath(prev => prev.slice(0, -1));
        }
    }
    
    const handleSort = (key: SortKey) => {
        setSortConfig(prev => {
            if (prev.key === key) {
                return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
            }
            return { key, direction: 'asc' };
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            e.target.value = '';
            return;
        }

        const newFile: Fichier = {
            kind: 'file',
            id: nextId.current++,
            name: file.name,
            parentId: currentFolderId,
            createdAt: new Date(),
            type: file.type.split('/')[1] || 'inconnu',
            size: file.size,
        };

        setFichiers(prev => [...prev, newFile]);

        toast({
            title: 'Fichier chargé (Démo)',
            description: `Le fichier "${file.name}" a été ajouté à la vue. Il n'est pas sauvegardé de manière persistante.`,
        });
        
        e.target.value = '';
    };

     const handleDownloadFile = (file: Fichier) => {
        toast({
            title: 'Téléchargement simulé',
            description: `Le téléchargement de "${file.name}" commencerait.`,
        });
    };
    
    const canGoBack = currentPath.length > 0 || viewingTrash;


    return (
        <div className="space-y-6">
             <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
            />
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                           {canGoBack ? (
                                <>
                                 <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={handleGoBack}>
                                    <ArrowLeft size={14} className="mr-2" /> Retour
                                </Button>
                                <CardTitle className="font-headline text-lg">
                                    {viewingTrash ? 'Corbeille' : currentPath[currentPath.length - 1]?.name}
                                </CardTitle>
                                </>

                            ) : (
                                <CardTitle className="font-headline text-lg">Drive</CardTitle>
                            )}
                             {!viewingTrash && (
                                <Breadcrumb className="mt-2 text-sm text-muted-foreground">
                                    <BreadcrumbList>
                                        <BreadcrumbItem>
                                            <BreadcrumbLink onClick={() => setCurrentPath([])} className="cursor-pointer">Racine</BreadcrumbLink>
                                        </BreadcrumbItem>
                                        {currentPath.map((folder, index) => (
                                            <React.Fragment key={folder.id}>
                                                <BreadcrumbSeparator />
                                                <BreadcrumbItem>
                                                    <BreadcrumbLink 
                                                        onClick={() => handleBreadcrumbClick(index)}
                                                        className={cn("cursor-pointer", index === currentPath.length - 1 && "font-semibold text-foreground")}
                                                    >
                                                        {folder.name}
                                                    </BreadcrumbLink>
                                                </BreadcrumbItem>
                                            </React.Fragment>
                                        ))}
                                    </BreadcrumbList>
                                </Breadcrumb>
                             )}
                        </div>
                        <div className="flex items-center gap-2">
                             <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('list')}>
                                <List className="h-4 w-4" />
                            </Button>
                            <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('grid')}>
                                <Grid className="h-4 w-4" />
                            </Button>
                             <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant='ghost' size="icon" className="h-8 w-8" onClick={() => setViewingTrash(true)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Corbeille</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                             <Button size="sm" className="text-xs h-7" variant="outline" onClick={() => fileInputRef.current?.click()}>
                                <Upload size={14} className="mr-2" /> Charger
                            </Button>
                             <Dialog open={isNewFolderDialogOpen} onOpenChange={setIsNewFolderDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button size="sm" className="text-xs h-7">
                                        <Plus size={14} className="mr-2" /> <span className="text-white">Nouveau dossier</span>
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                        <DialogTitle className="text-sm">Nouveau dossier</DialogTitle>
                                        <DialogDescription className="text-xs">
                                            Entrez le nom du nouveau dossier.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4 text-xs">
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="folder-name" className="text-right text-[11px]">
                                                Nom
                                            </Label>
                                            <Input
                                                id="folder-name"
                                                value={newFolderName}
                                                onChange={(e) => setNewFolderName(e.target.value)}
                                                className="col-span-3 h-8 text-xs"
                                                onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={handleCreateFolder} size="sm" className="text-xs"><span className="text-white">Créer</span></Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap items-center gap-2 mb-6">
                        <div className="relative w-full sm:w-auto flex-grow md:flex-grow-0">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Rechercher..." 
                                className="pl-8 w-full h-9 text-xs bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary" 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="h-9 text-xs">
                                    <ArrowUpDown className="mr-2 h-4 w-4" />
                                    Trier par
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuItem onClick={() => handleSort('name')} className="text-xs">
                                    Nom
                                    {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? <ArrowUp className="ml-auto h-4 w-4" /> : <ArrowDown className="ml-auto h-4 w-4" />)}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleSort('createdAt')} className="text-xs">
                                    Date
                                    {sortConfig.key === 'createdAt' && (sortConfig.direction === 'asc' ? <ArrowUp className="ml-auto h-4 w-4" /> : <ArrowDown className="ml-auto h-4 w-4" />)}
                                </DropdownMenuItem>
                                 <DropdownMenuItem onClick={() => handleSort('size')} className="text-xs">
                                    Taille
                                    {sortConfig.key === 'size' && (sortConfig.direction === 'asc' ? <ArrowUp className="ml-auto h-4 w-4" /> : <ArrowDown className="ml-auto h-4 w-4" />)}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleSort('type')} className="text-xs">
                                    Type
                                    {sortConfig.key === 'type' && (sortConfig.direction === 'asc' ? <ArrowUp className="ml-auto h-4 w-4" /> : <ArrowDown className="ml-auto h-4 w-4" />)}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {sortedItems.length === 0 ? (
                         <div className="text-center text-muted-foreground py-16">
                            <p>{searchTerm ? 'Aucun résultat trouvé.' : viewingTrash ? 'La corbeille est vide.' : 'Ce dossier est vide.'}</p>
                        </div>
                    ) : viewMode === 'grid' ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {sortedItems.map(item => (
                                <AlertDialog key={item.id}>
                                    <div 
                                        className={cn("group relative flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-accent hover:shadow-md transition-all aspect-square", viewingTrash || item.kind === 'file' ? 'cursor-default' : 'cursor-pointer')}
                                        onDoubleClick={() => item.kind === 'folder' ? handleNavigate(item) : undefined}
                                    >
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                                                {viewingTrash ? (
                                                    <>
                                                        <DropdownMenuItem className="text-xs" onSelect={() => handleRestoreItem(item)}>
                                                            <RotateCcw className="mr-2 h-4 w-4" />
                                                            <span>Restaurer</span>
                                                        </DropdownMenuItem>
                                                        <AlertDialogTrigger asChild>
                                                            <DropdownMenuItem className="text-xs text-destructive" onSelect={(e) => { e.preventDefault(); setItemToPermanentlyDelete(item); }}>
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                <span>Supprimer définitivement</span>
                                                            </DropdownMenuItem>
                                                        </AlertDialogTrigger>
                                                    </>
                                                ) : (
                                                    <>
                                                        {item.kind === 'file' && (
                                                            <DropdownMenuItem className="text-xs" onClick={() => handleDownloadFile(item as Fichier)}>
                                                                <Download className="mr-2 h-4 w-4" />
                                                                <span>Télécharger</span>
                                                            </DropdownMenuItem>
                                                        )}
                                                        <DropdownMenuItem className="text-xs" onSelect={() => openRenameDialog(item)}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            <span>Renommer</span>
                                                        </DropdownMenuItem>
                                                        <AlertDialogTrigger asChild>
                                                            <DropdownMenuItem className="text-xs text-destructive" onSelect={(e) => { e.preventDefault(); setItemToDelete(item); }}>
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                <span>Supprimer</span>
                                                            </DropdownMenuItem>
                                                        </AlertDialogTrigger>
                                                    </>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
        
                                        {item.kind === 'file' ? <FileIcon className="h-10 w-10 text-muted-foreground" /> : <Folder className="h-10 w-10 text-yellow-500" />}
                                        <p className="text-xs font-medium text-center mt-2 truncate w-full">{item.name}</p>
                                    </div>
                                </AlertDialog>
                            ))}
                        </div>
                    ) : (
                         <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-2 font-medium text-muted-foreground">Nom</th>
                                        <th className="text-left p-2 font-medium text-muted-foreground">Type</th>
                                        <th className="text-left p-2 font-medium text-muted-foreground">Taille</th>
                                        <th className="text-left p-2 font-medium text-muted-foreground">{viewingTrash ? 'Date de suppression' : 'Date de création'}</th>
                                        <th className="text-right p-2"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedItems.map(item => (
                                        <tr key={item.id} className={cn("border-b hover:bg-accent", viewingTrash || item.kind === 'file' ? 'cursor-default' : 'cursor-pointer')} onDoubleClick={() => item.kind === 'folder' ? handleNavigate(item) : undefined}>
                                            <td className="p-2 flex items-center gap-2">
                                                {item.kind === 'file' ? <FileIcon className="h-4 w-4 text-muted-foreground" /> : <Folder className="h-4 w-4 text-yellow-500" />}
                                                <span className="text-xs">{item.name}</span>
                                            </td>
                                            <td className="p-2 text-muted-foreground text-xs">{item.kind === 'file' ? item.type : 'Dossier'}</td>
                                            <td className="p-2 text-muted-foreground text-xs">{item.kind === 'file' ? `${(item.size/1024).toFixed(1)} KB` : '--'}</td>
                                            <td className="p-2 text-muted-foreground text-xs">{formatDate(viewingTrash ? item.deletedAt : item.createdAt)}</td>
                                            <td className="p-2 text-right">
                                                 <AlertDialog>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-7 w-7">
                                                                <MoreVertical className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            {viewingTrash ? (
                                                                <>
                                                                    <DropdownMenuItem className="text-xs" onClick={() => handleRestoreItem(item)}>
                                                                        <RotateCcw className="mr-2 h-4 w-4" />
                                                                        <span>Restaurer</span>
                                                                    </DropdownMenuItem>
                                                                    <AlertDialogTrigger asChild>
                                                                        <DropdownMenuItem className="text-xs text-destructive" onSelect={(e) => e.preventDefault()} onClick={() => setItemToPermanentlyDelete(item)}>
                                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                                            <span>Supprimer définitivement</span>
                                                                        </DropdownMenuItem>
                                                                    </AlertDialogTrigger>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    {item.kind === 'file' && (
                                                                        <DropdownMenuItem className="text-xs" onClick={() => handleDownloadFile(item as Fichier)}>
                                                                            <Download className="mr-2 h-4 w-4" />
                                                                            <span>Télécharger</span>
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    <DropdownMenuItem className="text-xs" onClick={() => openRenameDialog(item)}>
                                                                        <Edit className="mr-2 h-4 w-4" />
                                                                        <span>Renommer</span>
                                                                    </DropdownMenuItem>
                                                                    <AlertDialogTrigger asChild>
                                                                        <DropdownMenuItem className="text-xs text-destructive" onSelect={(e) => e.preventDefault()} onClick={() => setItemToDelete(item)}>
                                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                                            <span>Supprimer</span>
                                                                        </DropdownMenuItem>
                                                                    </AlertDialogTrigger>
                                                                </>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                 </AlertDialog>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                           </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={isRenameDialogOpen} onOpenChange={setIsRenameDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-sm">Renommer l'élément</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4 text-xs">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="item-name" className="text-right text-[11px]">
                                Nouveau nom
                            </Label>
                            <Input
                                id="item-name"
                                value={newItemName}
                                onChange={(e) => setNewItemName(e.target.value)}
                                className="col-span-3 h-8 text-xs"
                                onKeyDown={(e) => e.key === 'Enter' && handleRenameItem()}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={() => setIsRenameDialogOpen(false)} variant="outline" size="sm" className="text-xs">Annuler</Button>
                        <Button onClick={handleRenameItem} size="sm" className="text-xs"><span className="text-white">Sauvegarder</span></Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Êtes-vous sûr de vouloir supprimer cet élément ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            "{itemToDelete?.name}" sera déplacé dans la corbeille.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setItemToDelete(null)}>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteItem} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Supprimer</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={!!itemToPermanentlyDelete} onOpenChange={(open) => !open && setItemToPermanentlyDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Êtes-vous sûr de vouloir supprimer cet élément définitivement ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            "{itemToPermanentlyDelete?.name}" et son contenu seront supprimés pour toujours. Cette action est irréversible.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setItemToPermanentlyDelete(null)}>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handlePermanentlyDeleteItem} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Supprimer définitivement</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
