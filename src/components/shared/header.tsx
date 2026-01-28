

'use client';

import React from 'react';
import Link from 'next/link';
import { LogOut, Bell, CheckCheck, Settings } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from '../ui/sidebar';
import { useLanguage } from '../language-provider';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from '../ui/scroll-area';

export function Header() {
  const { currentUser, logout, notifications, markAllNotificationsAsRead } = useAuth();
  const { t } = useLanguage();

  if (!currentUser) return null;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-30 flex h-12 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <SidebarTrigger className="sm:hidden" />
      
      <div className="flex items-center gap-1.5 ml-auto">
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                 <Button variant="ghost" size="icon" className="relative h-8 w-8 rounded-full">
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                            {unreadCount}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between p-3 border-b">
                    <DropdownMenuLabel className="p-0 text-sm font-semibold">{t('header.notifications')}</DropdownMenuLabel>
                    <Button variant="link" className="p-0 h-auto text-xs" onClick={markAllNotificationsAsRead}>
                        {t('header.mark_all_as_read')}
                    </Button>
                </div>
                 <Tabs defaultValue="all" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 h-auto rounded-none">
                        <TabsTrigger value="all">{t('header.all')}</TabsTrigger>
                        <TabsTrigger value="unread">{t('header.unread')}</TabsTrigger>
                    </TabsList>
                    <ScrollArea className="h-80">
                        <TabsContent value="all" className="m-0">
                            {notifications.length === 0 ? (
                                <div className="text-center text-muted-foreground py-16 text-sm">{t('header.no_notifications')}</div>
                            ) : (
                                notifications.map(notif => (
                                    <DropdownMenuItem key={notif.id} className={cn("flex items-start gap-3 p-3", !notif.isRead && "bg-accent/50")}>
                                        <div className={cn("w-2 h-2 rounded-full mt-1.5", notif.isRead ? "bg-transparent" : "bg-primary")}></div>
                                        <div className="flex-1 space-y-1">
                                            <p className="font-semibold text-xs">{notif.title}</p>
                                            <p className="text-xs text-muted-foreground">{notif.message}</p>
                                            <p className="text-[10px] text-muted-foreground">{formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: fr })}</p>
                                        </div>
                                    </DropdownMenuItem>
                                ))
                            )}
                        </TabsContent>
                        <TabsContent value="unread" className="m-0">
                             {notifications.filter(n => !n.isRead).length === 0 ? (
                                <div className="text-center text-muted-foreground py-16 text-sm">{t('header.no_notifications')}</div>
                            ) : (
                                notifications.filter(n => !n.isRead).map(notif => (
                                    <DropdownMenuItem key={notif.id} className="flex items-start gap-3 p-3 bg-accent/50">
                                         <div className="w-2 h-2 rounded-full mt-1.5 bg-primary"></div>
                                        <div className="flex-1 space-y-1">
                                            <p className="font-semibold text-xs">{notif.title}</p>
                                            <p className="text-xs text-muted-foreground">{notif.message}</p>
                                            <p className="text-[10px] text-muted-foreground">{formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: fr })}</p>
                                        </div>
                                    </DropdownMenuItem>
                                ))
                            )}
                        </TabsContent>
                    </ScrollArea>
                </Tabs>
                <DropdownMenuSeparator className="m-0"/>
                <div className="p-2 text-center">
                    <Button variant="link" size="sm" asChild className="text-xs">
                        <Link href="/dashboard/notifications">{t('header.view_all_notifications')}</Link>
                    </Button>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>

        <Link href="/dashboard/settings">
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
            <Settings className="h-4 w-4" />
          </Button>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="overflow-hidden rounded-full h-8 w-8">
              <Avatar className="h-8 w-8">
                <AvatarImage src={currentUser.avatarUrl} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {currentUser.avatar}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className='font-normal'>
              <div className="flex flex-col space-y-1">
                <p className="text-xs font-medium leading-none">{currentUser.name}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {currentUser.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-xs">
              <LogOut className="mr-2 h-3.5 w-3.5" />
              <span>{t('header.logout')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
