
import { Timestamp } from "firebase/firestore";

export type UserRole = 'ADMIN' | 'MANAGER' | 'COLLABORATEUR' | 'Manager RH' | 'Manager Marketing et Communication' | 'Manager Finance et Comptabilité' | 'Manager Logistique' | 'Manager Système Informatique' | 'Manager Technique' | 'AdminImmobilier' | 'AgentTerrain' | 'Fournisseur' | 'Prestataire' | 'Responsable Comptable / Contrôleur de Gestion' | 'Responsable Achats' | 'Gestionnaire Fournisseurs' | 'Responsable Projets & Chantiers';
export type Grade = 'Agent' | 'Agent de maîtrise' | 'Cadre';
export type Department = 'Direction Générale' | 'Service Juridique' | 'Service Contrôle de Gestion' | 'Ressources Humaines' | 'Responsable des ressources humaines' | 'Assistante de direction et chargée des RH' | 'Informatique' | 'Responsable informatique' | 'Marketing et Communication' | 'Finance et Comptabilité' | 'Logistique' | 'Développement' | 'Design' | 'Marketing' | 'Gestion' | 'Employés / Agents logistiques' | 'Chauffeurs' | 'Magasiniers' | 'Gestionnaires de stock' | 'Préparateurs de commandes' | 'Responsable logistique' | 'Responsable marketing et communication' | 'Commercial' | 'Technico commercial' | 'Responsable administratif et financier' | 'Comptable' | 'Chargée des achats' | 'Assistant comptable' | 'Coursier' | 'Directeur général' | 'Responsable projet' | 'Chargée d\'études' | 'Ingénieur chargé des projets' | 'Direction Technique & Ingénierie' | 'Responsable Technique' | 'Conducteur de travaux' | 'Direction Immobilière' | 'Directeur Immobilier' | 'Gestion Immobilière' | 'Responsable Projets & Chantiers' | 'Chef de Projet Immobilier' | 'Conducteur de Travaux immobilier' | 'Ingénieur Génie Civil' | 'Architecte' | 'Responsable Architecte' | 'Direction Administrative & Financière' | 'Responsable Administratif & Financier' | 'Responsable Comptable / Contrôleur de Gestion' | 'Direction des Achats & Fournisseurs' | 'Responsable Achats' | 'Gestionnaire Fournisseurs';

export interface User {
  id: number;
  matricule?: string;
  email: string; // Professional email
  password?: string;
  role: UserRole;
  grade?: Grade;
  name: string;
  department: Department;
  avatar: string;
  avatarUrl?: string;
  teamMembers?: number[];
  managerId?: number;
  contact?: string;
  personalEmail?: string;
  startDate?: string;
  endDate?: string;
  prenoms?: string;
  fonction?: string;
  contractType?: ContractType;
  // New fields
  dateOfBirth?: string;
  address?: string;
  cnps?: string;
  cin?: string;
  iban?: string;
  bank?: string;
  salary?: number;
  workingHours?: string;
  status?: 'Actif' | 'Archivé';
  // Immo fields
  competences?: string[];
  certifications?: string[];
  responsabilites?: string[];
  chantiers?: string[];
  present?: boolean;
}

export type ProjectStatus = 'En cours' | 'À faire' | 'Terminé' | 'En retard';
export type Priority = 'Haute' | 'Urgente' | 'Moyenne' | 'Basse';

export interface Project {
  id: number;
  name: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  startDate: string;
  deadline: string;
  priority: Priority;
  members: number[];
  managerId: number;
}

export type TaskStatus = 'Terminé' | 'En cours' | 'À faire' | 'En stand by';

export interface Task {
  id: number;
  title: string;
  description: string;
  objective: string;
  result: string;
  projectId: number;
  assignedTo: number;
  status: TaskStatus;
  priority: Priority;
  startDate: string;
  deadline: string;
  hoursSpent: number;
  departments?: Department[];
  progress?: number;
}

