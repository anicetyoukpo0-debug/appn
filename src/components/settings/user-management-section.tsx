
'use client';

import { useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { users as allUsers } from '@/lib/data';
import type { User, UserRole } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { cn } from '@/lib/utils';


export function UserManagementSection() {
    const { currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>(allUsers);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

    if (!currentUser || currentUser.role !== 'ADMIN') {
        return null;
    }

    const filteredUsers = users.filter(user => {
        const searchMatch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const roleMatch = roleFilter === 'all' || user.role === roleFilter;
        // Assuming all users in mock data are active for now
        const statusMatch = statusFilter === 'all' ? true : (statusFilter === 'active');
        
        return searchMatch && roleMatch && statusMatch;
    });

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-sm">Gestion des Utilisateurs</CardTitle>
                        <CardDescription className="text-xs">Créer, modifier et gérer les comptes utilisateurs.</CardDescription>
                    </div>
                     <Button size="sm" className="text-xs">
                        <Plus size={14} className="mr-2" /> <span className="text-white">Créer un utilisateur</span>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-3 mb-6">
                    <div className="relative w-full sm:w-auto sm:flex-grow">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Rechercher par nom ou email..." 
                            className="pl-8 w-full h-9 text-xs" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Select value={roleFilter} onValueChange={(value: UserRole | 'all') => setRoleFilter(value)}>
                        <SelectTrigger className="w-full sm:w-[160px] h-9 text-xs">
                            <SelectValue placeholder="Tous les rôles" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-xs">Tous les rôles</SelectItem>
                            <SelectItem value="ADMIN" className="text-xs">Admin</SelectItem>
                            <SelectItem value="MANAGER" className="text-xs">Manager</SelectItem>
                            <SelectItem value="COLLABORATEUR" className="text-xs">Collaborateur</SelectItem>
                        </SelectContent>
                    </Select>
                     <Select value={statusFilter} onValueChange={(value: 'all' | 'active' | 'inactive') => setStatusFilter(value)}>
                        <SelectTrigger className="w-full sm:w-[140px] h-9 text-xs">
                            <SelectValue placeholder="Tous les statuts" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="text-xs">Tous les statuts</SelectItem>
                            <SelectItem value="active" className="text-xs">Actif</SelectItem>
                            <SelectItem value="inactive" className="text-xs">Inactif</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/60">
                                <TableHead className="w-[30%] text-xs">Nom</TableHead>
                                <TableHead className="text-xs">Rôle</TableHead>
                                <TableHead className="text-xs">Département</TableHead>
                                <TableHead className="text-xs">Statut</TableHead>
                                <TableHead className="text-right text-xs">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredUsers.map(user => (
                                <TableRow key={user.id} className="text-xs">
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-7 w-7">
                                                <AvatarFallback className="text-xs">{user.avatar}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="text-foreground">{user.name}</p>
                                                <p className="text-muted-foreground text-[11px]">{user.email}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell><Badge variant={user.role === 'ADMIN' ? 'destructive' : user.role === 'MANAGER' ? 'default' : 'secondary'} className="text-white">{user.role}</Badge></TableCell>
                                    <TableCell>{user.department}</TableCell>
                                    <TableCell><Badge className="bg-green-100 text-green-800 border-none">Actif</Badge></TableCell>
                                    <TableCell className="text-right">
                                        <div className="inline-flex">
                                            <Button variant="ghost" size="icon" className="h-7 w-7"><Edit className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}

    