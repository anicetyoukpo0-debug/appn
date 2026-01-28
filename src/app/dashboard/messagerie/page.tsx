'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { getFilteredData, users as allUsers, messages as allMessages, conversations as allConversations } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { MoreHorizontal, Paperclip, Send, Search, Video, Phone, Smile } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Conversation, Message, User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function MessageriePage() {
    const { currentUser } = useAuth();
    const { toast } = useToast();
    
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [newMessage, setNewMessage] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [isNewMessageDialogOpen, setIsNewMessageDialogOpen] = useState(false);
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const emojis = ['😀', '😂', '😍', '🤔', '👍', '❤️', '🎉', '🔥', '😊', '🙏', '🤷', '😢'];

    useEffect(() => {
        if (currentUser) {
            const { conversations: userConversations, messages: userMessages } = getFilteredData(currentUser);
            
            const sortedConversations = userConversations.sort((a, b) => {
                return new Date(b.lastMessageAt || 0).getTime() - new Date(a.lastMessageAt || 0).getTime();
            });

            setConversations(sortedConversations);
            setMessages(userMessages);

            if(sortedConversations.length > 0) {
                setSelectedConversation(sortedConversations[0]);
            }
        }
    }, [currentUser]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [selectedConversation, messages]);

    const handleSendMessage = () => {
        if (!newMessage.trim() || !currentUser || !selectedConversation) return;

        const messageData: Message = {
            id: Date.now(),
            conversationId: selectedConversation.id,
            senderId: currentUser.id,
            text: newMessage,
            createdAt: new Date().toISOString(),
            isRead: false,
        };

        setMessages(prev => [...prev, messageData]);
        
        const updatedConversation = { 
            ...selectedConversation, 
            lastMessage: newMessage,
            lastMessageAt: messageData.createdAt 
        };

        setConversations(prev => [
            updatedConversation,
            ...prev.filter(c => c.id !== selectedConversation.id)
        ]);

        setSelectedConversation(updatedConversation);
        setNewMessage('');
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !currentUser || !selectedConversation) return;

        const messageData: Message = {
            id: Date.now(),
            conversationId: selectedConversation.id,
            senderId: currentUser.id,
            text: `Fichier: ${file.name}`,
            createdAt: new Date().toISOString(),
            isRead: false,
            attachment: {
                name: file.name,
                url: URL.createObjectURL(file),
                size: file.size,
            }
        };

        setMessages(prev => [...prev, messageData]);
        
        const updatedConversation = { 
            ...selectedConversation, 
            lastMessage: `📎 ${file.name}`,
            lastMessageAt: messageData.createdAt 
        };

        setConversations(prev => [
            updatedConversation,
            ...prev.filter(c => c.id !== selectedConversation.id)
        ]);
        
        setSelectedConversation(updatedConversation);
        
        toast({
            title: "Fichier envoyé",
            description: `${file.name} a été envoyé dans la conversation.`,
        });

        // Reset file input
        if(fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSelectUser = (user: User) => {
        if(!currentUser) return;

        const existingConversation = conversations.find(c => 
            !c.isGroup && c.members.includes(user.id)
        );

        if (existingConversation) {
            setSelectedConversation(existingConversation);
        } else {
            const newConversation: Conversation = {
                id: Date.now(),
                name: user.name,
                members: [currentUser.id, user.id],
                isGroup: false,
                unreadCount: 0,
                avatar: user.avatar,
                lastMessageAt: new Date().toISOString()
            };
            setConversations(prev => [newConversation, ...prev]);
            setSelectedConversation(newConversation);
        }
        setIsNewMessageDialogOpen(false);
    };

    const currentMessages = useMemo(() => {
        if (!selectedConversation) return [];
        return messages.filter(m => m.conversationId === selectedConversation.id);
    }, [selectedConversation, messages]);

    if (!currentUser) return null;

    return (
        <div className="flex h-[calc(100vh-4rem)] bg-background">
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileUpload}
            />
            {/* Conversations List */}
            <aside className="w-80 border-r flex flex-col">
                <div className="p-4 border-b">
                    <h2 className="text-xl font-bold">Messagerie</h2>
                     <div className="relative mt-4">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Rechercher..." className="pl-8 w-full h-9 text-xs" />
                    </div>
                </div>
                <ScrollArea className="flex-1">
                    <div className="p-2">
                        {conversations.map(convo => {
                            const otherUser = allUsers.find(u => u.id !== currentUser.id && convo.members.includes(u.id));
                            return (
                                <div
                                    key={convo.id}
                                    className={cn(
                                        "flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-accent",
                                        selectedConversation?.id === convo.id && "bg-accent"
                                    )}
                                    onClick={() => setSelectedConversation(convo)}
                                >
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={convo.isGroup ? undefined : otherUser?.avatarUrl} />
                                        <AvatarFallback>{convo.avatar || convo.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 truncate">
                                        <div className="flex justify-between items-center">
                                            <p className="font-semibold text-sm truncate">{convo.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {convo.lastMessageAt && formatDistanceToNow(new Date(convo.lastMessageAt), { addSuffix: true, locale: fr })}
                                            </p>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <p className={cn("text-xs text-muted-foreground truncate", convo.unreadCount > 0 && "font-bold text-foreground")}>
                                                {convo.lastMessage}
                                            </p>
                                            {convo.unreadCount > 0 && (
                                                <span className="flex-shrink-0 h-5 w-5 flex items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">
                                                    {convo.unreadCount}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </ScrollArea>
                <div className="p-4 border-t">
                    <Dialog open={isNewMessageDialogOpen} onOpenChange={setIsNewMessageDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="w-full text-white">Nouveau Message</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Nouveau Message</DialogTitle>
                                <DialogDescription>
                                    Sélectionnez un utilisateur pour démarrer une nouvelle conversation.
                                </DialogDescription>
                            </DialogHeader>
                            <ScrollArea className="max-h-[60vh]">
                                <div className="p-2 space-y-1">
                                    {allUsers
                                    .filter(u => u.id !== currentUser.id)
                                    .map(user => (
                                        <div key={user.id} onClick={() => handleSelectUser(user)} className="flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-accent">
                                            <Avatar>
                                                <AvatarImage src={user.avatarUrl} />
                                                <AvatarFallback>{user.avatar}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-semibold">{user.name}</p>
                                                <p className="text-xs text-muted-foreground">{user.fonction}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </DialogContent>
                    </Dialog>
                </div>
            </aside>

            {/* Main Chat Window */}
            {selectedConversation ? (
                <main className="flex-1 flex flex-col">
                    {/* Header */}
                    <header className="flex items-center p-4 border-b">
                        <div className="flex items-center gap-3">
                            <Avatar>
                                <AvatarFallback>{selectedConversation.avatar || selectedConversation.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{selectedConversation.name}</p>
                                <p className="text-xs text-green-500">En ligne</p>
                            </div>
                        </div>
                        <div className="ml-auto flex items-center gap-2">
                            <TooltipProvider>
                                <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon"><Phone className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Appel audio</p></TooltipContent></Tooltip>
                                <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon"><Video className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Appel vidéo</p></TooltipContent></Tooltip>
                            </TooltipProvider>
                            <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                        </div>
                    </header>
                    
                    {/* Messages */}
                    <ScrollArea className="flex-1 p-4">
                        <div className="space-y-4">
                             {currentMessages.map(message => {
                                const sender = allUsers.find(u => u.id === message.senderId);
                                const isCurrentUser = message.senderId === currentUser.id;
                                return (
                                    <div key={message.id} className={cn("flex items-end gap-2", isCurrentUser && "justify-end")}>
                                        {!isCurrentUser && (
                                            <Avatar className="h-8 w-8">
                                                <AvatarFallback>{sender?.avatar}</AvatarFallback>
                                            </Avatar>
                                        )}
                                        <div className={cn(
                                            "max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-lg",
                                            isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted"
                                        )}>
                                            {message.attachment ? (
                                                <a href={message.attachment.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 underline">
                                                    <Paperclip className="h-4 w-4" />
                                                    <span>{message.attachment.name}</span>
                                                </a>
                                            ) : (
                                                <p className="text-sm">{message.text}</p>
                                            )}
                                            <p className={cn("text-xs mt-1", isCurrentUser ? "text-primary-foreground/70" : "text-muted-foreground")}>
                                                {format(new Date(message.createdAt), 'HH:mm')}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                         <div ref={messagesEndRef} />
                    </ScrollArea>
                    
                    {/* Input */}
                    <footer className="p-4 border-t">
                        <div className="relative">
                            <Input 
                                placeholder="Écrivez votre message..." 
                                className="pr-28"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            />
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                                <TooltipProvider>
                                    <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()}><Paperclip className="h-4 w-4 text-muted-foreground" /></Button></TooltipTrigger><TooltipContent><p>Joindre un fichier</p></TooltipContent></Tooltip>
                                </TooltipProvider>

                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="ghost" size="icon"><Smile className="h-4 w-4 text-muted-foreground" /></Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-2">
                                        <div className="grid grid-cols-6 gap-1">
                                            {emojis.map((emoji) => (
                                                <Button
                                                    key={emoji}
                                                    variant="ghost"
                                                    className="text-xl p-0 h-8 w-8 rounded-md"
                                                    onClick={() => setNewMessage((prev) => prev + emoji)}
                                                >
                                                    {emoji}
                                                </Button>
                                            ))}
                                        </div>
                                    </PopoverContent>
                                </Popover>

                                <Button size="sm" className="ml-2 h-7 text-white" onClick={handleSendMessage}>
                                    Envoyer <Send className="h-3 w-3 ml-2" />
                                </Button>
                            </div>
                        </div>
                    </footer>
                </main>
            ) : (
                 <main className="flex-1 flex items-center justify-center text-center">
                    <div>
                        <p className="text-lg font-semibold">Bienvenue dans la Messagerie</p>
                        <p className="text-muted-foreground">Sélectionnez une conversation pour commencer à discuter.</p>
                    </div>
                </main>
            )}
        </div>
    );
}