export interface TimeEntry {
  id: number;
  userId: number;
  date: string;
  checkIn: string;
  checkOut: string;
  totalHours: number;
  validated: boolean;
  breakDuration?: number; // in milliseconds
}

export interface ClasseurDossier {
    id: string;
    name: string;
    parentId: string | null;
    createdAt: Timestamp;
    ownerId: string;
    deletedAt?: Timestamp;
}

export interface ClasseurFichier {
    id: string;
    name: string;
    dossierId: string | null;
    type: string;
    size: number;
    createdAt: Timestamp;
    ownerId: string;
    url: string;
    deletedAt?: Timestamp;
}


export type RequestType = 'Congé payé' | 'Congé sans solde' | 'Maladie' | 'Permission' | 'Télétravail';
export type RequestStatus = 'En attente' | 'Approuvée' | 'Refusée';

export interface Request {
  id: number;
  userId: number;
  type: RequestType;
  startDate: string;
  endDate: string;
  reason: string;
  status: RequestStatus;
  attachmentUrl?: string;
  managerComment?: string;
}

export type ContractType = 'CDI' | 'CDD' | 'Stage' | 'Alternance';

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  text: string;
  createdAt: string;
  isRead: boolean;
  attachment?: {
    name: string;
    url: string;
    size: number;
  }
}

export interface Conversation {
  id: number;
  name: string;
  members: number[];
  isGroup: boolean;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
  avatar?: string;
}

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export type ChantierStatus = 'En cours' | 'En retard' | 'Bloqué' | 'Terminé' | 'Planifié';
export type RisqueLevel = 'Faible' | 'Moyen' | 'Élevé' | 'Critique';

export interface Jalon {
    id: number;
    chantierId: number;
    nom: string;
    date: string;
    completed: boolean;
}

export interface Risque {
    id: number;
    chantierId: number;
    description: string;
    level: RisqueLevel;
    planAction?: string;
    status: 'Actif' | 'En cours de résolution' | 'Résolu';
    dateSignalement: string;
    responsableId?: number;
}

export interface ActiviteRecente {
    id: number;
    chantierId: number;
    userId: number;
    action: string;
    date: string;
}

export interface Chantier {
    id: number;
    nom: string;
    adresse: string;
    status: ChantierStatus;
    progression: number;
    startDate: string;
    endDate: string;
    budget: number;
    depenses: number;
    chefDeChantierId: number;
    members: number[];
}

export type DepenseCategory = 'Matériaux' | 'Main d\'œuvre' | 'Sous-traitants' | 'Location' | 'Autre';

export interface Depense {
  id: number;
  chantierId: number;
  date: string;
  description: string;
  categorie: DepenseCategory;
  montant: number;
  factureUrl?: string;
}

export type MaterielCategory = 'Gros œuvre' | 'Second œuvre' | 'Électricité' | 'Plomberie' | 'Finitions';

export interface Materiel {
  id: number;
  nom: string;
  unite: string;
  categorie: MaterielCategory;
  stockActuel: number;
  seuilAlerte: number;
}

export type MouvementStockType = 'Entrée' | 'Sortie' | 'Correction';

export interface MouvementStock {
  id: number;
  materielId: number;
  chantierId: number;
  type: MouvementStockType;
  quantite: number;
  date: string;
  userId: number;
  description?: string;
}

export type CommandeStatus = 'En attente' | 'Validée' | 'Livrée' | 'Refusée';

export interface CommandeMateriel {
  id: number;
  chantierId: number;
  materielId: number;
  quantite: number;
  status: CommandeStatus;
  dateCommande: string;
  dateLivraisonPrevue: string;
  fournisseurId?: number;
}

export type IncidentType = 'Incident Matériel' | 'Accident Corporel' | 'Problème Qualité' | 'Observation Sécurité';
export type IncidentSeverity = 'Faible' | 'Moyenne' | 'Élevée' | 'Critique';

