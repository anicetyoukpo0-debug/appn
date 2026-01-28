
import type { User, Project, Task, TimeEntry, Request, Conversation, Message, Notification, Chantier, Jalon, Risque, ActiviteRecente, Depense, Materiel, CommandeMateriel, MouvementStock, Incident, Checklist, ChecklistItem, SafetyChecklist, SafetyChecklistItem, Vehicule, Maintenance, Ticket, Fournisseur, Prestataire, DailyReport } from './types';
import { isThisMonth, isThisWeek, parseISO } from 'date-fns';

export let users: User[] = [
  { id: 1, matricule: 'YIL-ADM01', email: 'yilys.admin@gmail.com', password: 'Admin@123', role: 'ADMIN', grade: 'Cadre', name: 'YILYS Admin', department: 'Direction Générale', avatar: 'YA', fonction: 'Administrateur Système', startDate: '2022-01-01', contractType: 'CDI', status: 'Actif'},
  { id: 2, matricule: 'YIL-MAN01', email: 'yilys.manager@gmail.com', password: 'Manag@123', role: 'MANAGER', grade: 'Cadre', name: 'YILYS Manager', department: 'Direction Générale', avatar: 'YM', managerId: 1, fonction: 'Manager Général', startDate: '2022-01-15', contractType: 'CDI', status: 'Actif' },
  { id: 3, matricule: 'YIL-COL01', email: 'collab1@example.com', password: 'Collab@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Jean Dupont', department: 'Ingénieur chargé des projets', avatar: 'JD', managerId: 2, fonction: 'Ingénieur chargé des projets', startDate: '2023-03-10', contractType: 'CDD', endDate: '2024-09-10', status: 'Actif' },
  { id: 4, matricule: 'YIL-IMMO01', name: 'Sophie Laurent', email: 'sophie.laurent@batitime.fr', password: 'Sophie2024!', role: 'AdminImmobilier', department: 'Direction Immobilière', avatar: 'SL', managerId: 8, fonction: 'Directeur Immobilier', startDate: '2024-07-25', contractType: 'CDI', responsabilites: ["Définition de la vision stratégique des projets immobiliers", "Validation finale des budgets, contrats et livrables majeurs", "Supervision globale de toutes les directions", "Arbitrage des décisions critiques (retards, litiges, surcoûts)"], status: 'Actif'},
  { id: 5, name: 'Martin Dubois', email: 'martin.dubois@batitime.fr', password: 'Martin2024!', role: 'Responsable Projets & Chantiers', department: 'Responsable Projets & Chantiers', avatar: 'MD', managerId: 4, fonction: 'Responsable Projets et Chantiers', startDate: '2023-02-01', contractType: 'CDI', responsabilites: ["Pilotage global des projets de construction", "Coordination entre terrain, finance et technique", "Suivi des délais, coûts et qualité", "Validation des plannings et jalons"], status: 'Actif'},
  { id: 6, name: 'Thomas Durand', email: 'thomas.durand@batitime.fr', password: 'Thomas2024!', role: 'COLLABORATEUR', department: 'Chef de Projet Immobilier', avatar: 'TD', managerId: 5, fonction: 'Chef de projet immobilier ', startDate: '2023-03-01', contractType: 'CDI', responsabilites: ["Planification détaillée des travaux (Gantt)","Suivi de l’avancement des chantiers", "Gestion des risques et incidents", "Reporting hebdomadaire"], status: 'Actif' },
  { id: 7, name: 'Rachid Benali', email: 'rachid.benali@batitime.fr', password: 'Rachid2024!', role: 'AgentTerrain', department: 'Conducteur de Travaux immobilier', avatar: 'RB', managerId: 5, fonction: 'Conducteur de Travaux', startDate: '2023-04-01', contractType: 'CDI', responsabilites: ["Supervision quotidienne du chantier", "Contrôle qualité des travaux réalisés", "Validation des travaux exécutés"], present: true, status: 'Actif'},
  { id: 8, name: 'Directeur Général', email: 'dg@example.com', password: 'Password@123', role: 'ADMIN', grade: 'Cadre', department: 'Direction Générale', avatar: 'DG', fonction: 'Directeur Général', startDate: '2020-01-01', contractType: 'CDI', status: 'Actif' },
  { id: 10, name: 'Pierre Dubois', email: 'pierre.dubois@example.com', password: 'Password@123', role: 'COLLABORATEUR', grade: 'Agent de maîtrise', department: 'Responsable projet', avatar: 'PD', managerId: 2, fonction: 'Responsable projet', startDate: '2022-08-01', contractType: 'CDI', present: true, status: 'Actif' },
  { id: 50, matricule: 'YIL-TECH01', email: 'kevin.laporte@batitime.fr', password: 'Kevin2024!', role: 'Manager Technique', grade: 'Cadre', name: 'Kevin Laporte', department: 'Responsable Technique', avatar: 'KL', managerId: 4, fonction: 'Responsable Technique', startDate: '2024-07-01', contractType: 'CDI', responsabilites: [ 'Validation des choix techniques et architecturaux', 'Conformité aux normes et réglementations', 'Supervision des études techniques' ], status: 'Actif' },
  { id: 51, matricule: 'YIL-GC01', email: 'olivier.martin@example.com', password: 'immoOlivier77', role: 'COLLABORATEUR', grade: 'Cadre', name: 'Olivier Martin', department: 'Ingénieur Génie Civil', avatar: 'OM', managerId: 50, fonction: 'Ingénieur responsable Génie Civil', startDate: '2024-07-20', contractType: 'CDI', responsabilites: ["Études techniques et structurelles", "Contrôle de la conformité des plans", "Assistance technique au chantier"], status: 'Actif' },
  { id: 52, matricule: 'YIL-ARCH01', email: 'helene.dubois@example.com', password: 'immoVictor55', role: 'COLLABORATEUR', grade: 'Cadre', name: 'Helene Dubois', department: 'Architecte', avatar: 'HD', managerId: 50, fonction: 'Responsable Architecte', startDate: '2024-08-01', contractType: 'CDI', responsabilites: ["Conception architecturale", "Validation esthétique et fonctionnelle", "Suivi de la conformité des réalisations"], status: 'Actif' },
  { id: 53, matricule: 'YIL-FIN01', email: 'celine.moreau@batitime.fr', password: 'Pass@123', role: 'Manager Finance et Comptabilité', grade: 'Cadre', name: 'Céline Moreau', department: 'Direction Administrative & Financière', avatar: 'CM', managerId: 4, fonction: 'Responsable Administratif & Financier', startDate: '2024-08-15', contractType: 'CDI', responsabilites: ["Gestion budgétaire globale", "Validation des paiements et dépenses", "Suivi de la rentabilité des projets", "Reporting financier"], status: 'Actif' },
  { id: 54, matricule: 'YIL-COMP01', email: 'laura.petit@example.com', password: 'Password@123', role: 'COLLABORATEUR', grade: 'Cadre', name: 'Laura Petit', department: 'Service Contrôle de Gestion', avatar: 'LP', managerId: 53, fonction: 'Contrôleur de Gestion', startDate: '2024-09-01', contractType: 'CDI', responsabilites: ["Suivi des dépenses et recettes", "Gestion des factures fournisseurs", "Analyse des écarts budgétaires"], status: 'Actif' },
  { id: 55, matricule: 'YIL-ACHAT01', email: 'marc.lemoine@batitime.fr', password: 'Password@123', role: 'Responsable Achats', grade: 'Cadre', name: 'Marc Lemoine', department: 'Direction des Achats & Fournisseurs', avatar: 'ML', managerId: 53, fonction: 'Responsable Achats', startDate: '2024-09-15', contractType: 'CDI', responsabilites: [ 'Sélection et gestion des fournisseurs', 'Négociation des contrats', 'Suivi des commandes et livraisons' ], status: 'Actif' },
  { id: 101, name: 'Lucie Bernard', email: 'lucie.bernard@example.com', password: 'Password@123', role: 'AgentTerrain', grade: 'Agent', department: 'Conducteur de Travaux immobilier', avatar: 'LB', managerId: 7, fonction: 'Chef d\'équipe', startDate: '2023-05-01', contractType: 'CDI', competences: ['Maçonnerie', 'Gestion d\'équipe'], certifications: ['Sauveteur Secouriste du Travail'], present: true, chantiers: ["Chantier de la Gare"], status: 'Actif'},
  { id: 102, matricule: 'YIL-TECH02', email: 'lucas.martin@example.com', password: 'immoLucas2026!', role: 'COLLABORATEUR', grade: 'Agent de maîtrise', name: 'Lucas Martin', department: 'Direction Technique & Ingénierie', avatar: 'LM', managerId: 50, fonction: 'Ingénieur Projet', startDate: '2024-10-01', contractType: 'CDI', status: 'Actif'},
  { id: 103, matricule: 'YIL-TECH03', email: 'emma.dupont@example.com', password: 'immoEmma#45', role: 'COLLABORATEUR', grade: 'Agent', name: 'Emma Dupont', department: 'Chargée d\'études', avatar: 'ED', managerId: 50, fonction: 'Chargée d\'études', startDate: '2024-10-01', contractType: 'CDI', status: 'Actif'},
  { id: 104, matricule: 'YIL-TECH04', email: 'hugo.bernard@example.com', password: 'immoHugo789', role: 'COLLABORATEUR', grade: 'Agent', name: 'Hugo Bernard', department: 'Direction Technique & Ingénierie', avatar: 'HB', managerId: 50, fonction: 'Dessinateur Projeteur', startDate: '2024-10-05', contractType: 'CDD', endDate: '2025-10-04', status: 'Actif'},
  { id: 105, matricule: 'YIL-ARCH02', email: 'lea.moreau@example.com', password: 'immoLea@12', role: 'COLLABORATEUR', grade: 'Agent', name: 'Léa Moreau', department: 'Service Juridique', avatar: 'LM', managerId: 52, fonction: 'Juriste d\'entreprise', startDate: '2024-10-10', contractType: 'Stage', endDate: '2025-04-10', status: 'Actif'},
  { id: 106, matricule: 'YIL-GC02', email: 'nathan.petit@example.com', password: 'immoNathan55', role: 'COLLABORATEUR', grade: 'Agent', name: 'Nathan Petit', department: 'Direction Technique & Ingénierie', avatar: 'NP', managerId: 51, fonction: 'Ingénieur Stagiaire', startDate: '2024-10-10', contractType: 'Stage', endDate: '2025-04-10', status: 'Actif'},
  { id: 107, matricule: 'YIL-ACHAT02', name: 'Victor Gauthier', email: 'victor.gauthier@example.com', password: 'immoVictor88', role: 'Gestionnaire Fournisseurs', grade: 'Agent', department: 'Direction des Achats & Fournisseurs', avatar: 'VG', managerId: 55, fonction: 'Gestionnaire Fournisseurs', startDate: '2024-10-15', contractType: 'CDI', responsabilites: ['Suivi des relations fournisseurs', 'Gestion des factures et bons de livraison', 'Évaluation des performances fournisseurs'], status: 'Actif' },
  { id: 108, matricule: 'YIL-FIN02', name: 'Chloé Robert', email: 'chloe.robert@example.com', password: 'immoChloe!9', role: 'COLLABORATEUR', grade: 'Agent', department: 'Assistante de direction et chargée des RH', avatar: 'CR', managerId: 53, fonction: 'Assistante de direction et chargée des RH', startDate: '2024-10-20', contractType: 'CDI', status: 'Actif' },
  { id: 109, matricule: 'YIL-FIN03', name: 'Thomas Richard', email: 'thomas.richard@example.com', password: 'immoThomas77', role: 'Manager Finance et Comptabilité', grade: 'Cadre', department: 'Direction Administrative & Financière', avatar: 'TR', managerId: 53, fonction: 'Responsable Administratif & Financier', startDate: '2024-10-20', contractType: 'CDI', status: 'Actif' },
  { id: 110, matricule: 'YIL-FIN04', name: 'Inès Durand', email: 'ines.durand@example.com', password: 'immoInes_33', role: 'Responsable Comptable / Contrôleur de Gestion', grade: 'Cadre', department: 'Responsable Comptable / Contrôleur de Gestion', avatar: 'ID', managerId: 53, fonction: 'Responsable Comptable / Contrôleur de Gestion', startDate: '2024-10-21', contractType: 'CDI', status: 'Actif', responsabilites: ["Accès et rôles liés à la comptabilité en tant que Responsable Comptable / Contrôleur de Gestion", "Assurer la tenue correcte des comptes et le suivi des paiements.", "Gestion des factures fournisseurs et clients :", "Créer, valider et suivre les factures.", "Suivi des paiements et relances.", "Gestion des paiements :", "Validation des paiements sortants (fournisseurs, sous-traitants).", "Suivi des encaissements clients.", "Comptabilité générale et analytique :", "Saisie et consultation des écritures comptables.", "Consultation des journaux comptables.", "Export comptable pour l’expert-comptable.", "Gestion des immobilisations :", "Suivi des acquisitions et amortissements.", "Gestion des dépenses de chantier :", "Saisie des coûts directs (matériaux, main-d’œuvre, sous-traitance) par projet.", "Suivi des budgets de chantier.", "Accès et rôles liés au contrôle de gestion", "Objectif : Suivi des coûts, analyse de la rentabilité et reporting.", "Suivi budgétaire :", "Créer et consulter les budgets des projets immobiliers.", "Comparer le budget prévu vs réel.", "Analyse de rentabilité des projets :", "Calcul de marges par projet.", "Indicateurs financiers : coûts unitaires, ROI, cash-flow.", "Reporting et tableaux de bord :", "Génération de rapports financiers (mensuels, trimestriels).", "Visualisation de KPI : coûts, dépenses, recettes.", "Alertes sur dépassement de budget ou retards financiers.", "Prévisions financières :", "Estimation des besoins de trésorerie.", "Planification des investissements pour chaque projet."]},
  { id: 111, matricule: 'YIL-FIN05', name: 'Maxime Leroy', email: 'maxime.leroy@example.com', password: 'immoMaxime88', role: 'COLLABORATEUR', grade: 'Agent', department: 'Direction Administrative & Financière', avatar: 'ML', managerId: 53, fonction: 'Contrôleur de gestion junior', startDate: '2024-10-22', contractType: 'CDD', endDate: '2025-10-21', status: 'Actif' },
  { id: 112, matricule: 'YIL-FIN06', name: 'Camille Simon', email: 'camille.simon@example.com', password: 'immoCamille$1', role: 'COLLABORATEUR', grade: 'Agent', department: 'Direction Administrative & Financière', avatar: 'CS', managerId: 53, fonction: 'Stagiaire Audit', startDate: '2024-10-25', contractType: 'Stage', endDate: '2025-04-24', status: 'Actif' },
  { id: 113, matricule: 'YIL-RH01', email: 'madina.rh@example.com', password: 'Pass@123', role: 'Manager RH', grade: 'Cadre', name: 'Sekongo Madina', department: 'Responsable des ressources humaines', avatar: 'SM', managerId: 8, fonction: 'Responsable RH', startDate: '2024-07-20', contractType: 'CDI', status: 'Actif'},
  { id: 114, matricule: 'YIL-RH02', email: 'denis.yao@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Yao Denis', department: 'Ressources Humaines', avatar: 'YD', managerId: 113, fonction: 'Collaborateur RH', startDate: '2024-07-20', contractType: 'CDI', status: 'Actif'},
  { id: 115, matricule: 'YIL-AD01', email: 'peterson.light@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent de maîtrise', name: 'Peterson Light', department: 'Assistante de direction et chargée des RH', avatar: 'PL', managerId: 8, fonction: 'Assistante de direction et chargée des RH', startDate: '2024-07-20', contractType: 'CDI', status: 'Actif'},
  { id: 116, matricule: 'YIL-RH03', email: 'claver.seri@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Seri Bi Claver', department: 'Ressources Humaines', avatar: 'SC', managerId: 113, fonction: 'Collaborateur RH', startDate: '2024-07-20', contractType: 'CDI', status: 'Actif'},
  { id: 117, matricule: 'YIL-RH04', email: 'isaac.kone@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Koné Isaac', department: 'Ressources Humaines', avatar: 'KI', managerId: 113, fonction: 'Collaborateur RH', startDate: '2024-07-20', contractType: 'CDI', status: 'Actif'},
  { id: 118, matricule: 'YIL-MC01', email: 'yamissa.ouattara@example.com', password: 'Pass@123', role: 'Manager Marketing et Communication', grade: 'Cadre', name: 'Ouattara Yamissa', department: 'Responsable marketing et communication', avatar: 'OY', managerId: 8, fonction: 'Responsable Marketing & Com', startDate: '2024-07-21', contractType: 'CDI', status: 'Actif'},
  { id: 119, matricule: 'YIL-MC02', email: 'clara.luz@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent de maîtrise', name: 'Clara Luz', department: 'Technico commercial', avatar: 'CL', managerId: 118, fonction: 'Technico-commercial', startDate: '2024-07-21', contractType: 'CDI', status: 'Actif'},
  { id: 120, matricule: 'YIL-MC03', email: 'ibrahim.cisse@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Cissé Ibrahim', department: 'Commercial', avatar: 'CI', managerId: 118, fonction: 'Commercial', startDate: '2024-07-21', contractType: 'CDI', status: 'Actif'},
  { id: 121, matricule: 'YIL-MC04', email: 'yves.yaoyao@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Yao Yao Yves', department: 'Marketing et Communication', avatar: 'YY', managerId: 118, fonction: 'Collaborateur Marketing', startDate: '2024-07-21', contractType: 'CDI', status: 'Actif'},
  { id: 122, matricule: 'YIL-IT01', email: 'david.gbadagbale@example.com', password: 'Pass@123', role: 'Manager Système Informatique', grade: 'Cadre', name: 'David Gbadagbale', department: 'Responsable informatique', avatar: 'DG', managerId: 8, fonction: 'Responsable Système Informatique', startDate: '2024-07-22', contractType: 'CDI', status: 'Actif' },
  { id: 123, matricule: 'YIL-IT02', email: 'narcisse.soro@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Soro Narcisse', department: 'Informatique', avatar: 'SN', managerId: 122, fonction: 'Collaborateur Informatique', startDate: '2024-07-22', contractType: 'CDI', status: 'Actif' },
  { id: 124, matricule: 'YIL-IT03', email: 'clarisse.loua@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Loua Clarisse', department: 'Informatique', avatar: 'LC', managerId: 122, fonction: 'Collaboratrice Informatique', startDate: '2024-07-22', contractType: 'CDI', status: 'Actif' },
  { id: 125, matricule: 'YIL-IT04', email: 'ben.fofana@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Fofana Ben', department: 'Informatique', avatar: 'FB', managerId: 122, fonction: 'Collaborateur Informatique', startDate: '2024-07-22', contractType: 'CDI', status: 'Actif' },
  { id: 126, matricule: 'YIL-FC01', email: 'monia.kassi@example.com', password: 'Pass@123', role: 'Manager Finance et Comptabilité', grade: 'Cadre', name: 'Kassi Monia', department: 'Responsable administratif et financier', avatar: 'KM', managerId: 8, fonction: 'Responsable Finance & Comptabilité', startDate: '2024-07-23', contractType: 'CDI', status: 'Actif' },
  { id: 127, matricule: 'YIL-FC02', email: 'jacques.leboeuf@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent de maîtrise', name: 'Jacques Lebœuf', department: 'Comptable', avatar: 'JL', managerId: 126, fonction: 'Comptable', startDate: '2024-07-23', contractType: 'CDI', status: 'Actif' },
  { id: 128, matricule: 'YIL-FC03', email: 'evra.digbeu@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Digbeu Evra', department: 'Chargée des achats', avatar: 'DE', managerId: 126, fonction: 'Chargée des achats', startDate: '2024-07-23', contractType: 'CDI', status: 'Actif' },
  { id: 129, matricule: 'YIL-FC04', email: 'eli.dago@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Dago Eli', department: 'Assistant comptable', avatar: 'DE', managerId: 126, fonction: 'Assistant comptable', startDate: '2024-07-23', contractType: 'CDI', status: 'Actif' },
  { id: 130, matricule: 'YIL-FC05', email: 'wilfred.adingra@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Adingra Wilfred', department: 'Finance et Comptabilité', avatar: 'AW', managerId: 126, fonction: 'Collaborateur', startDate: '2024-07-23', contractType: 'CDI', status: 'Actif' },
  { id: 131, matricule: 'YIL-LOG01', email: 'anicet.youpko@example.com', password: 'Pass@123', role: 'Manager Logistique', grade: 'Cadre', name: 'Anicet Youpko', department: 'Responsable logistique', avatar: 'AY', managerId: 8, fonction: 'Responsable Logistique', startDate: '2024-07-24', contractType: 'CDI', status: 'Actif' },
  { id: 132, matricule: 'YIL-LOG02', email: 'aboubacar.sangare@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Sangaré Aboubacar', department: 'Employés / Agents logistiques', avatar: 'SA', managerId: 131, fonction: 'Agent Logistique', startDate: '2024-07-24', contractType: 'CDI', status: 'Actif' },
  { id: 133, matricule: 'YIL-LOG03', email: 'alfonse.kouame@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Kouamé Alfonse', department: 'Chauffeurs', avatar: 'KA', managerId: 131, fonction: 'Chauffeur', startDate: '2024-07-24', contractType: 'CDI', status: 'Actif' },
  { id: 134, matricule: 'YIL-LOG04', email: 'clair.lafleur@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Clair Lafleur', department: 'Magasiniers', avatar: 'CL', managerId: 131, fonction: 'Magasinier', startDate: '2024-07-24', contractType: 'CDI', status: 'Actif' },
  { id: 135, matricule: 'YIL-LOG05', email: 'antoine.koutouan@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Antoine Koutouan', department: 'Préparateurs de commandes', avatar: 'AK', managerId: 131, fonction: 'Préparateur de commandes', startDate: '2024-07-24', contractType: 'CDI', status: 'Actif' },
  { id: 136, matricule: 'YIL-LOG06', email: 'jules.ruquier@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', name: 'Jules Ruquier', department: 'Coursier', avatar: 'JR', managerId: 131, fonction: 'Coursier', startDate: '2024-07-24', contractType: 'CDI', status: 'Actif' },
  { id: 137, matricule: 'YIL-LOG07', name: 'Stephane Pierrot', email: 'stephane.pierrot@example.com', password: 'Pass@123', role: 'COLLABORATEUR', grade: 'Agent', department: 'Gestionnaires de stock', avatar: 'SP', managerId: 131, fonction: 'Gestionnaire de stock', startDate: '2024-07-24', contractType: 'CDI', status: 'Actif' },
];

