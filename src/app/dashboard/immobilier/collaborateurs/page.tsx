
'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { chantiers as allChantiers, users as allUsers, timeEntries as allTimeEntries } from '@/lib/data';
import type { Chantier, User, TimeEntry, Department, Grade } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, UserCheck, UserX, Clock, Wrench, Calendar, Award, Mail, Phone, Briefcase, MessageSquare as MessageSquareIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { startOfWeek, isWithinInterval, parseISO } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RoleBadge } from '@/components/shared/role-badge';

const calculateWeeklyHours = (userId: number, timeEntries: TimeEntry[]) => {
    const now = new Date();
    const startOfCurrentWeek = startOfWeek(now, { weekStartsOn: 1 });
    const weeklyEntries = timeEntries.filter(entry => 
        entry.userId === userId && 
        isWithinInterval(parseISO(entry.date), { start: startOfCurrentWeek, end: now })
    );
    const weeklyTotal = weeklyEntries.reduce((sum, entry) => sum + entry.totalHours, 0);
    return weeklyTotal.toFixed(1);
};

// This is a simplified hierarchy for grouping.
const departmentHierarchy: Record<string, Department[]> = {
    'Direction Technique & Ingénierie': ['Responsable Technique', 'Ingénieur Génie Civil', 'Architecte', 'Responsable Architecte'],
    'Direction Immobilière': ['Directeur Immobilier', 'Responsable Projets & Chantiers', 'Chef de Projet Immobilier', 'Conducteur de Travaux immobilier'],
    'Direction Administrative & Financière': ['Responsable Administratif & Financier', 'Responsable Comptable / Contrôleur de Gestion', 'Direction des Achats & Fournisseurs'],
    'Direction des Achats & Fournisseurs': ['Responsable Achats', 'Gestionnaire Fournisseurs'],
};

const getAllSubDepartments = (dept: Department, hierarchy: Record<string, Department[]>): Department[] => {
    const subDepts = hierarchy[dept] || [];
    return [
        dept,
        ...subDepts.flatMap(sub => getAllSubDepartments(sub, hierarchy))
    ];
};

const immoRootDepartments: Department[] = ['Direction Immobilière', 'Direction Technique & Ingénierie', 'Direction Administrative & Financière'];

const immoDepartments: Department[] = [...new Set(immoRootDepartments.flatMap(root => getAllSubDepartments(root, departmentHierarchy)))];


