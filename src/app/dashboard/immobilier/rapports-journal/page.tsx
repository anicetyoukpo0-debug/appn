'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { chantiers as allChantiers, users as allUsers, dailyReports as initialDailyReports } from '@/lib/data';
import type { Chantier, User, DailyReport } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, FileDown, BookOpen, Image as ImageIcon, Percent, MessageSquare } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
        // Format to 'Mercredi 15 Février 2026'
        return format(parseISO(dateString), 'EEEE d MMMM yyyy', { locale: fr });
    } catch (error) {
        return dateString;
    }
};

const initialNewReportState: Omit<DailyReport, 'id' | 'chantierId' | 'authorId' | 'photos'> = {
    date: new Date().toISOString().split('T')[0],
    notes: '',
    progressToday: 0,
};

export default function RapportsJournalPage() {
    const { currentUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    if (!currentUser) return null;

    const [dailyReports, setDailyReports] = useState<DailyReport[]>(initialDailyReports);
    const [selectedChantierId, setSelectedChantierId] = useState<number>(allChantiers[0]?.id || 0);
    const [isNewReportOpen, setIsNewReportOpen] = useState(false);
    const [newReport, setNewReport] = useState(initialNewReportState);
    const [newReportPhotos, setNewReportPhotos] = useState<File[]>([]);

    const filteredReports = useMemo(() => {
        return dailyReports
            .filter(report => report.chantierId === selectedChantierId)
            .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
    }, [dailyReports, selectedChantierId]);

    const handleCreateReport = () => {
        if (!newReport.notes || newReport.progressToday <= 0) {
            toast({
                variant: 'destructive',
                title: 'Champs manquants',
                description: 'Veuillez saisir des notes et un pourcentage d\'avancement.',
            });
            return;
        }

        const newReportData: DailyReport = {
            id: Date.now(),
            chantierId: selectedChantierId,
            authorId: currentUser.id,
            ...newReport,
            photos: newReportPhotos.map(file => ({
                url: URL.createObjectURL(file), // For demo purposes
                label: file.name
            })),
        };

        setDailyReports(prev => [newReportData, ...prev]);
        toast({ title: 'Rapport créé', description: `Le journal du ${formatDate(newReport.date)} a été enregistré.` });
        setIsNewReportOpen(false);
        setNewReport(initialNewReportState);
        setNewReportPhotos([]);
    };
    
    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setNewReportPhotos(Array.from(e.target.files));
        }
    };

    const handleExport = () => {
        toast({
            title: 'Exportation en cours (simulation)',
            description: 'La génération du fichier PDF/Excel a commencé.',
        });
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
                            <ArrowLeft size={14} className="mr-2" /> Retour
                        </Button>
                        <CardTitle className="font-headline text-lg text-black dark:text-white">
                            Journal de Chantier & Rapports
                        </CardTitle>
                        <CardDescription>
                            Suivez l'avancement quotidien et consultez l'historique de vos chantiers.
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        <Select
                            value={String(selectedChantierId)}
                            onValueChange={(value) => setSelectedChantierId(Number(value))}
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
                        <Button onClick={handleExport} variant="outline" size="sm" className="h-9"><FileDown className="h-4 w-4 mr-2"/> Exporter</Button>
                         <Dialog open={isNewReportOpen} onOpenChange={setIsNewReportOpen}>
                            <DialogTrigger asChild>
                                <Button size="sm" className="h-9">
                                    <Plus size={14} className="mr-2" /> <span className="text-white">Nouveau rapport</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-lg">
                                <DialogHeader>
                                    <DialogTitle>Rédiger le rapport du jour</DialogTitle>
                                    <DialogDescription>Pour le chantier: {allChantiers.find(c => c.id === selectedChantierId)?.nom}</DialogDescription>
                                </DialogHeader>
                                <ScrollArea className="max-h-[70vh] pr-4">
                                <div className="space-y-4 py-4">
                                    <div className="space-y-1">
                                        <Label htmlFor="date">Date du rapport</Label>
                                        <Input id="date" type="date" value={newReport.date} onChange={(e) => setNewReport({...newReport, date: e.target.value})} />
                                    </div>
                                    <div className="space-y-1">
                                        <Label htmlFor="notes">Notes et observations de la journée</Label>
                                        <Textarea id="notes" value={newReport.notes} onChange={(e) => setNewReport({...newReport, notes: e.target.value})} placeholder="Météo, effectifs, événements marquants, problèmes rencontrés..." rows={6}/>
                                    </div>
                                     <div className="space-y-1">
                                        <Label htmlFor="progress">Avancement réalisé (%)</Label>
                                        <Input id="progress" type="number" value={newReport.progressToday} onChange={(e) => setNewReport({...newReport, progressToday: Number(e.target.value)})} placeholder="Ex: 5 pour 5%"/>
                                    </div>
                                     <div className="space-y-1">
                                        <Label htmlFor="photos">Photos (avant/après, détails...)</Label>
                                        <Input id="photos" type="file" multiple onChange={handlePhotoChange} />
                                    </div>
                                    {newReportPhotos.length > 0 && (
                                        <div className="text-xs text-muted-foreground">
                                            {newReportPhotos.length} photo(s) sélectionnée(s).
                                        </div>
                                    )}
                                </div>
                                </ScrollArea>
                                <DialogFooter>
                                    <Button onClick={handleCreateReport}><span className="text-white">Enregistrer le rapport</span></Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                <CardContent>
                    {filteredReports.length > 0 ? (
                        <div className="space-y-6">
                            {filteredReports.map(report => {
                                const author = allUsers.find(u => u.id === report.authorId);
                                return (
                                <Card key={report.id} className="bg-muted/50">
                                    <CardHeader>
                                        <CardTitle className="text-base flex items-center justify-between">
                                            <span>Journal du {formatDate(report.date)}</span>
                                            {author && <span className="text-xs font-normal text-muted-foreground">Rédigé par {author.name}</span>}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-center gap-6 text-sm">
                                            <div className="flex items-center gap-2 text-primary">
                                                <Percent className="h-4 w-4" />
                                                <strong>Avancement du jour: {report.progressToday}%</strong>
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="flex items-center gap-2 text-sm font-semibold mb-2"><MessageSquare className="h-4 w-4"/>Notes</h4>
                                            <p className="text-sm whitespace-pre-wrap p-4 bg-background rounded-md">{report.notes}</p>
                                        </div>
                                        {report.photos.length > 0 && (
                                            <div>
                                                <h4 className="flex items-center gap-2 text-sm font-semibold mb-2"><ImageIcon className="h-4 w-4"/>Photos</h4>
                                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                                    {report.photos.map((photo, index) => (
                                                        <div key={index} className="relative aspect-video rounded-md overflow-hidden group">
                                                            <Image src={photo.url} alt={photo.label} fill objectFit="cover" data-ai-hint="construction site"/>
                                                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-1 text-xs truncate">
                                                                {photo.label}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            )})}
                        </div>
                    ) : (
                        <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-lg">
                            <BookOpen className="mx-auto h-12 w-12 text-gray-400"/>
                            <h3 className="mt-2 text-sm font-medium text-foreground">Aucun rapport pour ce chantier</h3>
                            <p className="mt-1 text-sm text-muted-foreground">Cliquez sur "Nouveau rapport" pour commencer.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
