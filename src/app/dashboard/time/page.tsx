
'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { getFilteredData, users as allUsers } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Play, Square, Coffee, Calendar as CalendarIcon, Pause } from 'lucide-react';
import type { TimeEntry, User } from '@/lib/types';
import { format, parseISO, isToday, isThisWeek, isThisMonth, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

type AggregatedTime = {
    userId: number;
    name: string;
    avatar: string;
    today: number;
    week: number;
    month: number;
    period: number;
};

type TrackingStatus = 'absent' | 'present' | 'en_pause';

const calculateAggregatedTimes = (users: User[], timeEntries: TimeEntry[], dateRange?: DateRange): AggregatedTime[] => {
    const userMap: { [key: number]: AggregatedTime } = {};

    users.forEach(user => {
        if(user.role === 'COLLABORATEUR' || user.role === 'MANAGER'){
             userMap[user.id] = {
                userId: user.id,
                name: user.name,
                avatar: user.avatar,
                today: 0,
                week: 0,
                month: 0,
                period: 0,
            };
        }
    });

    timeEntries.forEach(entry => {
        if (userMap[entry.userId]) {
            const entryDate = parseISO(entry.date);
            const hours = entry.totalHours;

            if (isToday(entryDate)) {
                userMap[entry.userId].today += hours;
            }
            if (isThisWeek(entryDate, { weekStartsOn: 1 })) {
                userMap[entry.userId].week += hours;
            }
            if (isThisMonth(entryDate)) {
                userMap[entry.userId].month += hours;
            }
            if (dateRange?.from && dateRange?.to && isWithinInterval(entryDate, { start: startOfDay(dateRange.from), end: endOfDay(dateRange.to) })) {
                userMap[entry.userId].period += hours;
            } else if (!dateRange) {
                userMap[entry.userId].period += hours;
            }
        }
    });

    return Object.values(userMap);
};


export default function TimeManagementPage() {
    const { currentUser } = useAuth();
    if (!currentUser) return null;
    
    const { timeEntries: initialTimeEntries, users: teamUsers } = getFilteredData(currentUser);

    const [timeEntries, setTimeEntries] = useState<TimeEntry[]>(initialTimeEntries);
    const [status, setStatus] = useState<TrackingStatus>('absent');
    const [startTime, setStartTime] = useState<number | null>(null);
    const [pauseStartTime, setPauseStartTime] = useState<number | null>(null);
    const [totalPauseTime, setTotalPauseTime] = useState(0);
    const [workedTime, setWorkedTime] = useState(0);

    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const { toast } = useToast();
    const [date, setDate] = useState<DateRange | undefined>();
    const [selectedUserId, setSelectedUserId] = useState<number | 'all'>('all');

    useEffect(() => {
        // Load state from localStorage on initial client render
        const savedStatus = localStorage.getItem('trackingStatus') as TrackingStatus | null;
        if (savedStatus && savedStatus !== 'absent') {
            const savedStartTime = parseInt(localStorage.getItem('trackingStartTime') || '0', 10);
            const savedTotalPauseTime = parseInt(localStorage.getItem('trackingTotalPauseTime') || '0', 10);
            const savedPauseStartTime = localStorage.getItem('trackingPauseStartTime');

            if(savedStartTime) {
                setStartTime(savedStartTime);
                setStatus(savedStatus);
                setTotalPauseTime(savedTotalPauseTime);

                if (savedStatus === 'en_pause' && savedPauseStartTime) {
                    setPauseStartTime(parseInt(savedPauseStartTime, 10));
                }
            }
        }
    }, []);

    useEffect(() => {
        // This effect runs the timer and updates worked time
        const tick = () => {
            if (startTime) {
                if (status === 'present') {
                    setWorkedTime(Date.now() - startTime - totalPauseTime);
                } else if (status === 'en_pause' && pauseStartTime) {
                    const currentPauseDuration = Date.now() - pauseStartTime;
                    // The worked time is fixed until resuming, so we just display the time up until the pause started.
                    // The total worked time is calculated from the start time, minus the already logged total pause time.
                    setWorkedTime(pauseStartTime - startTime - totalPauseTime);
                }
            }
        };

        if (status !== 'absent') {
            timerRef.current = setInterval(tick, 1000);
        } else {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }
        
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [status, startTime, pauseStartTime, totalPauseTime]);


    const handleArrivee = () => {
        const alreadyClockedIn = timeEntries.some(
            entry => entry.userId === currentUser.id && isToday(parseISO(entry.date))
        );

        if (alreadyClockedIn) {
            toast({
                variant: 'destructive',
                title: 'Pointage déjà effectué',
                description: 'Vous ne pouvez pointer qu\'une seule fois par jour.',
            });
            return;
        }
        
        const now = Date.now();
        setStartTime(now);
        setStatus('present');
        setWorkedTime(0);
        setTotalPauseTime(0);
        setPauseStartTime(null);
        localStorage.setItem('trackingStatus', 'present');
        localStorage.setItem('trackingStartTime', String(now));
        localStorage.setItem('trackingTotalPauseTime', '0');
        localStorage.removeItem('trackingPauseStartTime');
    };

    const handleDebutPause = () => {
        const now = Date.now();
        setPauseStartTime(now);
        setStatus('en_pause');
        localStorage.setItem('trackingStatus', 'en_pause');
        localStorage.setItem('trackingPauseStartTime', String(now));
    };

    const handleFinPause = () => {
        if (pauseStartTime) {
            const pauseDuration = Date.now() - pauseStartTime;
            const newTotalPauseTime = totalPauseTime + pauseDuration;
            setTotalPauseTime(newTotalPauseTime);
            localStorage.setItem('trackingTotalPauseTime', String(newTotalPauseTime));
        }
        setPauseStartTime(null);
        setStatus('present');
        localStorage.setItem('trackingStatus', 'present');
        localStorage.removeItem('trackingPauseStartTime');
    };

    const handleDepart = () => {
        if (!startTime) return;
        
        let finalTotalPause = totalPauseTime;
        if (status === 'en_pause' && pauseStartTime) {
            finalTotalPause += Date.now() - pauseStartTime;
        }

        const finalWorkedTime = Date.now() - startTime - finalTotalPause;

        const newEntry: TimeEntry = {
            id: timeEntries.length + 1,
            userId: currentUser.id,
            date: format(new Date(startTime), 'yyyy-MM-dd'),
            checkIn: format(new Date(startTime), 'HH:mm:ss'),
            checkOut: format(new Date(), 'HH:mm:ss'),
            totalHours: finalWorkedTime / (1000 * 60 * 60),
            validated: false,
            breakDuration: finalTotalPause,
        };
        setTimeEntries(prev => [newEntry, ...prev]);

        // Reset state
        setStatus('absent');
        setStartTime(null);
        setWorkedTime(0);
        setTotalPauseTime(0);
        setPauseStartTime(null);

        // Clear localStorage
        localStorage.removeItem('trackingStatus');
        localStorage.removeItem('trackingStartTime');
        localStorage.removeItem('trackingTotalPauseTime');
        localStorage.removeItem('trackingPauseStartTime');
    };

    const formatTime = (ms: number) => {
        if (ms < 0) ms = 0;
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };
    
    const formatHoursAndSeconds = (hoursDecimal: number) => {
        const totalSeconds = Math.floor(hoursDecimal * 3600);
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    
    const filteredTimeEntries = timeEntries.filter(entry => {
      const entryDate = parseISO(entry.date);
      const userMatch = selectedUserId === 'all' || entry.userId === selectedUserId;
      const dateMatch = !date || (date.from && date.to && isWithinInterval(entryDate, { start: date.from, end: date.to }));
      return userMatch && dateMatch;
    });

    const usersForFilter = teamUsers;
    const aggregatedTimes = calculateAggregatedTimes(usersForFilter, filteredTimeEntries, date);

    const getStatusBadge = () => {
        switch (status) {
            case 'present': return <Badge className="bg-green-100 text-green-800 border-none">Au travail</Badge>;
            case 'en_pause': return <Badge className="bg-yellow-100 text-yellow-800 border-none">En pause</Badge>;
            case 'absent': return <Badge variant="secondary">Absent</Badge>;
        }
    }


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold text-black dark:text-white font-headline">Gestion du temps</h1>
                {currentUser.role !== 'ADMIN' && (
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <div className="text-xs text-muted-foreground">Statut</div>
                            {getStatusBadge()}
                        </div>
                        <div className="text-right">
                           <div className="text-xs text-muted-foreground">Temps travaillé</div>
                           <div className="text-lg font-mono font-semibold text-foreground">
                               {formatTime(workedTime)}
                           </div>
                        </div>
                         <div className="text-right">
                           <div className="text-xs text-muted-foreground">Temps de pause</div>
                           <div className="text-lg font-mono font-semibold text-yellow-600">
                               {formatTime(totalPauseTime + (status === 'en_pause' && pauseStartTime ? Date.now() - pauseStartTime : 0))}
                           </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {status === 'absent' && (
                                <Button size="sm" className="text-xs font-normal bg-green-600 hover:bg-green-700" onClick={handleArrivee}>
                                    <Play size={16} className="mr-2" /> Arrivée
                                </Button>
                            )}
                            {status === 'present' && (
                                <>
                                    <Button size="sm" variant="outline" className="text-xs font-normal" onClick={handleDebutPause}>
                                        <Pause size={16} className="mr-2" /> Début pause
                                    </Button>
                                    <Button size="sm" variant="destructive" className="text-xs font-normal" onClick={handleDepart}>
                                        <Square size={16} className="mr-2" /> Départ
                                    </Button>
                                </>
                            )}
                            {status === 'en_pause' && (
                                <>
                                    <Button size="sm" className="text-xs font-normal" onClick={handleFinPause}>
                                        <Play size={16} className="mr-2" /> Fin pause
                                    </Button>
                                    <Button size="sm" variant="destructive" className="text-xs font-normal" onClick={handleDepart}>
                                        <Square size={16} className="mr-2" /> Départ
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-orange-500/10">
                    <CardContent className="p-4">
                        <p className="text-[11px] text-orange-700 dark:text-orange-300 mb-1">Aujourd'hui</p>
                        <p className="text-base font-bold text-orange-900 dark:text-orange-100">{formatHoursAndSeconds(aggregatedTimes.reduce((acc, u) => acc + u.today, 0))}</p>
                    </CardContent>
                </Card>
                <Card className="bg-blue-500/10">
                <CardContent className="p-4">
                    <p className="text-[11px] text-blue-700 dark:text-blue-300 mb-1">Cette semaine</p>
                    <p className="text-base font-bold text-blue-900 dark:text-blue-100">{formatHoursAndSeconds(aggregatedTimes.reduce((acc, u) => acc + u.week, 0))}</p>
                </CardContent>
                </Card>
                <Card className="bg-purple-500/10">
                <CardContent className="p-4">
                    <p className="text-[11px] text-purple-700 dark:text-purple-300 mb-1">Ce mois</p>
                    <p className="text-base font-bold text-purple-900 dark:text-purple-100">{formatHoursAndSeconds(aggregatedTimes.reduce((acc, u) => acc + u.month, 0))}</p>
                </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                <CardTitle className="text-sm font-headline">Heures par collaborateur</CardTitle>
                <div className="flex flex-wrap gap-3 mt-4">
                    <Popover>
                    <PopoverTrigger asChild>
                        <Button
                        id="date"
                        variant={"outline"}
                        className={cn(
                            "w-[260px] justify-start text-left font-normal h-9 text-xs",
                            !date && "text-muted-foreground"
                        )}
                        >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date?.from ? (
                            date.to ? (
                            <>
                                {format(date.from, "LLL dd, y")} -{" "}
                                {format(date.to, "LLL dd, y")}
                            </>
                            ) : (
                            format(date.from, "LLL dd, y")
                            )
                        ) : (
                            <span>Choisir une période</span>
                        )}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={date?.from}
                        selected={date}
                        onSelect={setDate}
                        numberOfMonths={2}
                        />
                    </PopoverContent>
                    </Popover>
                    {(currentUser.role === 'ADMIN' || currentUser.role === 'MANAGER') && (
                    <Select value={String(selectedUserId)} onValueChange={(value) => setSelectedUserId(value === 'all' ? 'all' : Number(value))}>
                        <SelectTrigger className="w-full sm:w-[200px] h-9 text-xs">
                        <SelectValue placeholder="Tous les collaborateurs" />
                        </SelectTrigger>
                        <SelectContent>
                        <SelectItem value="all" className="text-xs">Tous les collaborateurs</SelectItem>
                        {usersForFilter.map(user => (
                            <SelectItem key={user.id} value={String(user.id)} className="text-xs">{user.name}</SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    )}
                </div>
                </CardHeader>
                <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                    <TableHeader>
                        <TableRow className="bg-primary/10 hover:bg-primary/20">
                        <TableHead className="text-xs font-bold text-black dark:text-white border-r">Collaborateur</TableHead>
                        <TableHead className="text-xs font-bold text-black dark:text-white border-r">Aujourd'hui</TableHead>
                        <TableHead className="text-xs font-bold text-black dark:text-white border-r">Cette semaine</TableHead>
                        <TableHead className="text-xs font-bold text-black dark:text-white border-r">Ce mois</TableHead>
                        {date && <TableHead className="text-xs font-bold text-black dark:text-white">Période sélectionnée</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {aggregatedTimes.filter(u => selectedUserId === 'all' || u.userId === selectedUserId).map(userTime => (
                            <TableRow 
                                key={userTime.userId} 
                                className="hover:bg-blue-100/50 dark:hover:bg-blue-900/20 text-xs cursor-pointer"
                                onClick={() => setSelectedUserId(userTime.userId)}
                            >
                            <TableCell className="font-medium text-foreground border-r">{userTime.name}</TableCell>
                            <TableCell className="border-r">{formatHoursAndSeconds(userTime.today)}</TableCell>
                            <TableCell className="border-r">{formatHoursAndSeconds(userTime.week)}</TableCell>
                            <TableCell className="border-r font-semibold text-foreground">{formatHoursAndSeconds(userTime.month)}</TableCell>
                            {date && <TableCell className="font-semibold text-foreground">{formatHoursAndSeconds(userTime.period)}</TableCell>}
                            </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </div>
                </CardContent>
            </Card>
        </div>
    );

    



    

    