export let projects: Project[] = [
    { id: 1, name: 'Nouveau siège social', description: 'Construction du nouveau siège de YILYS.', status: 'En cours', progress: 65, startDate: '2023-01-15', deadline: '2024-12-20', priority: 'Haute', members: [1, 2, 3, 5, 6], managerId: 2 },
    { id: 2, name: 'Application mobile Y-Track', description: 'Développement de l\'application mobile de suivi de temps.', status: 'Terminé', progress: 100, startDate: '2023-03-01', deadline: '2023-09-30', priority: 'Moyenne', members: [1, 3], managerId: 2 },
];

export let tasks: Task[] = [
    { id: 1, title: 'Maçonnerie RDC', description: 'Monter les murs du rez-de-chaussée', objective: "Finaliser le gros oeuvre du RDC", result: "Murs et dalles coulées", projectId: 1, assignedTo: 7, status: 'En cours', priority: 'Haute', startDate: '2024-06-01', deadline: '2024-07-15', hoursSpent: 80, progress: 70 },
    { id: 2, title: 'UI/UX Design - Ecran de login', description: 'Créer les maquettes pour l\'écran de connexion', objective: "Valider le design de l'authentification", result: "Maquettes Figma validées", projectId: 2, assignedTo: 3, status: 'Terminé', priority: 'Moyenne', startDate: '2023-03-05', deadline: '2023-03-20', hoursSpent: 25, progress: 100 },
];