export interface Incident {
  id: number;
  chantierId: number;
  date: string;
  type: IncidentType;
  severity: IncidentSeverity;
  description: string;
  actionsTaken: string;
  reportedBy: number; // userId
  isResolved: boolean;
}

export interface DailyReport {
    id: number;
    chantierId: number;
    date: string; // YYYY-MM-DD
    notes: string;
    progressToday: number; // Percentage of progress made today
    photos: {
        url: string;
        label: string; // e.g., 'Fondations - Avant', 'Fondations - Après'
    }[];
    authorId: number;
}


// Quality & Safety
export type ChecklistCategory = 'Gros œuvre' | 'Second œuvre' | 'Électricité' | 'Plomberie' | 'Finitions' | 'Réception';
export type ChecklistItemStatus = 'Conforme' | 'Non conforme' | 'N/A';
export type ChecklistItemSeverity = 'Mineur' | 'Majeur' | 'Critique';

export interface ChecklistItem {
    id: number;
    checklistId: number;
    pointDeControle: string;
    status: ChecklistItemStatus;
    commentaire: string;
    severity?: ChecklistItemSeverity;
    photoUrl?: string;
}

export interface Checklist {
    id: number;
    chantierId: number;
    titre: string;
    category: ChecklistCategory;
    authorId: number;
    createdAt: string;
}

// Security
export type SafetyChecklistCategory = 'EPI' | 'Engins & Véhicules' | 'Électricité' | 'Environnement de travail' | 'Accès & Circulation';

export interface SafetyChecklistItem {
    id: number;
    checklistId: number;
    pointDeControle: string;
    status: ChecklistItemStatus;
    commentaire: string;
    severity?: ChecklistItemSeverity;
    photoUrl?: string;
}

export interface SafetyChecklist {
    id: number;
    chantierId: number;
    titre: string;
    category: SafetyChecklistCategory;
    authorId: number;
    createdAt: string;
}

export type VehiculeStatus = 'Disponible' | 'En maintenance' | 'En panne' | 'En utilisation';
export type VehiculeType = 'Engin de chantier' | 'Utilitaire' | 'Voiture de société';

export interface Vehicule {
  id: number;
  nom: string;
  type: VehiculeType;
  immatriculation: string;
  status: VehiculeStatus;
  chantierActuelId?: number;
  prochainEntretien: string; // date
  heuresUtilisation: number;
  photoUrl?: string;
}

export type MaintenanceStatus = 'À faire' | 'En cours' | 'Terminée';
export type MaintenanceType = 'Préventive' | 'Panne';

export interface Maintenance {
  id: number;
  vehiculeId: number;
  type: MaintenanceType;
  description: string;
  date: string;
  cout?: number;
  status: MaintenanceStatus;
  responsableId?: number;
}

export type TicketStatus = 'Ouvert' | 'En cours' | 'Résolu' | 'Fermé';

export interface Ticket {
  id: number;
  chantierId: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: Priority;
  reportedById: number;
  assignedToId?: number;
  createdAt: string; // ISO date string
  resolvedAt?: string; // ISO date string
}

export type FournisseurCategory = 'Matériaux' | 'Équipements' | 'Services' | 'Sous-traitant';
export type FournisseurStatus = 'Actif' | 'Inactif' | 'En attente de validation';

export interface Fournisseur {
  id: number;
  name: string;
  category: FournisseurCategory;
  status: FournisseurStatus;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  siret?: string;
  paymentTerms?: string;
  rating?: number; // from 1 to 5
}

export type PrestataireCategory = 'Gros œuvre' | 'Second œuvre' | 'Fluides' | 'Bureau d\'études' | 'Contrôle technique' | 'Autre';
export type PrestataireStatus = 'Actif' | 'Inactif' | 'En validation';

export interface Prestataire {
  id: number;
  name: string;
  category: PrestataireCategory;
  specialty: string;
  status: PrestataireStatus;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  siret?: string;
  insurance?: string; // assurance décennale etc.
  rating?: number; // from 1 to 5
}
