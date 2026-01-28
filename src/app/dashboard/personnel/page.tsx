'use client';

import React, { useState, useRef, useMemo } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useAuth } from "@/components/auth/auth-provider";
import { users as initialUsersData, timeEntries as allTimeEntries, requests as allRequests } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, AlertCircle, Users, Briefcase, Landmark, Megaphone, Code, Truck, ArrowLeft, Eye, Printer, FileDown, Warehouse, Archive, ClipboardList, UserCog, Bike, BookUser, SearchCheck, FileKey, BarChart, Building, HardHat, Wrench, PenTool, Handshake, Users2 } from "lucide-react";
import { GradeBadge } from "@/components/shared/grade-badge";
import { RoleBadge } from "@/components/shared/role-badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { User, UserRole, Department, Grade, ContractType, TimeEntry, Request, RequestStatus } from "@/lib/types";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";


const departmentHierarchy: Record<string, Department[]> = {
    'Direction Générale': ['Responsable projet', 'Chargée d\'études', 'Ingénieur chargé des projets', 'Service Juridique', 'Service Contrôle de Gestion'],
    'Ressources Humaines': ['Responsable des ressources humaines', 'Assistante de direction et chargée des RH'],
    'Finance et Comptabilité': ['Responsable administratif et financier', 'Comptable', 'Chargée des achats', 'Assistant comptable'],
    'Logistique': ['Responsable logistique', 'Employés / Agents logistiques', 'Chauffeurs', 'Magasiniers', 'Gestionnaires de stock', 'Préparateurs de commandes', 'Coursier'],
    'Marketing et Communication': ['Responsable marketing et communication', 'Commercial', 'Technico commercial'],
    'Informatique': ['Responsable informatique'],
    'Direction Technique & Ingénierie': ['Responsable Technique', 'Ingénieur Génie Civil', 'Architecte'],
    'Direction Immobilière': ['Directeur Immobilier', 'Responsable Projets & Chantiers', 'Chef de Projet Immobilier', 'Conducteur de Travaux immobilier'],
    'Direction Administrative & Financière': ['Responsable Administratif & Financier', 'Responsable Comptable / Contrôleur de Gestion', 'Direction des Achats & Fournisseurs'],
    'Direction des Achats & Fournisseurs': ['Responsable Achats', 'Gestionnaire Fournisseurs'],
};
const allDisplayableDepartments: Department[] = ['Direction Générale', 'Service Juridique', 'Service Contrôle de Gestion', 'Ressources Humaines', 'Responsable des ressources humaines', 'Assistante de direction et chargée des RH', 'Informatique', 'Responsable informatique', 'Marketing et Communication', 'Finance et Comptabilité', 'Logistique', 'Employés / Agents logistiques', 'Chauffeurs', 'Magasiniers', 'Gestionnaires de stock', 'Préparateurs de commandes', 'Responsable logistique', 'Responsable marketing et communication', 'Commercial', 'Technico commercial', 'Responsable administratif et financier', 'Comptable', 'Chargée des achats', 'Assistant comptable', 'Coursier', 'Directeur général', 'Responsable projet', 'Chargée d\'études', 'Ingénieur chargé des projets', 'Direction Technique & Ingénierie', 'Responsable Technique', 'Direction Immobilière', 'Directeur Immobilier', 'Gestion Immobilière', 'Responsable Projets & Chantiers', 'Chef de Projet Immobilier', 'Conducteur de Travaux immobilier', 'Ingénieur Génie Civil', 'Architecte', 'Responsable Architecte', 'Direction Administrative & Financière', 'Responsable Administratif & Financier', 'Responsable Comptable / Contrôleur de Gestion', 'Direction des Achats & Fournisseurs', 'Responsable Achats', 'Gestionnaire Fournisseurs'];
const defaultDisplayedDepartments: Department[] = ['Direction Générale', 'Ressources Humaines', 'Finance et Comptabilité', 'Marketing et Communication', 'Informatique', 'Logistique', 'Direction Technique & Ingénierie', 'Direction Immobilière', 'Direction Administrative & Financière', 'Direction des Achats & Fournisseurs'];
const allDepartments: Department[] = ['Direction Générale', 'Service Juridique', 'Service Contrôle de Gestion', 'Ressources Humaines', 'Responsable des ressources humaines', 'Assistante de direction et chargée des RH', 'Informatique', 'Responsable informatique', 'Marketing et Communication', 'Finance et Comptabilité', 'Logistique', 'Développement', 'Design', 'Marketing', 'Gestion', 'Employés / Agents logistiques', 'Chauffeurs', 'Magasiniers', 'Gestionnaires de stock', 'Préparateurs de commandes', 'Responsable logistique', 'Responsable marketing et communication', 'Commercial', 'Technico commercial', 'Responsable administratif et financier', 'Comptable', 'Chargée des achats', 'Assistant comptable', 'Coursier', 'Directeur général', 'Responsable projet', 'Chargée d\'études', 'Ingénieur chargé des projets', 'Direction Technique & Ingénierie', 'Responsable Technique', 'Conducteur de travaux', 'Direction Immobilière', 'Directeur Immobilier', 'Gestion Immobilière', 'Responsable Projets & Chantiers', 'Chef de Projet Immobilier', 'Conducteur de Travaux immobilier', 'Ingénieur Génie Civil', 'Architecte', 'Responsable Architecte', 'Direction Administrative & Financière', 'Responsable Administratif & Financier', 'Responsable Comptable / Contrôleur de Gestion', 'Direction des Achats & Fournisseurs', 'Responsable Achats', 'Gestionnaire Fournisseurs'];
const allGrades: Grade[] = ['Agent', 'Agent de maîtrise', 'Cadre'];
const allContractTypes: ContractType[] = ['CDI', 'CDD', 'Stage', 'Alternance'];