export let timeEntries: TimeEntry[] = [
  { id: 1, userId: 3, date: '2024-07-15', checkIn: '09:05', checkOut: '17:30', totalHours: 7.5, validated: true },
  { id: 2, userId: 10, date: '2024-07-15', checkIn: '08:58', checkOut: '18:02', totalHours: 8.1, validated: true },
];

export let requests: Request[] = [
  { id: 1, userId: 3, type: 'Congé payé', startDate: '2024-08-01', endDate: '2024-08-15', reason: 'Vacances annuelles', status: 'Approuvée', managerComment: 'Validé' },
  { id: 2, userId: 10, type: 'Maladie', startDate: '2024-07-10', endDate: '2024-07-11', reason: 'Grippe', status: 'Approuvée' },
];

export let conversations: Conversation[] = [
  { id: 1, name: 'Jean Dupont', members: [1, 3], isGroup: false, lastMessage: 'Oui, je m\'en occupe tout de suite.', lastMessageAt: '2024-07-15T14:30:00Z', unreadCount: 0, avatar: 'JD' },
  { id: 2, name: 'Équipe Projet Y-Track', members: [1, 2, 3], isGroup: true, lastMessage: 'N\'oubliez pas la réunion de 16h.', lastMessageAt: '2024-07-15T11:00:00Z', unreadCount: 1, avatar: 'YT' },
];

