

'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GradeBadge } from '@/components/shared/grade-badge';
import { Button } from '@/components/ui/button';
import { UploadCloud, File, X, Eye, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { User, Department, Grade, ContractType } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';

const allDepartments: Department[] = ['Direction', 'Ressources Humaines', 'Informatique', 'Marketing et Communication', 'Finance et Comptabilité', 'Logistique', 'Développement', 'Design', 'Marketing', 'Gestion'];
const allGrades: Grade[] = ['Agent', 'Agent de maîtrise', 'Cadre'];
const allContractTypes: ContractType[] = ['CDI', 'CDD', 'Stage', 'Alternance'];


export default function MyCardPage() {
    const { currentUser, updateUser } = useAuth();
    const { toast } = useToast();
    
    const [user, setUser] = useState<User | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editableUser, setEditableUser] = useState<Partial<User>>({});

    const [idDocuments, setIdDocuments] = useState<File[]>([]);

    const profilePicInputRef = useRef<HTMLInputElement>(null);
    const idDocInputRef = useRef<HTMLInputElement>(null);
    
    useEffect(() => {
        if(currentUser) {
            setUser(currentUser);
        }
    }, [currentUser]);

    if (!user) {
        return null;
    }

    const handleFileChange = (
        event: React.ChangeEvent<HTMLInputElement>,
        fileType: 'picture' | 'document'
    ) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        if (fileType === 'picture') {
            const file = files[0];
            const allowedImageTypes = ['image/jpeg', 'image/png'];
            const maxSize = 5 * 1024 * 1024; // 5 MB

            if (file.size > maxSize) {
                toast({ variant: 'destructive', title: 'Fichier trop volumineux', description: 'La taille du fichier ne doit pas dépasser 5 Mo.' });
                return;
            }
            if (!allowedImageTypes.includes(file.type)) {
                toast({ variant: 'destructive', title: 'Format non autorisé', description: 'Veuillez sélectionner un fichier JPEG ou PNG.' });
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const avatarUrl = reader.result as string;
                updateUser({ avatarUrl });
                toast({ title: 'Photo de profil mise à jour', description: 'Votre nouvelle photo est prête.' });
            };
            reader.readAsDataURL(file);
        } else {
            const newFiles = Array.from(files);
            const allowedDocumentTypes = ['application/pdf', 'image/jpeg', 'image/png'];
            const maxSize = 5 * 1024 * 1024; // 5 MB

            const validFiles = newFiles.filter(file => {
                 if (file.size > maxSize) {
                    toast({ variant: 'destructive', title: 'Fichier trop volumineux', description: `${file.name} est trop volumineux (max 5Mo).` });
                    return false;
                }
                if (!allowedDocumentTypes.includes(file.type)) {
                     toast({ variant: 'destructive', title: 'Format non autorisé', description: `Le format de ${file.name} n'est pas supporté.` });
                    return false;
                }
                return true;
            });

            setIdDocuments(prev => [...prev, ...validFiles]);
            if(validFiles.length > 0) {
                 toast({ title: 'Documents chargés', description: `${validFiles.length} nouveau(x) document(s) sélectionné(s).` });
            }
        }
        event.target.value = ''; // Reset input to allow re-uploading same file
    };
    
    const viewIdDocument = (doc: File) => {
        const url = URL.createObjectURL(doc);
        window.open(url, '_blank');
    };

    const removeIdDocument = (index: number) => {
        setIdDocuments(prev => prev.filter((_, i) => i !== index));
    }
    
    const handleOpenEditDialog = () => {
        if (!user) return;
        
        let fieldsToEdit: Partial<User> = {
            contact: user.contact,
            personalEmail: user.personalEmail,
        };

        if (user.role === 'ADMIN' || user.role === 'MANAGER') {
            fieldsToEdit = {
                ...user
            };
        }

        setEditableUser(fieldsToEdit);
        setIsEditDialogOpen(true);
    };

    const handleEditFormChange = (field: keyof User, value: string) => {
        let processedValue = value;
        if (field === 'contact') {
            processedValue = value.replace(/[^0-9]/g, '');
        } else if (field === 'name') {
            processedValue = value.replace(/[^a-zA-Z\s'-]/g, '');
        }
        setEditableUser(prev => ({ ...prev, [field]: processedValue }));
    };

    const handleSaveChanges = () => {
        updateUser(editableUser);
        toast({
            title: "Informations mises à jour",
            description: "Vos informations personnelles ont été modifiées avec succès."
        });
        setIsEditDialogOpen(false);
    }
    
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSaveChanges();
        }
    };

    const isManagerOrAdmin = user.role === 'MANAGER' || user.role === 'ADMIN';

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-headline text-lg">Ma Carte</CardTitle>
                    <Button variant="outline" size="sm" className="text-xs h-7 border-blue-300 text-blue-400 hover:bg-blue-50 hover:text-blue-500" onClick={handleOpenEditDialog}>
                        <Edit className="mr-2 h-3 w-3" /> Modifier mes informations
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center space-x-4">
                            <div className="relative group cursor-pointer" onClick={() => profilePicInputRef.current?.click()}>
                                <Avatar className="w-24 h-24">
                                    <AvatarImage src={user.avatarUrl} alt="Photo de profil" />
                                    <AvatarFallback className="text-4xl font-bold bg-primary text-primary-foreground">
                                        {user.avatar}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                                    <UploadCloud className="text-white" size={32}/>
                                </div>
                            </div>
                             <input 
                                type="file" 
                                ref={profilePicInputRef} 
                                className="hidden" 
                                accept="image/png, image/jpeg"
                                onChange={(e) => handleFileChange(e, 'picture')}
                             />
                            <div>
                                <h2 className="text-2xl font-bold">{user.name}</h2>
                                <p className="text-muted-foreground text-lg">{user.fonction}</p>
                            </div>
                        </div>
                        <div className="border-t border-border pt-4 mt-4 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                            <div><strong className="block text-muted-foreground">Matricule:</strong> {user.matricule}</div>
                            <div><strong className="block text-muted-foreground">Nom & Prénoms:</strong> {user.name}</div>
                            <div><strong className="block text-muted-foreground">Département:</strong> {user.department}</div>
                            <div><strong className="block text-muted-foreground">Email Professionnel:</strong> {user.email}</div>
                            <div><strong className="block text-muted-foreground">Contact:</strong> {user.contact}</div>
                            <div><strong className="block text-muted-foreground">Email Personnel:</strong> {user.personalEmail}</div>
                            <div><strong className="block text-muted-foreground">Grade:</strong> <GradeBadge grade={user.grade} /></div>
                            <div><strong className="block text-muted-foreground">Type de contrat:</strong> {user.contractType}</div>
                            <div><strong className="block text-muted-foreground">Date d'arrivée:</strong> {user.startDate}</div>
                            {user.endDate && <div><strong className="block text-muted-foreground">Échéance:</strong> {user.endDate}</div>}
                        </div>
                    </div>
                </CardContent>
            </Card>
            
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="sm:max-w-md bg-card">
                    <DialogHeader>
                        <DialogTitle className="text-sm">Modifier mes informations</DialogTitle>
                        <DialogDescription className="text-xs">
                           Mettez à jour vos informations personnelles.
                        </DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="max-h-[60vh] pr-6">
                    <div className="grid gap-4 py-4 text-xs" onKeyDown={handleKeyDown}>
                        {isManagerOrAdmin && (
                            <>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="name" className="text-right text-[11px]">Nom & Prénoms</Label>
                                    <Input id="name" value={editableUser.name || ''} onChange={(e) => handleEditFormChange('name', e.target.value)} className="col-span-3 h-8 text-xs" />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="matricule" className="text-right text-[11px]">Matricule</Label>
                                    <Input id="matricule" value={editableUser.matricule || ''} onChange={(e) => handleEditFormChange('matricule', e.target.value)} className="col-span-3 h-8 text-xs" />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="fonction" className="text-right text-[11px]">Fonction</Label>
                                    <Input id="fonction" value={editableUser.fonction || ''} onChange={(e) => handleEditFormChange('fonction', e.target.value)} className="col-span-3 h-8 text-xs" />
                                </div>
                                 <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="department" className="text-right text-[11px]">Département</Label>
                                    <Select value={editableUser.department} onValueChange={(value: Department) => handleEditFormChange('department', value)}>
                                        <SelectTrigger className="col-span-3 h-8 text-[11px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{allDepartments.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="grade" className="text-right text-[11px]">Grade</Label>
                                    <Select value={editableUser.grade} onValueChange={(value: Grade) => handleEditFormChange('grade', value)}>
                                        <SelectTrigger className="col-span-3 h-8 text-[11px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{allGrades.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                                 <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="contractType" className="text-right text-[11px]">Type de contrat</Label>
                                    <Select value={editableUser.contractType} onValueChange={(value: ContractType) => handleEditFormChange('contractType', value)}>
                                        <SelectTrigger className="col-span-3 h-8 text-[11px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>{allContractTypes.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                                 <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="startDate" className="text-right text-[11px]">Date d'arrivée</Label>
                                    <Input id="startDate" type="date" value={editableUser.startDate || ''} onChange={(e) => handleEditFormChange('startDate', e.target.value)} className="col-span-3 h-8 text-xs" />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="endDate" className="text-right text-[11px]">Échéance</Label>
                                    <Input id="endDate" type="date" value={editableUser.endDate || ''} onChange={(e) => handleEditFormChange('endDate', e.target.value)} className="col-span-3 h-8 text-xs" />
                                </div>
                            </>
                        )}
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="contact" className="text-right text-[11px]">Contact</Label>
                            <Input id="contact" value={editableUser.contact || ''} onChange={(e) => handleEditFormChange('contact', e.target.value)} className="col-span-3 h-8 text-xs" />
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="personalEmail" className="text-right text-[11px]">Email Personnel</Label>
                            <Input id="personalEmail" type="email" value={editableUser.personalEmail || ''} onChange={(e) => handleEditFormChange('personalEmail', e.target.value)} className="col-span-3 h-8 text-xs" />
                        </div>
                    </div>
                    </ScrollArea>
                    <DialogFooter>
                        <Button onClick={handleSaveChanges} size="sm" className="text-xs"><span className="text-white">Sauvegarder</span></Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-lg">Documents Personnels</CardTitle>
                </CardHeader>
                <CardContent>
                     <input 
                        type="file" 
                        ref={idDocInputRef} 
                        className="hidden" 
                        accept="application/pdf, image/png, image/jpeg"
                        onChange={(e) => handleFileChange(e, 'document')}
                        multiple
                     />
                    <div className="space-y-4">
                        <Label className="text-sm">Pièces d'identité (CNI, Passeport, etc.)</Label>
                        {idDocuments.length === 0 ? (
                            <div 
                                className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-muted/50"
                                onClick={() => idDocInputRef.current?.click()}
                            >
                                <UploadCloud className="h-10 w-10 text-muted-foreground/50 mb-3" />
                                <p className="font-semibold text-sm">Cliquez pour charger un ou plusieurs documents</p>
                                <p className="text-xs text-muted-foreground">PDF, PNG, JPG jusqu'à 5Mo</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {idDocuments.map((doc, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <File className="h-6 w-6 text-primary" />
                                            <div>
                                                <p className="font-medium text-sm">{doc.name}</p>
                                                <p className="text-xs text-muted-foreground">{(doc.size / 1024 / 1024).toFixed(2)} MB</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => viewIdDocument(doc)}>
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeIdDocument(index)}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                <Button className="w-full mt-2" variant="outline" onClick={() => idDocInputRef.current?.click()}>
                                    <UploadCloud className="mr-2 h-4 w-4" />
                                    Ajouter d'autres documents
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