const initialNewEmployeeState: Omit<User, 'id' | 'avatar'> = {
    matricule: "",
    name: "",
    prenoms: "",
    email: "", 
    personalEmail: "",
    contact: "",
    role: "COLLABORATEUR",
    grade: "Agent",
    department: "Informatique",
    fonction: "",
    startDate: "",
    endDate: "",
    contractType: "CDI",
    status: 'Actif',
};

const departmentIcons: Record<string, React.ElementType> = {
    'Direction Générale': Briefcase,
    'Service Juridique': FileKey,
    'Service Contrôle de Gestion': SearchCheck,
    'Ressources Humaines': Users,
    'Responsable des ressources humaines': UserCog,
    'Assistante de direction et chargée des RH': Users,
    'Finance et Comptabilité': Landmark,
    'Marketing et Communication': Megaphone,
    'Informatique': Code,
    'Responsable informatique': UserCog,
    'Logistique': Truck,
    'Employés / Agents logistiques': Users,
    'Chauffeurs': Truck,
    'Magasiniers': Warehouse,
    'Gestionnaires de stock': Archive,
    'Préparateurs de commandes': ClipboardList,
    'Responsable logistique': UserCog,
    'Responsable marketing et communication': UserCog,
    'Commercial': Users,
    'Technico commercial': Briefcase,
    'Responsable administratif et financier': UserCog,
    'Comptable': Landmark,
    'Chargée des achats': Briefcase,
    'Assistant comptable': Users,
    'Coursier': Bike,
    'Directeur général': UserCog,
    'Directeur Immobilier': UserCog,
    'Responsable projet': Briefcase,
    'Chargée d\'études': BookUser,
    'Ingénieur chargé des projets': Code,
    'Direction Technique & Ingénierie': Code,
    'Responsable Technique': UserCog,
    'Direction Immobilière': Building,
    'Responsable Projets & Chantiers': Briefcase,
    'Chef de Projet Immobilier': Briefcase,
    'Conducteur de Travaux immobilier': HardHat,
    'Ingénieur Génie Civil': Wrench,
    'Architecte': PenTool,
    'Direction Administrative & Financière': Landmark,
    'Responsable Administratif & Financier': UserCog,
    'Responsable Comptable / Contrôleur de Gestion': ClipboardList,
    'Direction des Achats & Fournisseurs': Handshake,
    'Responsable Achats': UserCog,
    'Gestionnaire Fournisseurs': Users2,
};

const colorClasses = [
    { bg: 'bg-red-500/10', text: 'text-red-500' },
    { bg: 'bg-green-500/10', text: 'text-green-500' },
    { bg: 'bg-blue-500/10', text: 'text-blue-500' },
    { bg: 'bg-yellow-500/10', text: 'text-yellow-500' },
    { bg: 'bg-purple-500/10', text: 'text-purple-500' },
    { bg: 'bg-pink-500/10', text: 'text-pink-500' },
    { bg: 'bg-indigo-500/10', text: 'text-indigo-500' },
    { bg: 'bg-teal-500/10', text: 'text-teal-500' },
];

const getStatusColor = (status: RequestStatus) => {
    return {
        'En attente': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        'Approuvée': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        'Refusée': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    }[status];
};