export let messages: Message[] = [
  { id: 1, conversationId: 1, senderId: 1, text: 'Bonjour Jean, peux-tu vérifier les dernières spécifications ?', createdAt: '2024-07-15T14:25:00Z', isRead: true },
  { id: 2, conversationId: 1, senderId: 3, text: 'Oui, je m\'en occupe tout de suite.', createdAt: '2024-07-15T14:30:00Z', isRead: true },
];

export let notifications: Notification[] = [
    { id: 1, userId: 2, title: 'Nouvelle demande d\'absence', message: 'Jean Dupont a soumis une demande de congé.', isRead: false, createdAt: '2024-07-14T10:00:00Z', link: '/dashboard/requests' },
    { id: 2, userId: 3, title: 'Tâche assignée', message: 'On vous a assigné la tâche "Développement API Login".', isRead: true, createdAt: '2024-07-13T15:00:00Z', link: '/dashboard/tasks' },
];

// IMMOBILIER DATA
export const chantiers: Chantier[] = [
    { id: 101, nom: "Résidence 'Les Jardins d'Ébène'", adresse: "Cocody Angré", status: 'En cours', progression: 65, startDate: '2025-01-15', endDate: '2027-12-20', budget: 1500000000, depenses: 975000000, chefDeChantierId: 7, members: [7, 101] },
    { id: 102, nom: "Tour 'Ivoire'", adresse: "Plateau, Abidjan", status: 'Planifié', progression: 5, startDate: '2026-03-01', endDate: '2029-06-30', budget: 5000000000, depenses: 250000000, chefDeChantierId: 7, members: [7] },
    { id: 103, nom: "Villas 'Le Zénith'", adresse: "Bingerville", status: 'Terminé', progression: 100, startDate: '2022-02-01', endDate: '2024-05-30', budget: 800000000, depenses: 780000000, chefDeChantierId: 7, members: [7] },
];

