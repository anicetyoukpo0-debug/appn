
'use client';

import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { getFilteredData, users as allUsers, timeEntries as allTimeEntries } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReportCharts } from "@/components/dashboard/reports/report-charts";
import { format, startOfWeek, startOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { TimeEntry, User } from "@/lib/types";

// Simple check for work days (Mon-Fri)
const isWorkDay = (date: Date) => {
    const day = date.getDay();
    return day >= 1 && day <= 5;
};

// Calculate expected work hours for the current week and month
const getExpectedHours = () => {
    const now = new Date();
    const startOfCurrentWeek = startOfWeek(now, { weekStartsOn: 1 });
    const startOfCurrentMonth = startOfMonth(now);
    
    const daysInWeek = eachDayOfInterval({ start: startOfCurrentWeek, end: now });
    const daysInMonth = eachDayOfInterval({ start: startOfCurrentMonth, end: now });

    const expectedWeekly = daysInWeek.filter(isWorkDay).length * 8;
    const expectedMonthly = daysInMonth.filter(isWorkDay).length * 8;
    
    return { expectedWeekly, expectedMonthly };
};

const formatHours = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
};
const formatDate = (date: string) => format(parseISO(date), 'dd/MM/yyyy', { locale: fr });


export default function ReportsPage() {
    const { currentUser } = useAuth();
    
    if (!currentUser) return null;

    const { users, timeEntries, projects, tasks } = getFilteredData(currentUser);
    const { expectedWeekly, expectedMonthly } = getExpectedHours();
    const today = new Date();

    const [selectedUser, setSelectedUser] = useState<(User & { timeEntries: TimeEntry[] }) | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    const attendanceData = users.map(user => {
        const userTimeEntries = allTimeEntries.filter(entry => entry.userId === user.id);
        
        const now = new Date();
        const weeklyEntries = userTimeEntries.filter(entry => 
            new Date(entry.date) >= startOfWeek(now, { weekStartsOn: 1 })
        );
        const monthlyEntries = userTimeEntries.filter(entry => 
            new Date(entry.date).getMonth() === now.getMonth() && new Date(entry.date).getFullYear() === now.getFullYear()
        );
        
        const weeklyTotal = weeklyEntries.reduce((sum, entry) => sum + entry.totalHours, 0);
        const monthlyTotal = monthlyEntries.reduce((sum, entry) => sum + entry.totalHours, 0);

        const hasWorkedToday = userTimeEntries.some(entry => isSameDay(new Date(entry.date), today));
        const isAbsent = isWorkDay(today) && !hasWorkedToday;

        return {
            id: user.id,
            name: user.name,
            avatar: user.avatar,
            weeklyTotal: weeklyTotal,
            monthlyTotal: monthlyTotal,
            isAbsent,
        };
    });

    const handleViewDetails = (userId: number) => {
        const user = allUsers.find(u => u.id === userId);
        if (user) {
            const userTimeEntries = allTimeEntries
                .filter(entry => entry.userId === userId)
                .filter(entry => new Date(entry.date).getMonth() === new Date().getMonth())
                .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
            
            setSelectedUser({ ...user, timeEntries: userTimeEntries });
            setIsDetailOpen(true);
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-lg">Rapports</CardTitle>
                </CardHeader>
            </Card>

            <ReportCharts projects={projects} tasks={tasks} timeEntries={timeEntries} />

            <Card>
                <CardHeader>
                    <CardTitle className="text-sm">Assiduité des employés</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="text-xs">Employé</TableHead>
                                <TableHead className="text-xs">Total Hebdomadaire</TableHead>
                                <TableHead className="text-xs">Total Mensuel</TableHead>
                                <TableHead className="text-xs">Statut Aujourd'hui</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {attendanceData.map(user => (
                                <TableRow 
                                    key={user.id} 
                                    className={`cursor-pointer ${user.isAbsent ? 'bg-red-500/10' : ''}`}
                                    onClick={() => handleViewDetails(user.id)}
                                >
                                    <TableCell className="font-medium text-xs">{user.name}</TableCell>
                                    <TableCell className="text-xs">{formatHours(user.weeklyTotal)} / {formatHours(expectedWeekly)}</TableCell>
                                    <TableCell className="text-xs">{formatHours(user.monthlyTotal)} / {formatHours(expectedMonthly)}</TableCell>
                                    <TableCell className="text-xs">
                                        {user.isAbsent 
                                            ? <span className="text-red-600 font-semibold">N'a pas pointé</span>
                                            : <span className="text-green-600">Présent</span>
                                        }
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
                <DialogContent className="sm:max-w-lg bg-card">
                    <DialogHeader>
                        <div className="flex items-center gap-4">
                            <Avatar className="h-12 w-12">
                                <AvatarFallback className="text-xl">{selectedUser?.avatar}</AvatarFallback>
                            </Avatar>
                            <div>
                                <DialogTitle className="text-base">{selectedUser?.name}</DialogTitle>
                                <DialogDescription className="text-xs">
                                    Détails des pointages pour le mois en cours
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>
                    <ScrollArea className="max-h-[60vh] mt-4">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-xs">Date</TableHead>
                                    <TableHead className="text-xs">Arrivée</TableHead>
                                    <TableHead className="text-xs">Départ</TableHead>
                                    <TableHead className="text-right text-xs">Total H</TableHead>
                                </TableRow>
                            </TableHeader>
                             <TableBody>
                                {selectedUser?.timeEntries.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-xs text-muted-foreground">
                                            Aucun pointage pour ce mois.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    selectedUser?.timeEntries.map(entry => (
                                        <TableRow key={entry.id} className="text-xs">
                                            <TableCell>{formatDate(entry.date)}</TableCell>
                                            <TableCell>{entry.checkIn}</TableCell>
                                            <TableCell>{entry.checkOut}</TableCell>
                                            <TableCell className="text-right font-medium">{formatHours(entry.totalHours)}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </DialogContent>
            </Dialog>
        </div>
    );
}