const EmployeeCardContent = ({ user, timeEntries, requests, currentUser }: { user: User | null, timeEntries: TimeEntry[], requests: Request[], currentUser: User | null }) => {
    if (!user) return null;
    
    const getManagerName = (managerId?: number) => {
        if (!managerId) return 'N/A';
        const manager = initialUsersData.find(u => u.id === managerId);
        return manager?.name || 'N/A';
    };

    const userTimeEntries = timeEntries.filter(e => e.userId === user.id).slice(0, 5);
    const userRequests = requests.filter(r => r.userId === user.id).slice(0, 5);

    const SectionTitle = ({ children }: { children: React.ReactNode }) => (
        <h3 className="text-sm font-semibold text-primary border-b border-primary/30 pb-1 mb-3 mt-4">{children}</h3>
    );

    const InfoRow = ({ label, value }: { label: string, value?: React.ReactNode }) => {
        if (!value && typeof value !== 'number') return null;
        return (
            <div className="text-xs">
                <strong className="block text-muted-foreground font-normal">{label}:</strong> 
                <span className="text-foreground">{value}</span>
            </div>
        );
    };

    return (
        <div className="bg-card p-6 rounded-lg text-sm">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div className="flex items-center space-x-4">
                    <Avatar className="w-20 h-20">
                        <AvatarImage src={user.avatarUrl} />
                        <AvatarFallback className="text-3xl font-bold bg-primary text-primary-foreground">
                            {user.avatar}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <h2 className="font-bold text-xl">{user.name}</h2>
                        <p className="text-muted-foreground text-base">{user.fonction}</p>
                        <GradeBadge grade={user.grade} />
                    </div>
                </div>
                <div className="text-right">
                    <p className="font-bold text-lg text-primary">YILYS</p>
                    <p className="text-xs text-muted-foreground">Fiche Employé</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                {/* Column 1 */}
                <div>
                    <SectionTitle>Informations Personnelles</SectionTitle>
                    <div className="space-y-2">
                        <InfoRow label="Nom complet" value={user.name} />
                        <InfoRow label="Date de naissance" value={user.dateOfBirth ? format(parseISO(user.dateOfBirth), 'dd/MM/yyyy') : undefined} />
                        <InfoRow label="Adresse" value={user.address} />
                        <InfoRow label="Contact" value={user.contact} />
                        <InfoRow label="Email personnel" value={user.personalEmail} />
                    </div>
                </div>

                {/* Column 2 */}
                <div>
                    <SectionTitle>Informations Professionnelles</SectionTitle>
                    <div className="space-y-2">
                        <InfoRow label="Poste" value={user.fonction} />
                        <InfoRow label="Département" value={user.department} />
                        <InfoRow label="Rôle" value={<RoleBadge role={user.role}/>} />
                        <InfoRow label="Date d'embauche" value={user.startDate ? format(parseISO(user.startDate), 'dd/MM/yyyy') : undefined} />
                        <InfoRow label="Responsable hiérarchique" value={getManagerName(user.managerId)} />
                        <InfoRow label="Statut" value={<Badge className={cn("border-none", user.status === 'Archivé' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300' : 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300')}>{user.status || 'Actif'}</Badge>} />
                    </div>
                </div>
                
                {/* Column 3 */}
                <div>
                    <SectionTitle>Informations Administratives</SectionTitle>
                    <div className="space-y-2">
                        <InfoRow label="Matricule" value={user.matricule} />
                        <InfoRow label="N° CIN" value={user.cin} />
                        <InfoRow label="N° CNPS" value={user.cnps} />
                        <InfoRow label="Banque" value={user.bank} />
                        <InfoRow label="IBAN" value={user.iban} />
                    </div>
                </div>
            </div>
            
            <SectionTitle>Informations Contractuelles</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2">
                 <InfoRow label="Type de contrat" value={user.contractType} />
                 <InfoRow label="Horaires" value={user.workingHours} />
                 {user.endDate && <InfoRow label="Échéance du contrat" value={format(parseISO(user.endDate), 'dd/MM/yyyy')} />}
                 {user.salary && currentUser && (currentUser.role === 'ADMIN' || currentUser.role === 'MANAGER' || currentUser.role === 'Manager RH') && <InfoRow label="Salaire" value={`${user.salary.toLocaleString('fr-FR')} XOF`} />}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                <div>
                    <SectionTitle>Pointages Récents</SectionTitle>
                    {userTimeEntries.length > 0 ? (
                        <Table>
                            <TableHeader><TableRow><TableHead className="text-xs">Date</TableHead><TableHead className="text-xs">Arrivée</TableHead><TableHead className="text-xs">Départ</TableHead><TableHead className="text-xs text-right">Total</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {userTimeEntries.map(entry => (
                                    <TableRow key={entry.id} className="text-xs">
                                        <TableCell>{format(parseISO(entry.date), 'dd/MM/yy')}</TableCell>
                                        <TableCell>{entry.checkIn}</TableCell>
                                        <TableCell>{entry.checkOut}</TableCell>
                                        <TableCell className="text-right">{entry.totalHours.toFixed(2)}h</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : ( <p className="text-xs text-muted-foreground">Aucun pointage récent.</p> )}
                </div>
                 <div>
                    <SectionTitle>Demandes d'Absence Récentes</SectionTitle>
                    {userRequests.length > 0 ? (
                        <Table>
                            <TableHeader><TableRow><TableHead className="text-xs">Type</TableHead><TableHead className="text-xs">Période</TableHead><TableHead className="text-xs text-right">Statut</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {userRequests.map(req => (
                                    <TableRow key={req.id} className="text-xs">
                                        <TableCell>{req.type}</TableCell>
                                        <TableCell>{format(parseISO(req.startDate), 'dd/MM/yy')} - {format(parseISO(req.endDate), 'dd/MM/yy')}</TableCell>
                                        <TableCell className="text-right"><Badge className={cn("border-none text-xs", getStatusColor(req.status))}>{req.status}</Badge></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : ( <p className="text-xs text-muted-foreground">Aucune demande récente.</p> )}
                </div>
            </div>
             <div className="mt-6">
                <SectionTitle>Notes et Pièces Jointes</SectionTitle>
                <div className="p-4 border border-dashed rounded-lg text-center">
                    <p className="text-xs text-muted-foreground">Espace pour les notes et les pièces jointes (en construction).</p>
                </div>
            </div>
        </div>
    );
};


const EmployeeListTable = ({ users, department }: { users: User[]; department?: string | null }) => (
    <div className="bg-white p-4">
        <h2 className="text-xl font-bold mb-4 text-center">
            {department ? `Liste du Personnel - ${department}` : 'Liste du Personnel'}
        </h2>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="text-xs">Matricule</TableHead>
                    <TableHead className="text-xs">Nom &amp; Prénoms</TableHead>
                    <TableHead className="text-xs">Fonction</TableHead>
                    <TableHead className="text-xs">Direction</TableHead>
                    <TableHead className="text-xs">Email</TableHead>
                    <TableHead className="text-xs">Contact</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {users.map(user => (
                    <TableRow key={user.id}>
                        <TableCell className="text-xs">{user.matricule}</TableCell>
                        <TableCell className="text-xs">{user.name}</TableCell>
                        <TableCell className="text-xs">{user.fonction}</TableCell>
                        <TableCell className="text-xs">{user.department}</TableCell>
                        <TableCell className="text-xs">{user.email}</TableCell>
                        <TableCell className="text-xs">{user.contact}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    </div>
);

export default function PersonnelPage() {
    const { currentUser, addUser } = useAuth();
    const [users, setUsers] = useState(initialUsersData);
    const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
    const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [viewingUser, setViewingUser] = useState<User | null>(null);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [departmentPath, setDepartmentPath] = useState<Department[]>([]);
    const [formData, setFormData] = useState<Omit<User, 'id' | 'avatar'>>({ ...initialNewEmployeeState });
    const { toast } = useToast();
    const employeeCardRef = useRef<HTMLDivElement>(null);
    
    const currentDepartment = departmentPath.length > 0 ? departmentPath[departmentPath.length - 1] : null;

    const getEmployeeCountForDirection = (direction: Department) => {
        const getAllSubDepartments = (dept: Department): Department[] => {
            const subDepts = departmentHierarchy[dept] || [];
            return [
                dept,
                ...subDepts.flatMap(getAllSubDepartments)
            ];
        };

        const allDepartmentsInDirection = [...new Set(getAllSubDepartments(direction))];
        
        return users.filter(user => allDepartmentsInDirection.includes(user.department) && user.status !== 'Archivé').length;
    };

    const departmentColors = useMemo(() => {
        const colors: { [key: string]: { bg: string; text: string } } = {};
        allDisplayableDepartments.forEach(dept => {
            colors[dept] = colorClasses[Math.floor(Math.random() * colorClasses.length)];
        });
        return colors;
    }, []);

    if (!currentUser) return null;
    
    const handleExportToPDF = (userToExport: User) => {
        const cardElement = document.createElement("div");
        cardElement.style.width = "800px";
        cardElement.style.padding = "20px";
        cardElement.style.position = "absolute";
        cardElement.style.left = "-9999px";
        document.body.appendChild(cardElement);

        const TempCard = () => (
            <div className="bg-card">
              <EmployeeCardContent user={userToExport} timeEntries={allTimeEntries} requests={allRequests} currentUser={currentUser} />
            </div>
        );

        import('react-dom/client').then(ReactDOM => {
            const root = ReactDOM.createRoot(cardElement);
            root.render(<TempCard />);

            setTimeout(() => {
                html2canvas(cardElement, { scale: 2 }).then((canvas) => {
                    const imgData = canvas.toDataURL('image/png');
                    const pdf = new jsPDF({
                        orientation: 'p',
                        unit: 'px',
                        format: [canvas.width, canvas.height]
                    });
                    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
                    
                    pdf.autoPrint();
                    window.open(pdf.output('bloburl'), '_blank');

                    toast({
                        title: "Exportation prête",
                        description: `La fiche de ${userToExport.name} est prête à être imprimée ou téléchargée.`,
                    });
                    document.body.removeChild(cardElement);
                });
            }, 100);
        });
    };

    const handleExportListToPDF = (usersToExport: User[], departmentName?: string | null) => {
        const listElement = document.createElement("div");
        listElement.style.width = "1200px";
        listElement.style.padding = "20px";
        listElement.style.position = "absolute";
        listElement.style.left = "-9999px";
        document.body.appendChild(listElement);

        import('react-dom/client').then(ReactDOM => {
            const root = ReactDOM.createRoot(listElement);
            root.render(<EmployeeListTable users={usersToExport} department={departmentName} />);

            setTimeout(() => {
                html2canvas(listElement, { scale: 2 }).then((canvas) => {
                    const imgData = canvas.toDataURL('image/png');
                    const pdf = new jsPDF('l', 'mm', 'a4');
                    const pdfWidth = pdf.internal.pageSize.getWidth();
                    const pdfHeight = pdf.internal.pageSize.getHeight();
                    const canvasWidth = canvas.width;
                    const canvasHeight = canvas.height;
                    const ratio = canvasWidth / canvasHeight;
                    let width = pdfWidth;
                    let height = width / ratio;
                    if (height > pdfHeight) {
                        height = pdfHeight;
                        width = height * ratio;
                    }
                    pdf.addImage(imgData, 'PNG', 0, 0, width, height);
                    const fileName = departmentName ? `liste-personnel-${departmentName.toLowerCase().replace(/\s/g, '-')}.pdf` : "liste-personnel.pdf";
                    pdf.save(fileName);

                    toast({
                        title: "Exportation réussie",
                        description: `La liste du personnel a été exportée en PDF.`,
                    });
                    document.body.removeChild(cardElement);
                });
            }, 100);
        });
    };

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
    
    const canManagePersonnel = ['ADMIN', 'MANAGER', 'Manager RH', 'Manager Marketing et Communication', 'Manager Finance et Comptabilité', 'Manager Logistique', 'Manager Système Informatique', 'Manager Technique'].includes(currentUser.role);
    const isDepartmentManager = canManagePersonnel && currentUser.role !== 'ADMIN' && currentUser.role !== 'MANAGER';


    const displayedDepartments = useMemo(() => {
        if (currentUser.role === 'Manager RH') return ['Ressources Humaines'];
        if (currentUser.role === 'Manager Marketing et Communication') return ['Marketing et Communication'];
        if (currentUser.role === 'Manager Finance et Comptabilité') return ['Finance et Comptabilité'];
        if (currentUser.role === 'Manager Logistique') return ['Logistique'];
        if (currentUser.role === 'Manager Système Informatique') return ['Informatique'];
        if (currentUser.role === 'Manager Technique') return ['Direction Technique & Ingénierie'];
        return defaultDisplayedDepartments;
    }, [currentUser.role]);

    const immoDeptNames = ['Direction Immobilière', 'Direction Technique & Ingénierie', 'Direction Administrative & Financière', 'Direction des Achats & Fournisseurs'];
    const mainDepartments = displayedDepartments.filter(d => !immoDeptNames.includes(d));
    const immoDepartments = displayedDepartments.filter(d => immoDeptNames.includes(d));


    const filteredUsersForList = users.filter(user => {
         const departmentMatch = currentDepartment ? user.department === currentDepartment : true;
         return departmentMatch && user.status !== 'Archivé';
    });
    
    const handleFormChange = (field: keyof typeof formData, value: string) => {
        let processedValue = value;
        if (field === 'contact') {
            processedValue = value.replace(/[^0-9]/g, '');
        } else if (field === 'name' || field === 'prenoms') {
            processedValue = value.replace(/[^a-zA-Z\s'-]/g, '');
        }
        setFormData(prev => ({ ...prev, [field]: processedValue }));
    };

    const handleOpenForm = (user: User | null) => {
        if (user) {
            setEditingUser(user);
            const { id, avatar, ...userData } = user;
            const updatedFormData = {
                ...initialNewEmployeeState,
                ...userData,
                name: user.name.split(' ').slice(1).join(' '),
                prenoms: user.name.split(' ')[0],
            };
            setFormData(updatedFormData);
        } else {
            setEditingUser(null);
            let newEmployeeData = { ...initialNewEmployeeState };
            if (isDepartmentManager) {
                newEmployeeData.department = currentUser.department;
            }
             if (currentDepartment) {
                newEmployeeData.department = currentDepartment;
            }
            setFormData(newEmployeeData);
        }
        setIsFormDialogOpen(true);
    };

    const handleFormSubmit = () => {
        if (!formData.matricule || !formData.name || !formData.prenoms || !formData.email || !formData.personalEmail || !formData.contact) {
            toast({
                variant: "destructive",
                title: "Champs obligatoires manquants",
                description: "Veuillez remplir tous les champs marqués d'un astérisque.",
            });
            return;
        }

        if (editingUser) {
            const updatedUser: User = { ...editingUser, ...formData, name: `${formData.prenoms} ${formData.name}` };
            const newUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
            setUsers(newUsers);
            // This is a mock, in a real app you would call an API
            const userIndex = initialUsersData.findIndex(u => u.id === updatedUser.id);
            if (userIndex !== -1) {
                initialUsersData[userIndex] = updatedUser;
            }
            toast({
                title: "Employé mis à jour",
                description: `${updatedUser.name} a été mis à jour.`,
            });
        } else {
            const tempPassword = 'Password@123';
            const newUser: User = {
                id: Date.now(),
                ...formData,
                password: tempPassword,
                name: `${formData.prenoms} ${formData.name}`,
                role: 'COLLABORATEUR',
                avatar: (formData.prenoms || formData.name).charAt(0).toUpperCase(),
            };
            addUser(newUser);
            setUsers(prev => [newUser, ...prev]);

            toast({
                title: "Employé ajouté avec succès",
                description: `Le compte pour ${newUser.name} a été créé. Email: ${newUser.email}, Mot de passe: ${tempPassword}`,
                duration: 9000,
            });
            
            if (displayedDepartments.includes(formData.department)) {
                if (!departmentPath.includes(formData.department)) {
                     setDepartmentPath([formData.department]);
                }
            }
        }

        setIsFormDialogOpen(false);
        setEditingUser(null);
        setFormData(initialNewEmployeeState);
    };

    const handleDeleteUser = (user: User) => {
        setUserToDelete(user);
    };

    const confirmDeleteUser = () => {
        if (userToDelete) {
            setUsers(users.map(u => u.id === userToDelete.id ? { ...u, status: 'Archivé' } : u));
            toast({
                title: "Fiche employé archivée",
                description: `La fiche de ${userToDelete.name} a été archivée.`,
            });
            setUserToDelete(null);
        }
    };
    
    const handleViewUser = (user: User) => {
        setViewingUser(user);
        setIsDetailDialogOpen(true);
    };


    return (
        <div className="space-y-6">
            {departmentPath.length === 0 ? (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="font-headline text-lg text-black dark:text-white">Personnel</CardTitle>
                        <div className="flex gap-2">
                        {canManagePersonnel && (
                            <Button size="sm" className="text-xs h-7" onClick={() => handleOpenForm(null)}>
                                <Plus size={14} className="mr-2" /> <span className="text-white">Ajouter un employé</span>
                            </Button>
                        )}
                         <Button size="sm" variant="outline" className="text-xs h-7 border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleExportListToPDF(users.filter(u => u.status !== 'Archivé'), null)}>
                            <FileDown size={14} className="mr-2" /> Exporter (PDF)
                        </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {mainDepartments.map(department => {
                                const Icon = departmentIcons[department] || Users;
                                const colors = departmentColors[department] || { bg: 'bg-primary/10', text: 'text-primary' };
                                const memberCount = getEmployeeCountForDirection(department);
                                return (
                                    <Card 
                                        key={department} 
                                        className="group hover:bg-primary/5 hover:shadow-lg transition-all duration-300 cursor-pointer"
                                        onClick={() => setDepartmentPath([department])}
                                    >
                                        <CardContent className="flex flex-col items-center justify-center p-2 text-center">
                                            <div className={cn("p-1 rounded-full mb-1.5 group-hover:scale-110 transition-transform", colors.bg)}>
                                                 <Icon className={cn("h-3 w-3", colors.text)} />
                                            </div>
                                            <p className="font-semibold text-foreground text-[10px]">{department}</p>
                                            <p className="text-[9px] text-muted-foreground">{memberCount} membres</p>
                                        </CardContent>
                                    </Card>
                                )
                            })}
                        </div>

                        {immoDepartments.length > 0 && (
                            <>
                                <div className="mt-8 mb-4">
                                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">département Immobilier</h3>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {immoDepartments.map(department => {
                                    const Icon = departmentIcons[department] || Users;
                                    const colors = departmentColors[department] || { bg: 'bg-primary/10', text: 'text-primary' };
                                    const memberCount = getEmployeeCountForDirection(department);
                                    return (
                                        <Card 
                                            key={department} 
                                            className="group hover:bg-primary/5 hover:shadow-lg transition-all duration-300 cursor-pointer"
                                            onClick={() => setDepartmentPath([department])}
                                        >
                                            <CardContent className="flex flex-col items-center justify-center p-2 text-center">
                                                <div className={cn("p-1 rounded-full mb-1.5 group-hover:scale-110 transition-transform", colors.bg)}>
                                                     <Icon className={cn("h-3 w-3", colors.text)} />
                                                </div>
                                                <p className="font-semibold text-foreground text-[10px]">{department}</p>
                                                <p className="text-[9px] text-muted-foreground">{memberCount} membres</p>
                                            </CardContent>
                                        </Card>
                                    )
                                })}
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardHeader>
                        <div>
                             <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => setDepartmentPath(prev => prev.slice(0, -1))}>
                                <ArrowLeft size={14} className="mr-2" /> Retour
                            </Button>
                            <CardTitle className="font-headline text-lg">{currentDepartment}</CardTitle>
                             <Breadcrumb className="mt-2 text-sm text-muted-foreground">
                                <BreadcrumbList>
                                    <BreadcrumbItem>
                                        <BreadcrumbLink onClick={() => setDepartmentPath([])} className="cursor-pointer">Personnel</BreadcrumbLink>
                                    </BreadcrumbItem>
                                    {departmentPath.map((dept, index) => (
                                        <React.Fragment key={dept}>
                                            <BreadcrumbSeparator />
                                            <BreadcrumbItem>
                                                <BreadcrumbLink 
                                                    onClick={() => setDepartmentPath(prev => prev.slice(0, index + 1))}
                                                    className={cn("cursor-pointer", index === departmentPath.length - 1 && "font-semibold text-foreground")}
                                                >
                                                    {dept}
                                                </BreadcrumbLink>
                                            </BreadcrumbItem>
                                        </React.Fragment>
                                    ))}
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                        <Button size="sm" variant="outline" className="text-xs h-7 border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleExportListToPDF(filteredUsersForList, currentDepartment)}>
                            <FileDown size={14} className="mr-2" /> Exporter la liste
                        </Button>
                    </CardHeader>
                    {currentDepartment && (departmentHierarchy[currentDepartment] || []).length > 0 ? (
                        <CardContent>
                            <h3 className="text-xs font-semibold mb-4 text-muted-foreground">SOUS-DIRECTIONS</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                                {(departmentHierarchy[currentDepartment] || []).map(subDept => {
                                    const Icon = departmentIcons[subDept] || Briefcase;
                                    const colors = departmentColors[subDept] || { bg: 'bg-gray-500/10', text: 'text-gray-500' };
                                    const subDeptUsers = users.filter(u => u.department === subDept && u.status !== 'Archivé');
                                    return (
                                        <Card 
                                            key={subDept} 
                                            className="group hover:bg-primary/5 hover:shadow-lg transition-all duration-300 cursor-pointer"
                                            onClick={() => setDepartmentPath(prev => [...prev, subDept])}
                                        >
                                            <CardContent className="flex flex-col items-center justify-center p-2 text-center">
                                                <div className={cn("p-1 rounded-full mb-1.5 group-hover:scale-110 transition-transform", colors.bg)}>
                                                        <Icon className={cn("h-3 w-3", colors.text)} />
                                                </div>
                                                <p className="font-semibold text-foreground text-[10px]">{subDept}</p>
                                                <p className="text-[9px] text-muted-foreground">{subDeptUsers.length} membres</p>
                                            </CardContent>
                                        </Card>
                                    )
                                })}
                            </div>

                            <h3 className="text-xs font-semibold mb-4 text-muted-foreground">MEMBRES DIRECTS ({currentDepartment})</h3>
                            <div className="space-y-2">
                                {users.filter(u => u.department === currentDepartment && u.status !== 'Archivé').length > 0 ? (
                                    users.filter(u => u.department === currentDepartment && u.status !== 'Archivé').map(user => (
                                       <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                                           <div className="flex items-center space-x-3">
                                               <Avatar className="w-8 h-8">
                                                  <AvatarImage src={user.avatarUrl} />
                                                  <AvatarFallback className="text-xs font-bold bg-primary text-primary-foreground">
                                                      {user.avatar}
                                                  </AvatarFallback>
                                              </Avatar>
                                              <span className="font-medium text-foreground text-sm">{user.name}</span>
                                           </div>
                                           <div className="flex items-center space-x-1">
                                               <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleViewUser(user)}>
                                                   <Eye size={16} />
                                               </Button>
                                               {canManagePersonnel && (
                                                   <>
                                                   <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenForm(user)}>
                                                       <Edit size={16} />
                                                   </Button>
                                                   <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleExportToPDF(user)}>
                                                        <Printer size={16} />
                                                    </Button>
                                                   <AlertDialog>
                                                       <AlertDialogTrigger asChild>
                                                           <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={(e) => { e.stopPropagation(); handleDeleteUser(user); }}>
                                                               <Trash2 size={16} />
                                                           </Button>
                                                       </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>Archiver la fiche de l'employé ?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                    Cette action archivera la fiche de {user.name}. L'utilisateur pourra toujours se connecter à son compte.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel onClick={() => setUserToDelete(null)}>Annuler</AlertDialogCancel>
                                                                <AlertDialogAction onClick={confirmDeleteUser} variant="destructive">Archiver</AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                   </AlertDialog>
                                                   </>
                                               )}
                                           </div>
                                       </div>
                                    ))
                                ) : (
                                    <div className="text-center text-muted-foreground py-8">
                                        <p className="text-xs">Aucun membre direct dans cette direction.</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    ) : (
                        <CardContent>
                           <div className="space-y-2">
                               {users.filter(u => u.department === currentDepartment && u.status !== 'Archivé').length > 0 ? users.filter(u => u.department === currentDepartment && u.status !== 'Archivé').map(user => (
                                   <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                                       <div className="flex items-center space-x-3">
                                           <Avatar className="w-8 h-8">
                                              <AvatarImage src={user.avatarUrl} />
                                              <AvatarFallback className="text-xs font-bold bg-primary text-primary-foreground">
                                                  {user.avatar}
                                              </AvatarFallback>
                                          </Avatar>
                                          <span className="font-medium text-foreground text-sm">{user.name}</span>
                                       </div>
                                       <div className="flex items-center space-x-1">
                                           <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleViewUser(user)}>
                                               <Eye size={16} />
                                           </Button>
                                           {canManagePersonnel && (
                                               <>
                                               <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenForm(user)}>
                                                   <Edit size={16} />
                                               </Button>
                                               <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleExportToPDF(user)}>
                                                    <Printer size={16} />
                                                </Button>
                                               <AlertDialog>
                                                   <AlertDialogTrigger asChild>
                                                       <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={(e) => { e.stopPropagation(); handleDeleteUser(user); }}>
                                                           <Trash2 size={16} />
                                                       </Button>
                                                   </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Archiver la fiche de l'employé ?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                Cette action archivera la fiche de {user.name}. L'utilisateur pourra toujours se connecter à son compte.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel onClick={() => setUserToDelete(null)}>Annuler</AlertDialogCancel>
                                                            <AlertDialogAction onClick={confirmDeleteUser} variant="destructive">Archiver</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                               </AlertDialog>
                                               </>
                                           )}
                                       </div>
                                   </div>
                               )) : (
                                    <div className="text-center text-muted-foreground py-8">
                                        <p className="text-xs">Aucun membre dans ce département.</p>
                                    </div>
                               )}
                           </div>
                        </CardContent>
                    )}
                </Card>
            )}

            {/* View User Dialog */}
            <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
                <DialogContent className="sm:max-w-4xl bg-card">
                    <DialogHeader>
                        <DialogTitle className="text-sm">Fiche employé</DialogTitle>
                    </DialogHeader>
                    {viewingUser && (
                         <>
                        <ScrollArea className="max-h-[80vh] pr-6">
                            <div ref={employeeCardRef}>
                                <EmployeeCardContent user={viewingUser} timeEntries={allTimeEntries} requests={allRequests} currentUser={currentUser} />
                            </div>
                        </ScrollArea>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Form Dialog for Add/Edit */}
            <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
                <DialogContent className="sm:max-w-sm bg-card">
                    <DialogHeader>
                        <DialogTitle className="text-sm">{editingUser ? "Modifier l'employé" : "Ajouter un nouvel employé"}</DialogTitle>
                        <DialogDescription className="text-xs">
                            Remplissez les détails pour {editingUser ? "modifier" : "ajouter"} un employé. Les champs marqués d'un <span className="text-destructive">*</span> sont obligatoires.
                        </DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="max-h-[60vh] pr-6">
                    <div className="grid gap-4 py-4 text-xs">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="matricule" className="text-right text-[11px]">Matricule <span className="text-destructive">*</span></Label>
                            <Input id="matricule" value={formData.matricule || ''} onChange={(e) => handleFormChange('matricule', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right text-[11px]">Nom <span className="text-destructive">*</span></Label>
                            <Input id="name" value={formData.name} onChange={(e) => handleFormChange('name', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="prenoms" className="text-right text-[11px]">Prénoms <span className="text-destructive">*</span></Label>
                            <Input id="prenoms" value={formData.prenoms || ''} onChange={(e) => handleFormChange('prenoms', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="email" className="text-right text-[11px]">Email Pro. <span className="text-destructive">*</span></Label>
                            <Input id="email" type="email" value={formData.email} onChange={(e) => handleFormChange('email', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="personalEmail" className="text-right text-[11px]">Email Perso. <span className="text-destructive">*</span></Label>
                            <Input id="personalEmail" type="email" value={formData.personalEmail || ''} onChange={(e) => handleFormChange('personalEmail', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="contact" className="text-right text-[11px]">Contact <span className="text-destructive">*</span></Label>
                            <Input id="contact" type="tel" value={formData.contact || ''} onChange={(e) => handleFormChange('contact', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="department" className="text-right text-[11px]">Département</Label>
                            <Select value={formData.department} onValueChange={(value: Department) => handleFormChange('department', value)} disabled={isDepartmentManager}>
                                <SelectTrigger className="col-span-3 h-8 text-[11px]">
                                    <SelectValue placeholder="Sélectionner un département" />
                                </SelectTrigger>
                                <SelectContent>
                                    {allDepartments.map(department => (
                                        <SelectItem key={department} value={department} className="text-xs">{department}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="fonction" className="text-right text-[11px]">Fonction</Label>
                            <Input id="fonction" value={formData.fonction || ''} onChange={(e) => handleFormChange('fonction', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="grade" className="text-right text-[11px]">Grade</Label>
                            <Select value={formData.grade} onValueChange={(value: Grade) => handleFormChange('grade', value)}>
                                <SelectTrigger className="col-span-3 h-8 text-[11px]">
                                    <SelectValue placeholder="Sélectionner un grade" />
                                </SelectTrigger>
                                <SelectContent>
                                    {allGrades.map(grade => (
                                        <SelectItem key={grade} value={grade} className="text-xs">{grade}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="contractType" className="text-right text-[11px]">Type de contrat</Label>
                            <Select value={formData.contractType} onValueChange={(value: ContractType) => handleFormChange('contractType', value)}>
                                <SelectTrigger className="col-span-3 h-8 text-[11px]">
                                    <SelectValue placeholder="Sélectionner un type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {allContractTypes.map(type => (
                                        <SelectItem key={type} value={type} className="text-xs">{type}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="startDate" className="text-right text-[11px]">Date d'arrivée</Label>
                            <Input id="startDate" type="date" value={formData.startDate || ''} onChange={(e) => handleFormChange('startDate', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                        </div>
                        {formData.contractType !== 'CDI' && (
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="endDate" className="text-right text-[11px]">Échéance</Label>
                                <Input id="endDate" type="date" value={formData.endDate || ''} onChange={(e) => handleFormChange('endDate', e.target.value)} className="col-span-3 h-8 text-[11px]" />
                            </div>
                        )}
                    </div>
                    </ScrollArea>
                    <DialogFooter>
                        <Button onClick={handleFormSubmit} size="sm" className="text-xs">
                            <span className="text-white">{editingUser ? "Sauvegarder" : "Ajouter"}</span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
    

    

    

    

    

    











    

    

    
