export const jalons: Jalon[] = [
    { id: 1, chantierId: 101, nom: 'Fin Gros Œuvre R+5', date: '2026-08-30', completed: false },
    { id: 2, chantierId: 101, nom: 'Pose des fenêtres', date: '2026-11-15', completed: false },
];

export const risques: Risque[] = [
    { id: 1, chantierId: 101, description: "Retard de livraison des ascenseurs", level: 'Moyen', status: 'Actif', dateSignalement: '2026-07-10', responsableId: 5 },
    { id: 2, chantierId: 101, description: "Risque de non-conformité des installations électriques", level: 'Élevé', status: 'En cours de résolution', dateSignalement: '2026-06-20', planAction: 'Audit par un bureau de contrôle externe.', responsableId: 50 },
];

export let activitesRecentes: ActiviteRecente[] = [
    { id: 1, chantierId: 101, userId: 7, action: 'a validé le coulage de la dalle du 3ème étage.', date: '2026-07-15T14:00:00Z' },
    { id: 2, chantierId: 101, userId: 5, action: 'a ajouté une nouvelle tâche de plomberie.', date: '2026-07-14T10:00:00Z' },
];

export const depenses: Depense[] = [
    { id: 1, chantierId: 101, date: '2026-07-14', description: 'Achat ciment', categorie: 'Matériaux', montant: 1500000 },
    { id: 2, chantierId: 101, date: '2026-07-10', description: 'Paiement sous-traitant maçonnerie', categorie: 'Sous-traitants', montant: 5000000 },
];

