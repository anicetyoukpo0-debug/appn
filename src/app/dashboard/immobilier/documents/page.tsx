'use client';

import React, { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Folder, Plus, MoreVertical, Edit, Trash2, ArrowLeft, List, Grid, RotateCcw, ArrowUp, ArrowDown, ArrowUpDown, Search, Upload, File as FileIcon, Download, Archive } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription as DialogDesc, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { format } from 'date-fns';
import { chantiers as allChantiers } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

type Dossier = {
    kind: 'folder';
    id: number;
    chantierId: number;
    name: string;
    parentId: number | null;
    createdAt: Date;
    deletedAt?: Date;
    version?: number;
};

type Fichier = {
    kind: 'file';
    id: number;
    chantierId: number;
    name: string;
    parentId: number | null;
    createdAt: Date;
    deletedAt?: Date;
    type: string;
    size: number;
    version?: number;
    category: 'Plan' | 'Contrat' | 'Note Technique' | 'Photo';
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
};

const initialDossiers: Dossier[] = [
    { kind: 'folder', id: 1, chantierId: 101, name: 'Plans & Maquettes', parentId: null, createdAt: new Date() },
    { kind: 'folder', id: 2, chantierId: 101, name: 'Contrats & Administratif', parentId: null, createdAt: new Date() },
    { kind: 'folder', id: 3, chantierId: 101, name: 'Photos du chantier', parentId: null, createdAt: new Date() },
    { kind: 'folder', id: 4, chantierId: 101, name: 'Rapports Techniques', parentId: null, createdAt: new Date() },
    { kind: 'folder', id: 5, chantierId: 102, name: 'Permis de construire', parentId: null, createdAt: new Date() },
    { kind: 'folder', id: 6, chantierId: 103, name: 'Appels d\'offre', parentId: null, createdAt: new Date() },
    { kind: 'folder', id: 7, chantierId: 101, name: 'Architecturaux', parentId: 1, createdAt: new Date(), version: 2 },
];

const initialFichiers: Fichier[] = [
    { kind: 'file', id: 101, chantierId: 101, parentId: 7, name: 'Plan_RDC_v2.pdf', type: 'pdf', size: 2.5 * 1024 * 1024, createdAt: new Date(), category: 'Plan', version: 2 },
    { kind: 'file', id: 102, chantierId: 101, parentId: 7, name: 'Facade_Nord_v1.dwg', type: 'dwg', size: 5.1 * 1024 * 1024, createdAt: new Date(), category: 'Plan', version: 1 },
    { kind: 'file', id: 103, chantierId: 101, parentId: 2, name: 'Contrat_Maconnerie_Signe.pdf', type: 'pdf', size: 1.2 * 1024 * 1024, createdAt: new Date(), category: 'Contrat' },
    { kind: 'file', id: 104, chantierId: 101, parentId: 3, name: 'photo_fondations_2026-01-15.jpg', type: 'jpg', size: 4.8 * 1024 * 1024, createdAt: new Date('2026-01-15'), category: 'Photo' },
    { kind: 'file', id: 105, chantierId: 101, parentId: 4, name: 'Rapport_Sondage_Sol.pdf', type: 'pdf', size: 3.4 * 1024 * 1024, createdAt: new Date(), category: 'Note Technique' },
];

