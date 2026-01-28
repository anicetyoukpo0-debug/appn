'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useAuth } from '@/components/auth/auth-provider';
import { chantiers as allChantiers, depenses as allDepenses } from '@/lib/data';
import type { Chantier, Depense, DepenseCategory } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ArrowLeft, Plus, TrendingDown, TrendingUp, DollarSign, Wallet } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(value);
};

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  return format(parseISO(dateString), 'dd MMM yyyy', { locale: fr });
};

const depenseCategories: DepenseCategory[] = ['Matériaux', 'Main d\'œuvre', 'Sous-traitants', 'Location', 'Autre'];

const initialNewDepenseState: Omit<Depense, 'id' | 'chantierId'> = {
    date: new Date().toISOString().split('T')[0],
    description: '',
    categorie: 'Matériaux',
    montant: 0,
};

export default function BudgetFinancesPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  if (!currentUser) return null;

  const [chantiers, setChantiers] = useState<Chantier[]>(allChantiers);
  const [depenses, setDepenses] = useState<Depense[]>(allDepenses);
  const [selectedChantierId, setSelectedChantierId] = useState(chantiers[0]?.id || 0);
  const [isNewDepenseOpen, setIsNewDepenseOpen] = useState(false);
  const [newDepense, setNewDepense] = useState(initialNewDepenseState);
  const { toast } = useToast();

  const selectedChantier = useMemo(
    () => chantiers.find((c) => c.id === selectedChantierId),
    [chantiers, selectedChantierId]
  );

  const chantierDepenses = useMemo(
    () => depenses.filter((d) => d.chantierId === selectedChantierId),
    [depenses, selectedChantierId]
  );
  
  const totalDepenses = useMemo(() => chantierDepenses.reduce((sum, d) => sum + d.montant, 0), [chantierDepenses]);

  const executionRate = useMemo(() => {
    if (!selectedChantier || selectedChantier.budget === 0) return 0;
    return (totalDepenses / selectedChantier.budget) * 100;
  }, [selectedChantier, totalDepenses]);

  const budgetData = useMemo(() => {
    if (!selectedChantier) return [];
    return [
      {
        name: selectedChantier.nom,
        Budget: selectedChantier.budget,
        Dépenses: totalDepenses,
      },
    ];
  }, [selectedChantier, totalDepenses]);

  const handleAddDepense = () => {
      if (!newDepense.description || newDepense.montant <= 0) {
          toast({
              variant: 'destructive',
              title: 'Données invalides',
              description: 'Veuillez saisir une description et un montant valide.',
          });
          return;
      }
      const newDepenseData: Depense = {
          id: Date.now(),
          chantierId: selectedChantierId,
          ...newDepense
      };
      setDepenses(prev => [newDepenseData, ...prev]);
      toast({
          title: 'Dépense ajoutée',
          description: `La dépense de ${formatCurrency(newDepense.montant)} a été enregistrée.`,
      });
      setIsNewDepenseOpen(false);
      setNewDepense(initialNewDepenseState);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <Button variant="ghost" size="sm" className="mb-2 h-auto p-1 -ml-1 text-xs" onClick={() => router.back()}>
              <ArrowLeft size={14} className="mr-2" /> Retour
            </Button>
            <CardTitle className="font-headline text-lg text-black dark:text-white">
              Suivi Budgétaire & Financier
            </CardTitle>
            <CardDescription>
              Analysez les coûts et la performance financière de vos chantiers.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Select
              value={String(selectedChantierId)}
              onValueChange={(value) => setSelectedChantierId(Number(value))}
            >
              <SelectTrigger className="w-full sm:w-[280px]">
                <SelectValue placeholder="Sélectionner un chantier" />
              </SelectTrigger>
              <SelectContent>
                {chantiers.map((chantier) => (
                  <SelectItem key={chantier.id} value={String(chantier.id)}>
                    {chantier.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Dialog open={isNewDepenseOpen} onOpenChange={setIsNewDepenseOpen}>
                <DialogTrigger asChild>
                    <Button size="sm" className="text-xs h-9">
                        <Plus size={14} className="mr-2" /> <span className="text-white">Nouvelle dépense</span>
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Enregistrer une dépense</DialogTitle>
                        <DialogDescription>Pour le chantier: {selectedChantier?.nom}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-1">
                            <Label htmlFor="desc">Description</Label>
                            <Input id="desc" value={newDepense.description} onChange={(e) => setNewDepense({...newDepense, description: e.target.value})} />
                        </div>
                         <div className="space-y-1">
                            <Label htmlFor="cat">Catégorie</Label>
                            <Select value={newDepense.categorie} onValueChange={(v: DepenseCategory) => setNewDepense({...newDepense, categorie: v})}>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    {depenseCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label htmlFor="montant">Montant (XOF)</Label>
                                <Input id="montant" type="number" value={newDepense.montant} onChange={(e) => setNewDepense({...newDepense, montant: Number(e.target.value)})} />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="date">Date</Label>
                                <Input id="date" type="date" value={newDepense.date} onChange={(e) => setNewDepense({...newDepense, date: e.target.value})} />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleAddDepense}><span className="text-white">Ajouter</span></Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
            {selectedChantier ? (
                <div className="space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Card>
                            <CardHeader className="pb-2 flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Budget Total</CardTitle><DollarSign className="h-4 w-4 text-muted-foreground"/></CardHeader>
                            <CardContent><div className="text-2xl font-bold">{formatCurrency(selectedChantier.budget)}</div></CardContent>
                        </Card>
                         <Card>
                            <CardHeader className="pb-2 flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Dépenses Totales</CardTitle><TrendingDown className="h-4 w-4 text-red-500"/></CardHeader>
                            <CardContent><div className="text-2xl font-bold text-red-600">{formatCurrency(totalDepenses)}</div></CardContent>
                        </Card>
                         <Card>
                            <CardHeader className="pb-2 flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Solde Restant</CardTitle><Wallet className="h-4 w-4 text-green-500"/></CardHeader>
                            <CardContent><div className="text-2xl font-bold text-green-600">{formatCurrency(selectedChantier.budget - totalDepenses)}</div></CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2 flex-row items-center justify-between"><CardTitle className="text-sm font-medium">Taux d'exécution</CardTitle><TrendingUp className="h-4 w-4 text-blue-500"/></CardHeader>
                            <CardContent><div className="text-2xl font-bold">{executionRate.toFixed(1)}%</div></CardContent>
                        </Card>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <Card>
                            <CardHeader><CardTitle className="text-sm">Budget vs Dépenses</CardTitle></CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={budgetData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" tick={false}/>
                                        <YAxis tickFormatter={(val) => `${val / 1000000}M`} />
                                        <Tooltip formatter={(value:number) => formatCurrency(value)} />
                                        <Legend />
                                        <Bar dataKey="Budget" fill="hsl(var(--chart-2))" />
                                        <Bar dataKey="Dépenses" fill="hsl(var(--destructive))" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader><CardTitle className="text-sm">Dernières Dépenses</CardTitle></CardHeader>
                            <CardContent>
                                <ScrollArea className="h-[300px]">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Description</TableHead>
                                                <TableHead className="text-right">Montant</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {chantierDepenses.map(depense => (
                                                <TableRow key={depense.id}>
                                                    <TableCell className="text-xs">{formatDate(depense.date)}</TableCell>
                                                    <TableCell>
                                                        <div className="font-medium text-xs">{depense.description}</div>
                                                        <div className="text-muted-foreground text-xs">{depense.categorie}</div>
                                                    </TableCell>
                                                    <TableCell className="text-right text-xs font-mono">{formatCurrency(depense.montant)}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            ) : (
                <div className="text-center py-20 text-muted-foreground">Sélectionnez un chantier pour voir les données financières.</div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