export let materiaux: Materiel[] = [
    { id: 1, nom: 'Ciment (Tonne)', unite: 'T', categorie: 'Gros œuvre', stockActuel: 50, seuilAlerte: 20 },
    { id: 2, nom: 'Sable (m³)', unite: 'm³', categorie: 'Gros œuvre', stockActuel: 120, seuilAlerte: 50 },
];

export let commandesMateriaux: CommandeMateriel[] = [
    { id: 1, chantierId: 101, materielId: 1, quantite: 30, status: 'Livrée', dateCommande: '2026-07-01', dateLivraisonPrevue: '2026-07-08', fournisseurId: 1 },
];

export let mouvementsStock: MouvementStock[] = [
    { id: 1, materielId: 1, chantierId: 101, type: 'Entrée', quantite: 30, date: '2026-07-08', userId: 10 },
];

export let incidents: Incident[] = [
    { id: 1, chantierId: 101, date: '2026-07-12', type: 'Observation Sécurité', severity: 'Faible', description: 'Absence de casque sur un ouvrier.', actionsTaken: 'Rappel à l\'ordre et formation.', reportedBy: 7, isResolved: true },
];

export const checklists: Checklist[] = [
    { id: 1, chantierId: 101, titre: 'Contrôle Fondations Bloc A', category: 'Gros œuvre', authorId: 50, createdAt: '2025-03-01T09:00:00Z' }
];

