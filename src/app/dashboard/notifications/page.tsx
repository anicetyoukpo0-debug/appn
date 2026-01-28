'use client';

import { useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Bell, CheckCheck } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';

export default function NotificationsPage() {
    const { notifications, markAllNotificationsAsRead } = useAuth();
    const { t } = useLanguage();
    const [filter, setFilter] = useState('all');

    const filteredNotifications = notifications.filter(n => {
        if (filter === 'unread') {
            return !n.isRead;
        }
        return true;
    });

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-headline text-lg">{t('header.notifications')}</CardTitle>
                <Button variant="outline" size="sm" onClick={markAllNotificationsAsRead} className="text-xs h-8">
                    <CheckCheck className="mr-2 h-4 w-4" />
                    {t('header.mark_all_as_read')}
                </Button>
            </CardHeader>
            <CardContent>
                <Tabs value={filter} onValueChange={setFilter} className="w-full mb-6">
                    <TabsList className="grid w-full grid-cols-2 max-w-sm h-auto text-xs p-1">
                        <TabsTrigger value="all" className="h-8">{t('header.all')}</TabsTrigger>
                        <TabsTrigger value="unread" className="h-8">{t('header.unread')}</TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="space-y-4">
                    {filteredNotifications.length > 0 ? (
                        filteredNotifications.map(notif => (
                             <div key={notif.id} className={cn(
                                "flex items-start gap-4 p-4 border rounded-lg transition-colors", 
                                !notif.isRead ? "bg-accent/50 border-primary/20" : "bg-transparent"
                            )}>
                                <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                                    !notif.isRead ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                                )}>
                                    <Bell className="h-5 w-5" />
                                </div>
                                <div className="flex-1 space-y-1">
                                    <p className="font-semibold text-sm">{notif.title}</p>
                                    <p className="text-xs text-muted-foreground">{notif.message}</p>
                                    <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: fr })}</p>
                                </div>
                                 {!notif.isRead && <div className="w-2.5 h-2.5 rounded-full bg-primary mt-1 self-center"></div>}
                            </div>
                        ))
                    ) : (
                        <div className="text-center text-muted-foreground py-20 border border-dashed rounded-lg">
                            <Bell className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-foreground">
                                {filter === 'unread' ? "Aucune notification non lue" : "Aucune notification pour le moment"}
                            </h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {filter === 'unread' ? "Vous êtes à jour !" : "Toutes vos notifications apparaîtront ici."}
                            </p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
