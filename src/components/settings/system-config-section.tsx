
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Users, Briefcase, Clock, Bell, BarChart, Lock, Settings } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";

export function SystemConfigSection() {

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-sm">Configuration Système</CardTitle>
                <CardDescription className="text-xs">Gérez les paramètres liés à votre périmètre d'action en tant que manager.</CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="projects">
                    <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mb-6 h-auto text-xs">
                        <TabsTrigger value="projects" className="text-[11px] h-8"><Briefcase className="w-3 h-3 mr-1.5"/>Projets</TabsTrigger>
                        <TabsTrigger value="schedule" className="text-[11px] h-8"><Clock className="w-3 h-3 mr-1.5"/>Planning</TabsTrigger>
                        <TabsTrigger value="notifications" className="text-[11px] h-8"><Bell className="w-3 h-3 mr-1.5"/>Alertes</TabsTrigger>
                        <TabsTrigger value="reports" className="text-[11px] h-8"><BarChart className="w-3 h-3 mr-1.5"/>Rapports</TabsTrigger>
                        <TabsTrigger value="access" className="text-[11px] h-8"><Lock className="w-3 h-3 mr-1.5"/>Accès</TabsTrigger>
                        <TabsTrigger value="workflow" className="text-[11px] h-8"><Settings className="w-3 h-3 mr-1.5"/>Workflow</TabsTrigger>
                    </TabsList>

                    <TabsContent value="projects">
                        <Card>
                            <Accordion type="single" collapsible>
                                <AccordionItem value="item-1">
                                    <AccordionTrigger className="p-6">
                                        <div className="text-left">
                                            <CardTitle className="text-xs">Paramètres des tâches et projets</CardTitle>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <CardContent className="space-y-4 pt-2">
                                            <div className="space-y-2">
                                                <Label className="text-[11px]">Priorités des tâches</Label>
                                                <p className="text-[10px] text-muted-foreground">Ajoutez ou modifiez les niveaux de priorité.</p>
                                                <div className="flex gap-2 items-center">
                                                    <Input defaultValue="Haute, Moyenne, Basse, Urgente" className="h-8 text-xs"/>
                                                    <Button size="sm" className="text-[11px]"><span className="text-white">Sauvegarder</span></Button>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between p-3 border rounded-md">
                                                <div>
                                                    <Label className="text-[11px]">Assignation automatique</Label>
                                                    <p className="text-[10px] text-muted-foreground">Assigner les nouvelles tâches au membre le moins chargé.</p>
                                                </div>
                                                <Switch />
                                            </div>
                                        </CardContent>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </Card>
                    </TabsContent>
                    
                    <TabsContent value="schedule">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-xs">Horaires et planning</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                     <div className="space-y-2">
                                        <Label className="text-[11px]">Heure de début</Label>
                                        <Input type="time" defaultValue="09:00" className="h-8 text-xs"/>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[11px]">Heure de fin</Label>
                                        <Input type="time" defaultValue="17:00" className="h-8 text-xs"/>
                                    </div>
                                </div>
                                <Button size="sm" className="text-xs"><span className="text-white">Sauvegarder les horaires</span></Button>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="notifications">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-xs">Paramètres de communication</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 text-xs">
                                <div className="flex items-start space-x-2">
                                    <Checkbox id="notif-retard" defaultChecked />
                                    <div className="grid gap-1.5 leading-none">
                                        <label htmlFor="notif-retard" className="font-medium text-[11px]">Alerte de retard de tâche</label>
                                        <p className="text-muted-foreground text-[10px]">Recevoir une alerte si une tâche dépasse son échéance.</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-2">
                                    <Checkbox id="notif-projet" />
                                     <div className="grid gap-1.5 leading-none">
                                        <label htmlFor="notif-projet" className="font-medium text-[11px]">Rapport de projet hebdomadaire</label>
                                        <p className="text-muted-foreground text-[10px]">Recevoir un résumé de l'avancement des projets chaque lundi.</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                     <TabsContent value="reports">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-xs">Rapports et tableaux de bord</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label className="text-[11px]">Indicateurs de performance clés (KPIs)</Label>
                                    <p className="text-muted-foreground mb-2 text-[10px]">Sélectionnez les KPIs à afficher sur votre tableau de bord.</p>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="flex items-center space-x-2"><Checkbox defaultChecked/> <Label className="text-[11px]">Taux de complétion</Label></div>
                                        <div className="flex items-center space-x-2"><Checkbox defaultChecked/> <Label className="text-[11px]">Heures travaillées</Label></div>
                                        <div className="flex items-center space-x-2"><Checkbox /> <Label className="text-[11px]">Budget consommé</Label></div>
                                        <div className="flex items-center space-x-2"><Checkbox /> <Label className="text-[11px]">Satisfaction client</Label></div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="access">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-xs">Gestion des accès</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                     <Label className="text-[11px]">Accès de Jean Dupont</Label>
                                     <Select>
                                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Définir le rôle"/></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="collaborateur" className="text-xs">Collaborateur</SelectItem>
                                            <SelectItem value="chef-projet" className="text-xs">Chef de projet</SelectItem>
                                            <SelectItem value="lecteur" className="text-xs">Lecteur seul</SelectItem>
                                        </SelectContent>
                                     </Select>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    
                    <TabsContent value="workflow">
                         <Card>
                            <CardHeader>
                                <CardTitle className="text-xs">Paramètres de workflow</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                               <div className="flex items-center justify-between p-3 border rounded-md">
                                    <div>
                                        <Label className="text-[11px]">Validation automatique des tâches</Label>
                                        <p className="text-muted-foreground text-[10px]">Si une tâche est "Terminée" par le collaborateur, la valider automatiquement.</p>
                                    </div>
                                    <Switch />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