export let checklistItems: ChecklistItem[] = [
    { id: 1, checklistId: 1, pointDeControle: 'Vérification du ferraillage', status: 'Conforme', commentaire: '' },
    { id: 2, checklistId: 1, pointDeControle: 'Propreté du fond de fouille', status: 'Non conforme', commentaire: 'Présence de débris organiques', severity: 'Majeur' }
];

export const safetyChecklists: SafetyChecklist[] = [
    { id: 1, chantierId: 101, titre: 'Audit Sécurité Hebdomadaire', category: 'Environnement de travail', authorId: 7, createdAt: '2026-07-13T09:00:00Z' }
];

export let safetyChecklistItems: SafetyChecklistItem[] = [
    { id: 1, checklistId: 1, pointDeControle: 'Port des EPI par tous les ouvriers', status: 'Conforme', commentaire: '' },
    { id: 2, checklistId: 1, pointDeControle: 'Signalisation des zones de danger', status: 'Conforme', commentaire: '' },
];

export let vehicules: Vehicule[] = [
  { id: 1, nom: 'Bétonnière 1', type: 'Engin de chantier', immatriculation: 'CI-ENG-001', status: 'Disponible', prochainEntretien: '2026-10-01', heuresUtilisation: 1250, photoUrl: 'https://storage.googleapis.com/project-magnolia-build-results-prod/images/b2c906a5-78e8-4228-85c1-549b910e54b6.png' },
  { id: 2, nom: 'Pick-up Hilux', type: 'Utilitaire', immatriculation: 'CI-1234-AB', status: 'En utilisation', chantierActuelId: 101, prochainEntretien: '2026-08-15', heuresUtilisation: 85000, photoUrl: 'https://storage.googleapis.com/project-magnolia-build-results-prod/images/569c7621-c423-455b-b9f1-3945a570b556.png' }
];

export let maintenances: Maintenance[] = [
    { id: 1, vehiculeId: 1, type: 'Préventive', description: 'Vidange et filtres', date: '2026-07-01', status: 'Terminée', cout: 150000, responsableId: 7 }
];