export default function CollaborateursPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  if (!currentUser) return null;

  const [selectedChantierId, setSelectedChantierId] = useState<number | 'all'>('all');
  const [selectedMember, setSelectedMember] = useState<User | null>(null);

  const selectedChantier = useMemo(
    () => allChantiers.find((c) => c.id === selectedChantierId),
    [selectedChantierId]
  );
  
  const teamMembers = useMemo(() => {
    if (selectedChantierId === 'all') {
      return allUsers.filter(user => user.department && immoDepartments.includes(user.department as Department));
    }
    if (!selectedChantier) return [];
    return allUsers.filter(user => selectedChantier.members.includes(user.id));
  }, [selectedChantier, selectedChantierId]);

  const membersByDepartment = useMemo(() => {
      if (selectedChantierId !== 'all') return null;

      const gradeOrder: Grade[] = ['Cadre', 'Agent de maîtrise', 'Agent'];
      
      const hierarchyOrder: Department[] = [
        'Direction Immobilière',
        'Responsable Projets & Chantiers',
        'Chef de Projet Immobilier',
        'Conducteur de Travaux immobilier',
        'Direction Technique & Ingénierie',
        'Responsable Technique',
        'Ingénieur Génie Civil',
        'Architecte',
        'Responsable Architecte',
        'Direction Administrative & Financière',
        'Responsable Administratif & Financier',
        'Responsable Comptable / Contrôleur de Gestion',
        'Direction des Achats & Fournisseurs',
        'Responsable Achats',
        'Gestionnaire Fournisseurs',
      ];
      
      const grouped = teamMembers.reduce((acc, user) => {
          const department = user.department || 'Sans département';
          if (!acc[department]) {
              acc[department] = [];
          }
          acc[department].push(user);
          return acc;
      }, {} as Record<string, User[]>);

      // Sort members within each department by grade
      for (const department in grouped) {
          grouped[department].sort((a, b) => {
              const gradeA = a.grade || 'Agent';
              const gradeB = b.grade || 'Agent';
              return gradeOrder.indexOf(gradeA) - gradeOrder.indexOf(gradeB);
          });
      }

      // Sort departments based on the hierarchy order
      const sortedDepartments = Object.keys(grouped).sort((a, b) => {
          const indexA = hierarchyOrder.indexOf(a as Department);
          const indexB = hierarchyOrder.indexOf(b as Department);
          if (indexA === -1) return 1;
          if (indexB === -1) return -1;
          return indexA - indexB;
      });

      const sortedGrouped: Record<string, User[]> = {};
      for (const dept of sortedDepartments) {
          sortedGrouped[dept] = grouped[dept];
      }
      return sortedGrouped;

  }, [teamMembers, selectedChantierId]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
              <ArrowLeft size={14} className="mr-2" /> Retour
            </Button>
            <CardTitle className="font-headline text-lg text-black dark:text-white">
              Equipe immobilière
            </CardTitle>
            <CardDescription>
              Suivi des équipes, des présences et des compétences par chantier.
            </CardDescription>
          </div>
          <Select
            value={String(selectedChantierId)}
            onValueChange={(value) => setSelectedChantierId(value === 'all' ? 'all' : Number(value))}
          >
            <SelectTrigger className="w-full sm:w-[280px]">
              <SelectValue placeholder="Sélectionner un chantier" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les collaborateurs Immo</SelectItem>
              {allChantiers.map((chantier) => (
                <SelectItem key={chantier.id} value={String(chantier.id)}>
                  {chantier.nom}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
            {selectedChantierId === 'all' && membersByDepartment ? (
                 <div className="space-y-8">
                    {Object.entries(membersByDepartment).map(([department, members]) => (
                         <div key={department}>
                            <h3 className={`font-semibold mb-4 border-b pb-2 ${immoRootDepartments.includes(department as Department) ? 'text-xl' : 'text-base'}`}>{department}</h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {members.map(member => (
                                    <Card 
                                        key={member.id} 
                                        className="flex flex-col cursor-pointer hover:shadow-lg transition-shadow duration-300"
                                        onClick={() => setSelectedMember(member)}
                                    >
                                        <CardHeader className="flex-grow">
                                           <div className="flex flex-col items-center text-center">
                                                <Avatar className="h-20 w-20 mb-4">
                                                    <AvatarImage src={member.avatarUrl} />
                                                    <AvatarFallback className="text-3xl">{member.avatar}</AvatarFallback>
                                                </Avatar>
                                                <CardTitle className="text-base">{member.name}</CardTitle>
                                                <CardDescription className="text-xs">{member.fonction}</CardDescription>
                                           </div>
                                        </CardHeader>
                                        <CardFooter className="flex justify-center">
                                            <Badge variant={member.present ? "default" : "destructive"} className={member.present ? "bg-green-500/20 text-green-700" : "bg-red-500/20 text-red-700"}>
                                                {member.present ? <UserCheck className="h-3 w-3 mr-1.5"/> : <UserX className="h-3 w-3 mr-1.5"/>}
                                                {member.present ? 'Présent' : 'Absent'}
                                            </Badge>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))}
                 </div>
            ) : teamMembers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {teamMembers.map(member => (
                        <Card 
                            key={member.id} 
                            className="flex flex-col cursor-pointer hover:shadow-lg transition-shadow duration-300"
                            onClick={() => setSelectedMember(member)}
                        >
                            <CardHeader className="flex-grow">
                               <div className="flex flex-col items-center text-center">
                                    <Avatar className="h-20 w-20 mb-4">
                                        <AvatarImage src={member.avatarUrl} />
                                        <AvatarFallback className="text-3xl">{member.avatar}</AvatarFallback>
                                    </Avatar>
                                    <CardTitle className="text-base">{member.name}</CardTitle>
                                    <CardDescription className="text-xs">{member.fonction}</CardDescription>
                               </div>
                            </CardHeader>
                            <CardFooter className="flex justify-center">
                                <Badge variant={member.present ? "default" : "destructive"} className={member.present ? "bg-green-500/20 text-green-700" : "bg-red-500/20 text-red-700"}>
                                    {member.present ? <UserCheck className="h-3 w-3 mr-1.5"/> : <UserX className="h-3 w-3 mr-1.5"/>}
                                    {member.present ? 'Présent' : 'Absent'}
                                </Badge>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                 <div className="text-center py-20 text-muted-foreground">Sélectionnez un chantier pour voir les équipes.</div>
            )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedMember} onOpenChange={(open) => !open && setSelectedMember(null)}>
        <DialogContent className="sm:max-w-lg">
            {selectedMember && (
                <>
                <DialogHeader className="text-center items-center pt-4">
                    <Avatar className="h-24 w-24 mb-2">
                        <AvatarImage src={selectedMember.avatarUrl} />
                        <AvatarFallback className="text-4xl">{selectedMember.avatar}</AvatarFallback>
                    </Avatar>
                    <DialogTitle className="text-xl">{selectedMember.name}</DialogTitle>
                    <DialogDescription>{selectedMember.fonction}</DialogDescription>
                    <div className="flex gap-2 pt-2">
                        <Button asChild size="sm" variant="outline" className="text-xs h-7">
                            <a href={`mailto:${selectedMember.email}`}><Mail className="h-3 w-3 mr-2"/>Email</a>
                        </Button>
                        <Button asChild size="sm" variant="outline" className="text-xs h-7">
                             <a href={`tel:${selectedMember.contact}`}><Phone className="h-3 w-3 mr-2"/>Appeler</a>
                        </Button>
                         <Button asChild size="sm" variant="outline" className="text-xs h-7">
                             <Link href="/dashboard/messagerie"><MessageSquareIcon className="h-3 w-3 mr-2"/>Message</Link>
                        </Button>
                    </div>
                </DialogHeader>
                <ScrollArea className="max-h-[60vh]">
                <div className="p-6 space-y-6">
                    <div className="space-y-2">
                        <h4 className="text-xs font-semibold uppercase text-muted-foreground">Informations</h4>
                        <div className="p-3 bg-muted/50 rounded-lg text-xs space-y-2">
                             <div className="flex justify-between"><span>Département:</span> <span className="font-medium">{selectedMember.department}</span></div>
                             <div className="flex justify-between items-center"><span>Rôle:</span> <RoleBadge role={selectedMember.role} /></div>
                             <div className="flex justify-between"><span>Statut:</span> <Badge variant={selectedMember.present ? "default" : "destructive"} className={selectedMember.present ? "bg-green-500/20 text-green-700" : "bg-red-500/20 text-red-700"}>{selectedMember.present ? 'Présent' : 'Absent'}</Badge></div>
                        </div>
                    </div>
                     {selectedMember.responsabilites && selectedMember.responsabilites.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground"><Briefcase className="h-3 w-3"/> Responsabilités</h4>
                            <ul className="list-disc list-inside space-y-1 text-xs p-3 bg-muted/50 rounded-lg">
                                {selectedMember.responsabilites.map((resp, index) => <li key={index}>{resp}</li>)}
                            </ul>
                        </div>
                    )}
                    <div className="space-y-2">
                        <h4 className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground"><Clock className="h-3 w-3"/>Activité récente</h4>
                        <div className="p-3 bg-muted/50 rounded-lg text-xs">
                             <div className="flex justify-between"><span>Heures (cette semaine):</span> <span className="font-medium">{calculateWeeklyHours(selectedMember.id, allTimeEntries)}h</span></div>
                        </div>
                    </div>
                     {selectedMember.competences && selectedMember.competences.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground"><Wrench className="h-3 w-3"/> Compétences</h4>
                            <div className="flex flex-wrap gap-1.5">
                                {selectedMember.competences.map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                            </div>
                        </div>
                    )}
                    {selectedMember.certifications && selectedMember.certifications.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground"><Award className="h-3 w-3"/> Certifications</h4>
                            <div className="flex flex-wrap gap-1.5">
                                {selectedMember.certifications.map(cert => <Badge key={cert} variant="outline" className="border-amber-500/50 text-amber-600">{cert}</Badge>)}
                            </div>
                        </div>
                    )}
                </div>
                </ScrollArea>
                <CardFooter>
                    <Button asChild variant="outline" size="sm" className="w-full text-xs">
                        <Link href="/dashboard/immobilier/planning-taches">Voir le planning complet</Link>
                    </Button>
                </CardFooter>
                </>
            )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