export default function DocumentsPage() {
    const router = useRouter();
    const nextId = useRef(200);
    const [dossiers, setDossiers] = useState<Dossier[]>(initialDossiers);
    const [fichiers, setFichiers] = useState<Fichier[]>(initialFichiers);
    const [currentPath, setCurrentPath] = useState<Dossier[]>([]);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    
    const [selectedChantierId, setSelectedChantierId] = useState(allChantiers[0]?.id || 0);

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
    
    const sortedItems = useMemo(() => {
        let items: Item[] = [];
        if (viewingTrash) {
            items = [
                ...dossiers.filter(d => d.deletedAt && d.chantierId === selectedChantierId),
                ...fichiers.filter(f => f.deletedAt && f.chantierId === selectedChantierId),
            ];
        } else {
            items = [
                ...dossiers.filter(d => d.parentId === currentFolderId && !d.deletedAt && d.chantierId === selectedChantierId),
                ...fichiers.filter(f => f.parentId === currentFolderId && !f.deletedAt && f.chantierId === selectedChantierId),
            ];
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
    }, [dossiers, fichiers, currentFolderId, viewingTrash, searchTerm, sortConfig, selectedChantierId]);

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
                chantierId: selectedChantierId,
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
            setCurrentPath([]);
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
            chantierId: selectedChantierId,
            name: file.name,
            parentId: currentFolderId,
            createdAt: new Date(),
            type: file.type.split('/')[1] || 'inconnu',
            size: file.size,
            category: 'Photo', // Default category
        };

        setFichiers(prev => [...prev, newFile]);

        toast({
            title: 'Fichier chargé (Démo)',
            description: `Le fichier "${file.name}" a été ajouté.`,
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
                    <div className="flex items-start justify-between">
                         <div>
                            <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                                <ArrowLeft size={14} className="mr-2" /> Retour
                            </Button>
                            <div className="flex items-center gap-4">
                                <div>
                                    <CardTitle className="font-headline text-lg">
                                        {viewingTrash ? 'Corbeille' : currentPath.length > 0 ? currentPath[currentPath.length - 1].name : 'Documents'}
                                    </CardTitle>
                                    <CardDescription className="text-xs mt-1">Gérez les documents de vos chantiers.</CardDescription>
                                </div>
                            </div>
                         </div>
                        <div className="flex items-center gap-2">
                             <Select
                                value={String(selectedChantierId)}
                                onValueChange={(value) => {
                                    setSelectedChantierId(Number(value));
                                    setCurrentPath([]);
                                    setViewingTrash(false);
                                }}
                                >
                                <SelectTrigger className="w-full sm:w-[280px]">
                                    <SelectValue placeholder="Sélectionner un chantier" />
                                </SelectTrigger>
                                <SelectContent>
                                    {allChantiers.map((chantier) => (
                                    <SelectItem key={chantier.id} value={String(chantier.id)}>
                                        {chantier.nom}
                                    </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                             <Button size="sm" className="text-xs h-9" variant="outline" onClick={() => fileInputRef.current?.click()}>
                                <Upload size={14} className="mr-2" /> Charger
                            </Button>
                             <Dialog open={isNewFolderDialogOpen} onOpenChange={setIsNewFolderDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button size="sm" className="text-xs h-9">
                                        <Plus size={14} className="mr-2" /> <span className="text-white">Nouveau dossier</span>
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                        <DialogTitle className="text-sm">Nouveau dossier</DialogTitle>
                                        <DialogDesc className="text-xs">
                                            Entrez le nom du nouveau dossier.
                                        </DialogDesc>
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
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2">
                            {canGoBack && <Button variant="ghost" size="sm" className="h-9" onClick={handleGoBack}><ArrowLeft size={16} className="mr-2"/>Retour</Button>}
                            <Breadcrumb className="text-sm text-muted-foreground">
                                <BreadcrumbList>
                                    <BreadcrumbItem>
                                        <BreadcrumbLink onClick={() => { setCurrentPath([]); setViewingTrash(false); }} className="cursor-pointer">Racine</BreadcrumbLink>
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
                        </div>

                        <div className="flex items-center gap-2">
                             <div className="relative w-full sm:w-auto flex-grow md:flex-grow-0">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input 
                                    placeholder="Rechercher..." 
                                    className="pl-8 w-full h-9 text-xs bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary" 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-9 w-9" onClick={() => setViewMode('list')}>
                                <List className="h-4 w-4" />
                            </Button>
                            <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-9 w-9" onClick={() => setViewMode('grid')}>
                                <Grid className="h-4 w-4" />
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" className="h-9 text-xs">
                                        <ArrowUpDown className="mr-2 h-4 w-4" />
                                        Trier par
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleSort('name')} className="text-xs">Nom</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleSort('createdAt')} className="text-xs">Date</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleSort('size')} className="text-xs">Taille</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleSort('type')} className="text-xs">Type</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                             <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant='ghost' size="icon" className="h-9 w-9" onClick={() => { setViewingTrash(true); setCurrentPath([]); }}>
                                            <Archive className="h-4 w-4" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Corbeille</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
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
                                        {item.version && <Badge variant="outline" className="mt-1">v{item.version}</Badge>}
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
                                        <th className="text-left p-2 font-medium text-muted-foreground">Version</th>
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
                                            <td className="p-2 text-muted-foreground text-xs">{item.version ? `v${item.version}` : '--'}</td>
                                            <td className="p-2 text-muted-foreground text-xs">{item.kind === 'file' ? item.type : 'Dossier'}</td>
                                            <td className="p-2 text-muted-foreground text-xs">{item.kind === 'file' ? `${(item.size/1024/1024).toFixed(2)} MB` : '--'}</td>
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
                                                                        <DropdownMenuItem className="text-xs text-destructive" onSelect={(e) => { e.preventDefault(); setItemToDelete(item); }}>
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