export let tickets: Ticket[] = [
    { id: 1, chantierId: 101, title: 'Grue en panne (freins)', description: 'La grue principale ne freine plus correctement, intervention urgente requise.', status: 'En cours', priority: 'Urgente', reportedById: 7, assignedToId: 50, createdAt: '2026-07-15T08:00:00Z' }
];

export const fournisseurs: Fournisseur[] = [
    { id: 1, name: 'CIMAF', category: 'Matériaux', status: 'Actif', contactName: 'Service Commercial', phone: '+225 27 21 21 21 21', email: 'contact@cimaf.com', address: 'Vridi, Abidjan', rating: 4 },
];

export const prestataires: Prestataire[] = [
    { id: 1, name: 'Bureau Veritas', category: 'Contrôle technique', specialty: 'Contrôle et certification', status: 'Actif', contactName: 'M. Koné', phone: '+225 27 21 22 23 24', email: 'contact.ci@bureauveritas.com', address: 'Plateau, Abidjan', rating: 5 },
];

export const dailyReports: DailyReport[] = [
    {
        id: 1,
        chantierId: 101,
        date: '2026-07-15',
        notes: 'Coulage de la dalle du 3ème étage terminé avec succès. Météo clémente. Aucun incident à signaler. L\'équipe a bien travaillé.',
        progressToday: 2,
        photos: [
            { url: 'https://picsum.photos/seed/chantier1/600/400', label: 'Vue d\'ensemble matin' },
            { url: 'https://picsum.photos/seed/chantier2/600/400', label: 'Dalle coulée après-midi' },
        ],
        authorId: 7,
    },
    {
        id: 2,
        chantierId: 101,
        date: '2026-07-14',
        notes: 'Préparation du coffrage pour la dalle du 3ème. Livraison de ciment reçue et vérifiée. Un échafaudage a été sécurisé suite à une observation.',
        progressToday: 1.5,
        photos: [],
        authorId: 7,
    },
];

export function addUser(user: User) {
  users.push(user);
}

export function addNotification(notification: Omit<Notification, 'id'>): Notification {
    const newNotification: Notification = {
        id: Date.now(),
        ...notification,
    };
    notifications.unshift(newNotification); // Add to the beginning
    return newNotification;
}

export function getFilteredData(currentUser: User | null) {
  if (!currentUser) {
    return { users: [], projects: [], tasks: [], timeEntries: [], requests: [], conversations: [], messages: [], chantiers: [], depenses: [], risques: [], incidents: [], dailyReports: [] };
  }

  if (currentUser.role === 'ADMIN') {
    return { users, projects, tasks, timeEntries, requests, conversations, messages, chantiers, depenses, risques, incidents, dailyReports };
  }

  if (currentUser.role === 'MANAGER') {
    const teamUserIds = [currentUser.id, ...(currentUser.teamMembers || [])];
    const teamUsers = users.filter(u => teamUserIds.includes(u.id));
    const teamProjects = projects.filter(p => p.managerId === currentUser.id);
    const teamProjectIds = teamProjects.map(p => p.id);
    const teamTasks = tasks.filter(t => teamProjectIds.includes(t.projectId));
    const teamTimeEntries = timeEntries.filter(te => teamUserIds.includes(te.userId));
    const teamRequests = requests.filter(r => teamUserIds.includes(r.userId));

    return { users: teamUsers, projects: teamProjects, tasks: teamTasks, timeEntries: teamTimeEntries, requests: teamRequests, conversations, messages, chantiers, depenses, risques, incidents, dailyReports };
  }
  
  if (currentUser.role === 'COLLABORATEUR') {
    const userProjects = projects.filter(p => p.members.includes(currentUser.id));
    const userTasks = tasks.filter(task => task.assignedTo === currentUser.id);
    const userTimeEntries = timeEntries.filter(entry => entry.userId === currentUser.id);
    const userRequests = requests.filter(req => req.userId === currentUser.id);
    const userConversations = conversations.filter(c => c.members.includes(currentUser.id));
    const conversationIds = userConversations.map(c => c.id);
    const userMessages = messages.filter(m => conversationIds.includes(m.conversationId));
    
    return { 
        users: [currentUser], 
        projects: userProjects, 
        tasks: userTasks, 
        timeEntries: userTimeEntries, 
        requests: userRequests, 
        conversations: userConversations,
        messages: userMessages,
        chantiers: [],
        depenses: [],
        risques: [],
        incidents: [],
        dailyReports: [],
    };
  }

  return { users: [], projects: [], tasks: [], timeEntries: [], requests: [], conversations: [], messages: [], chantiers: [], depenses: [], risques: [], incidents: [], dailyReports: [] };
}
