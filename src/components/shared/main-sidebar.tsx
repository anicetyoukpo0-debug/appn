'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Clock, FileText, CheckSquare, Users, BarChart3, Briefcase, CalendarCheck, Contact, PlusCircle, Settings, Layers, Folder, UserX, Building, LayoutDashboard, HardHat, Truck, Package, Users2, Handshake, AreaChart, ListTodo, PackageOpen, MessageSquare as MessageSquareIcon, Banknote, Wrench, ShieldCheck, AlertTriangle, FileArchive } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { cn } from '@/lib/utils';
import { useLanguage } from '../language-provider';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';

export function MainSidebar() {
  const { currentUser } = useAuth();
  const pathname = usePathname();
  const { t } = useLanguage();

  if (!currentUser) return null;

  const dashboardLabel = currentUser.role === 'COLLABORATEUR' ? t('sidebar.my-info') : t('sidebar.dashboard');

  const baseMenuItems = [
    { id: 'dashboard', label: dashboardLabel, icon: Home, href: '/dashboard', color: 'text-sky-500' },
    { id: 'my-card', label: t('sidebar.my-card'), icon: Contact, href: '/dashboard/my-card', color: 'text-green-500' },
    { id: 'time', label: t('sidebar.time'), icon: Clock, href: '/dashboard/time', color: 'text-blue-500' },
    { id: 'requests', label: t('sidebar.requests'), icon: CalendarCheck, href: '/dashboard/requests', color: 'text-teal-500' },
    { id: 'projects', label: t('sidebar.projects'), icon: FileText, href: '/dashboard/projects', color: 'text-indigo-500' },
    { id: 'tasks', label: t('sidebar.tasks'), icon: CheckSquare, href: '/dashboard/tasks', color: 'text-yellow-500' },
    { id: 'messagerie', label: t('sidebar.messagerie'), icon: MessageSquareIcon, href: '/dashboard/messagerie', color: 'text-violet-500' },
  ];

  const collaboratorMenuItems = [
    { id: 'imputations', label: t('sidebar.imputations'), icon: PlusCircle, href: '/dashboard/imputations', color: 'text-rose-500' },
    { id: 'mon-classeur', label: t('sidebar.classeur'), icon: Layers, href: '/dashboard/mon-classeur', color: 'text-cyan-500' },
  ];

  const managerAdminMenuItems = [
    { id: 'drive', label: t('sidebar.drive'), icon: Folder, href: '/dashboard/drive', color: 'text-lime-500' },
    { id: 'assignment', label: t('sidebar.assignment'), icon: Briefcase, href: '/dashboard/assignment', color: 'text-amber-500' },
    { id: 'personnel', label: t('sidebar.personnel'), icon: Users, href: '/dashboard/personnel', color: 'text-pink-500' },
    { id: 'reports', label: t('sidebar.reports'), icon: BarChart3, href: '/dashboard/reports', color: 'text-red-500' },
    { id: 'absence-rate', label: t('sidebar.absence-rate'), icon: UserX, href: '/dashboard/absence-rate', color: 'text-fuchsia-500' },
  ];
  
  const immoAdminMenuItems = [
    { id: 'immo-dashboard', label: 'Tableau de bord', icon: LayoutDashboard, href: '/dashboard/immobilier/dashboard', color: 'text-blue-600' },
    { id: 'immo-chantiers', label: 'Chantiers', icon: HardHat, href: '/dashboard/immobilier/chantiers', color: 'text-yellow-500' },
    { id: 'immo-collaborateurs', label: 'Collaborateurs', icon: Users, href: '/dashboard/immobilier/collaborateurs', color: 'text-green-600' },
    { id: 'immo-vehicules', label: 'Véhicules', icon: Truck, href: '/dashboard/immobilier/vehicules', color: 'text-red-600' },
    { id: 'immo-materiaux', label: 'Matériaux', icon: Package, href: '/dashboard/immobilier/materiaux', color: 'text-indigo-600' },
    { id: 'immo-fournisseurs', label: 'Fournisseurs', icon: Users2, href: '/dashboard/immobilier/fournisseurs', color: 'text-purple-600' },
    { id: 'immo-prestataires', label: 'Prestataires', icon: Handshake, href: '/dashboard/immobilier/prestataires', color: 'text-pink-600' },
    { id: 'immo-documents', label: 'Gestion Admin & Docs', icon: FileArchive, href: '/dashboard/immobilier/documents', color: 'text-slate-600' },
    { id: 'immo-performance', label: 'Performance', icon: AreaChart, href: '/dashboard/immobilier/performance', color: 'text-teal-600' },
  ];

  const immoTerrainMenuItems = [
    { id: 'immo-taches', label: 'Tâches du Jour', icon: ListTodo, href: '/dashboard/immobilier/terrain/taches', color: 'text-orange-500' },
    { id: 'immo-mon-chantier', label: 'Mon Chantier', icon: HardHat, href: '/dashboard/immobilier/terrain/chantier', color: 'text-orange-600' },
    { id: 'immo-materiaux-chantier', label: 'Matériaux Chantier', icon: PackageOpen, href: '/dashboard/immobilier/terrain/materiaux', color: 'text-orange-700' },
    { id: 'immo-equipe-site', label: 'Équipe sur Site', icon: Users, href: '/dashboard/immobilier/terrain/equipe', color: 'text-orange-500' },
    { id: 'immo-rapports', label: 'Journal de Chantier', icon: FileText, href: '/dashboard/immobilier/rapports-journal', color: 'text-cyan-600' },
  ];

  const immoFournisseurMenuItems = [
      { id: 'immo-fournisseur-dashboard', label: 'Mon Tableau de Bord', icon: LayoutDashboard, href: '/dashboard/immobilier/fournisseur/dashboard', color: 'text-green-500' },
      { id: 'immo-fournisseur-commandes', label: 'Commandes', icon: Package, href: '/dashboard/immobilier/fournisseur/commandes', color: 'text-green-600' },
      { id: 'immo-fournisseur-opportunites', label: 'Opportunités', icon: HardHat, href: '/dashboard/immobilier/fournisseur/opportunites', color: 'text-green-700' },
  ];
  
  const immoComptableMenuItems = [
    { id: 'immo-budget', label: 'Budget & Finances', icon: Banknote, href: '/dashboard/immobilier/budget-finances', color: 'text-green-500' },
    { id: 'immo-fournisseurs', label: 'Fournisseurs', icon: Users2, href: '/dashboard/immobilier/fournisseurs', color: 'text-purple-600' },
    { id: 'immo-vehicules', label: 'Immobilisations', icon: Truck, href: '/dashboard/immobilier/vehicules', color: 'text-red-600' },
    { id: 'immo-performance', label: 'Performance', icon: AreaChart, href: '/dashboard/immobilier/performance', color: 'text-teal-600' },
    { id: 'immo-rapports', label: 'Rapports', icon: FileText, href: '/dashboard/immobilier/rapports-journal', color: 'text-cyan-600' },
  ];

  const immoAchatsMenuItems = [
    { id: 'immo-dashboard', label: 'Tableau de bord', icon: LayoutDashboard, href: '/dashboard/immobilier/dashboard', color: 'text-blue-600' },
    { id: 'immo-chantiers', label: 'Projets / Chantiers', icon: HardHat, href: '/dashboard/immobilier/chantiers', color: 'text-yellow-500' },
    { id: 'immo-fournisseurs', label: 'Fournisseurs', icon: Users2, href: '/dashboard/immobilier/fournisseurs', color: 'text-purple-600' },
    { id: 'immo-materiaux', label: 'Stocks & Commandes', icon: Package, href: '/dashboard/immobilier/materiaux', color: 'text-indigo-600' },
    { id: 'immo-budget', label: 'Budgets & Dépenses', icon: Banknote, href: '/dashboard/immobilier/budget-finances', color: 'text-green-500' },
    { id: 'immo-performance', label: 'Rapports & Analyses', icon: AreaChart, href: '/dashboard/immobilier/performance', color: 'text-teal-600' },
  ];

  const immoFinancierMenuItems = [
    { id: 'immo-budget', label: 'Budget & Finances', icon: Banknote, href: '/dashboard/immobilier/budget-finances', color: 'text-green-500' },
    { id: 'immo-fournisseurs', label: 'Fournisseurs & Contrats', icon: Users2, href: '/dashboard/immobilier/fournisseurs', color: 'text-purple-600' },
    { id: 'immo-materiaux', label: 'Achats & Commandes', icon: Package, href: '/dashboard/immobilier/materiaux', color: 'text-indigo-600' },
    { id: 'immo-vehicules', label: 'Immobilisations', icon: Truck, href: '/dashboard/immobilier/vehicules', color: 'text-red-600' },
    { id: 'immo-documents', label: 'Administration', icon: FileArchive, href: '/dashboard/immobilier/documents', color: 'text-slate-600' },
    { id: 'immo-performance', label: 'Performance & KPI', icon: AreaChart, href: '/dashboard/immobilier/performance', color: 'text-teal-600' },
    { id: 'immo-rapports', label: 'Reporting', icon: FileText, href: '/dashboard/immobilier/rapports-journal', color: 'text-cyan-600' },
  ];

  const immoTechMenuItems = [
    { id: 'immo-dashboard', label: 'Tableau de bord', icon: LayoutDashboard, href: '/dashboard/immobilier/dashboard', color: 'text-blue-600' },
    { id: 'immo-chantiers', label: 'Chantiers & Lots', icon: HardHat, href: '/dashboard/immobilier/projets-lots', color: 'text-yellow-500' },
    { id: 'immo-planning', label: 'Planning & Tâches', icon: ListTodo, href: '/dashboard/immobilier/planning-taches', color: 'text-gray-500' },
    { id: 'immo-collaborateurs', label: 'Collaborateurs', icon: Users, href: '/dashboard/immobilier/collaborateurs', color: 'text-green-600' },
    { id: 'immo-prestataires', label: 'Prestataires', icon: Handshake, href: '/dashboard/immobilier/prestataires', color: 'text-pink-600' },
    { id: 'immo-materiaux', label: 'Matériaux & Stock', icon: Package, href: '/dashboard/immobilier/materiaux', color: 'text-indigo-600' },
    { id: 'immo-vehicules', label: 'Machines & Équipements', icon: Wrench, href: '/dashboard/immobilier/vehicules', color: 'text-red-600' },
    { id: 'immo-documents', label: 'Documents Techniques', icon: FileArchive, href: '/dashboard/immobilier/documents', color: 'text-slate-600' },
    { id: 'immo-qualite', label: 'Qualité & Sécurité', icon: ShieldCheck, href: '/dashboard/immobilier/qualite-securite', color: 'text-gray-500' },
    { id: 'immo-risques', label: 'Risques', icon: AlertTriangle, href: '/dashboard/immobilier/risques', color: 'text-gray-500' },
    { id: 'immo-rapports', label: 'Rapports & Journal', icon: FileText, href: '/dashboard/immobilier/rapports-journal', color: 'text-cyan-600' },
    { id: 'immo-performance', label: 'Performance', icon: AreaChart, href: '/dashboard/immobilier/performance', color: 'text-teal-600' },
];

  const immoIngenieurMenuItems = [
    { id: 'immo-chantiers', label: 'Chantiers & Lots', icon: HardHat, href: '/dashboard/immobilier/projets-lots', color: 'text-yellow-500' },
    { id: 'immo-documents', label: 'Documents Techniques', icon: FileArchive, href: '/dashboard/immobilier/documents', color: 'text-slate-600' },
    { id: 'immo-qualite', label: 'Qualité & Sécurité', icon: ShieldCheck, href: '/dashboard/immobilier/qualite-securite', color: 'text-gray-500' },
    { id: 'immo-materiaux', label: 'Matériaux & Stock', icon: Package, href: '/dashboard/immobilier/materiaux', color: 'text-indigo-600' },
    { id: 'immo-fournisseurs', label: 'Fournisseurs', icon: Users2, href: '/dashboard/immobilier/fournisseurs', color: 'text-purple-600' },
    { id: 'immo-budget', label: 'Budget & Finances', icon: Banknote, href: '/dashboard/immobilier/budget-finances', color: 'text-green-500' },
    { id: 'immo-risques', label: 'Risques', icon: AlertTriangle, href: '/dashboard/immobilier/risques', color: 'text-gray-500' },
  ];

  const immoArchitecteMenuItems = [
    { id: 'immo-dashboard', label: 'Tableau de bord', icon: LayoutDashboard, href: '/dashboard/immobilier/dashboard', color: 'text-blue-600' },
    { id: 'immo-projets-lots', label: 'Projets & Lots', icon: HardHat, href: '/dashboard/immobilier/projets-lots', color: 'text-yellow-500' },
    { id: 'immo-documents', label: 'Plans & Documents', icon: FileArchive, href: '/dashboard/immobilier/documents', color: 'text-slate-600' },
  ];
  
  const immoProjetChantierMenuItems = [
    { id: 'immo-dashboard', label: 'Tableau de bord', icon: LayoutDashboard, href: '/dashboard/immobilier/dashboard', color: 'text-blue-600' },
    { id: 'immo-projets-lots', label: 'Projets & Lots', icon: HardHat, href: '/dashboard/immobilier/projets-lots', color: 'text-yellow-500' },
    { id: 'immo-planning', label: 'Planning & Tâches', icon: ListTodo, href: '/dashboard/immobilier/planning-taches', color: 'text-gray-500' },
    { id: 'immo-collaborateurs', label: 'Équipes Chantier', icon: Users, href: '/dashboard/immobilier/collaborateurs', color: 'text-green-600' },
    { id: 'immo-materiaux', label: 'Matériel & Stocks', icon: Package, href: '/dashboard/immobilier/materiaux', color: 'text-indigo-600' },
    { id: 'immo-budget', label: 'Budget & Dépenses', icon: Banknote, href: '/dashboard/immobilier/budget-finances', color: 'text-green-500' },
    { id: 'immo-documents', label: 'Documents Projet', icon: FileArchive, href: '/dashboard/immobilier/documents', color: 'text-slate-600' },
    { id: 'immo-rapports', label: 'Rapports Journaliers', icon: FileText, href: '/dashboard/immobilier/rapports-journal', color: 'text-cyan-600' },
  ];

  const immoChefProjetMenuItems = [
    { id: 'immo-projets-lots', label: 'Projets & Lots', icon: HardHat, href: '/dashboard/immobilier/projets-lots', color: 'text-yellow-500' },
    { id: 'immo-planning', label: 'Planning & Tâches', icon: ListTodo, href: '/dashboard/immobilier/planning-taches', color: 'text-gray-500' },
    { id: 'immo-budget', label: 'Budget & Dépenses', icon: Banknote, href: '/dashboard/immobilier/budget-finances', color: 'text-green-500' },
    { id: 'immo-fournisseurs', label: 'Fournisseurs', icon: Users2, href: '/dashboard/immobilier/fournisseurs', color: 'text-purple-600' },
    { id: 'immo-prestataires', label: 'Prestataires', icon: Handshake, href: '/dashboard/immobilier/prestataires', color: 'text-pink-600' },
    { id: 'immo-collaborateurs', label: 'Équipes Chantier', icon: Users, href: '/dashboard/immobilier/collaborateurs', color: 'text-green-600' },
    { id: 'immo-documents', label: 'Documents & Contrats', icon: FileArchive, href: '/dashboard/immobilier/documents', color: 'text-slate-600' },
    { id: 'immo-rapports', label: 'Rapports & KPIs', icon: FileText, href: '/dashboard/immobilier/rapports-journal', color: 'text-cyan-600' },
    { id: 'immo-performance', label: 'Performance', icon: AreaChart, href: '/dashboard/immobilier/performance', color: 'text-teal-600' },
  ];
  
  let menuItems = [...baseMenuItems];
  if (currentUser?.role === 'COLLABORATEUR') {
    menuItems.push(...collaboratorMenuItems);
  } else {
    menuItems.push(...managerAdminMenuItems);
  }

  const hasImmoAccess = ['ADMIN', 'MANAGER', 'AdminImmobilier', 'AgentTerrain', 'Fournisseur', 'Prestataire', 'Responsable Comptable / Contrôleur de Gestion', 'Responsable Achats', 'Gestionnaire Fournisseurs', 'Manager Finance et Comptabilité', 'Manager Technique', 'Responsable Projets & Chantiers', 'Chef de Projet Immobilier'].includes(currentUser.role) || currentUser.fonction === 'Ingénieur responsable Génie Civil' || currentUser.department === 'Architecte' || currentUser.department === 'Chef de Projet Immobilier';
  let immoMenuItems: any[] = [];
  if (currentUser) {
      if (['ADMIN', 'MANAGER', 'AdminImmobilier'].includes(currentUser.role)) {
          immoMenuItems = immoAdminMenuItems;
      } else if (currentUser.role === 'Responsable Projets & Chantiers') {
          immoMenuItems = immoProjetChantierMenuItems;
      } else if (currentUser.department === 'Chef de Projet Immobilier') {
          immoMenuItems = immoChefProjetMenuItems;
      } else if (currentUser.department === 'Architecte') {
          immoMenuItems = immoArchitecteMenuItems;
      } else if (currentUser.fonction === 'Ingénieur responsable Génie Civil') {
          immoMenuItems = immoIngenieurMenuItems;
      } else if (currentUser.role === 'Manager Technique') {
          immoMenuItems = immoTechMenuItems;
      } else if (currentUser.role === 'Manager Finance et Comptabilité') {
          immoMenuItems = immoFinancierMenuItems;
      } else if (currentUser.role === 'Responsable Comptable / Contrôleur de Gestion') {
          immoMenuItems = immoComptableMenuItems;
      } else if (currentUser.role === 'Responsable Achats') {
          immoMenuItems = immoAchatsMenuItems;
      } else if (currentUser.role === 'Gestionnaire Fournisseurs') {
          immoMenuItems = immoAchatsMenuItems;
      } else if (currentUser.role === 'AgentTerrain') {
          immoMenuItems = immoTerrainMenuItems;
      } else if (currentUser.role === 'Fournisseur') {
          immoMenuItems = immoFournisseurMenuItems;
      }
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-56 flex-col border-r bg-card sm:flex">
      <nav className="flex flex-col gap-1 px-2 sm:py-2">
        <Link
          href="/dashboard"
          className="group flex h-10 shrink-0 items-center justify-start gap-2 rounded-full text-lg font-semibold text-primary-foreground md:text-base mb-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Users className="h-4 w-4 transition-all group-hover:scale-110" />
          </div>
          <span className="font-headline text-foreground text-xs font-['Poppins']">YILYS</span>
        </Link>
        <div className="flex flex-col">
          {menuItems.map(item => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground",
                  isActive && "bg-accent text-accent-foreground font-semibold"
                )}
              >
                <item.icon className={cn("h-3.5 w-3.5", item.color)} />
                <span className="font-medium text-[11px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
        
        {hasImmoAccess && (
          <Accordion type="single" collapsible className="w-full mt-2">
              <AccordionItem value="immo" className="border-b-0">
                  <AccordionTrigger className={cn(
                      "flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground hover:no-underline",
                      pathname.startsWith('/dashboard/immobilier') && "bg-accent text-accent-foreground font-semibold"
                  )}>
                      <div className='flex items-center gap-2'>
                        <Building className="h-3.5 w-3.5 text-orange-500" />
                        <span className="font-bold text-[11px] text-blue-600">Gestion Immo</span>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-4 pb-1 pt-1">
                      <nav className="flex flex-col gap-1">
                          {immoMenuItems.map(item => {
                              const isActive = pathname === item.href;
                              return (
                                  <Link
                                      key={item.id}
                                      href={item.href}
                                      className={cn(
                                          "flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground",
                                          isActive && "bg-accent text-accent-foreground font-semibold"
                                      )}
                                  >
                                      <item.icon className={cn("h-3.5 w-3.5", item.color)} />
                                      <span className="font-medium text-[11px]">{item.label}</span>
                                  </Link>
                              );
                          })}
                      </nav>
                  </AccordionContent>
              </AccordionItem>
          </Accordion>
        )}

      </nav>
    </aside>
  );
}
