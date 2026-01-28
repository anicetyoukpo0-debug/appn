

'use client';

import { useState, useRef } from 'react';
import { useTheme } from 'next-themes';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Bell, Lock, Users, Settings as SettingsIcon, Shield, QrCode, UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFont } from '@/components/font-provider';
import { SystemConfigSection } from '@/components/settings/system-config-section';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { UserManagementSection } from '@/components/settings/user-management-section';
import { useLanguage } from '@/components/language-provider';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';


type Section = 'profile' | 'preferences' | 'security' | 'user-management' | 'system-config' | 'audit';

const settingsSections = (role: UserRole) => {
    const allSections = [
        { id: 'profile', label: 'Profil Utilisateur', icon: User },
        { id: 'preferences', label: 'Préférences', icon: SettingsIcon },
        { id: 'security', label: 'Sécurité', icon: Lock },
        { id: 'user-management', label: 'Gestion des Utilisateurs', icon: Users, roles: ['ADMIN'] },
        { id: 'system-config', label: 'Configuration Système', icon: SettingsIcon, roles: ['ADMIN', 'MANAGER'] },
        { id: 'audit', label: 'Rapports et Audit', icon: Shield, roles: ['ADMIN'] },
    ];

    return allSections.filter(section => !section.roles || section.roles.includes(role));
};


const UserProfileSection = ({user}: any) => {
    const { t } = useLanguage();
    const { toast } = useToast();
    const { updateUser } = useAuth();
    const profilePicInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        const file = files[0];
        const allowedImageTypes = ['image/jpeg', 'image/png'];
        const maxSize = 5 * 1024 * 1024; // 5 MB

        if (file.size > maxSize) {
            toast({ variant: 'destructive', title: 'Fichier trop volumineux', description: 'La taille du fichier ne doit pas dépasser 5 Mo.' });
            return;
        }
        if (!allowedImageTypes.includes(file.type)) {
            toast({ variant: 'destructive', title: 'Format non autorisé', description: 'Veuillez sélectionner un fichier JPEG ou PNG.' });
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const avatarUrl = reader.result as string;
            updateUser({ avatarUrl });
            toast({ title: 'Photo de profil mise à jour', description: 'Votre nouvelle photo est prête.' });
        };
        reader.readAsDataURL(file);
    };
    
    return (
    <Card>
      <Accordion type="single" collapsible defaultValue="item-1">
        <AccordionItem value="item-1">
          <AccordionTrigger className="p-6">
            <div>
              <CardTitle className="text-sm text-left">{t('settings.user_profile')}</CardTitle>
              <CardDescription className="text-xs text-left">{t('settings.user_profile_desc')}</CardDescription>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <CardContent className="space-y-6 pt-2">
                <div className="flex items-center space-x-4">
                     <div className="relative group cursor-pointer" onClick={() => profilePicInputRef.current?.click()}>
                        <Avatar className="w-16 h-16">
                            <AvatarImage src={user?.avatarUrl} />
                            <AvatarFallback className="text-2xl">{user?.avatar}</AvatarFallback>
                        </Avatar>
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                            <UploadCloud className="text-white" size={24}/>
                        </div>
                    </div>
                    <input 
                        type="file" 
                        ref={profilePicInputRef} 
                        className="hidden" 
                        accept="image/png, image/jpeg"
                        onChange={handleFileChange}
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <Label htmlFor="name" className="text-xs">{t('settings.full_name')}</Label>
                        <Input id="name" defaultValue={user?.name} className="h-8 text-xs" />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="email" className="text-xs">{t('settings.email')}</Label>
                        <Input id="email" type="email" defaultValue={user?.email} className="h-8 text-xs" />
                    </div>
                </div>
                <Button size="sm" className="text-xs"><span className="text-white">{t('settings.save')}</span></Button>
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
)};

const PreferencesSection = () => {
    const { theme, setTheme } = useTheme();
    const { font, setFont } = useFont();
    const { locale, setLocale, t } = useLanguage();
    const [emailNotifications, setEmailNotifications] = useState(true);
    const { toast } = useToast();

    const handleSave = () => {
        toast({
            title: t('settings.save_success_title'),
            description: t('settings.save_success_desc'),
        });
    }

    return (
    <Card>
      <Accordion type="single" collapsible>
        <AccordionItem value="item-1">
          <AccordionTrigger className="p-6">
             <div>
                <CardTitle className="text-sm text-left">{t('settings.preferences')}</CardTitle>
                <CardDescription className="text-xs text-left">{t('settings.preferences_desc')}</CardDescription>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <CardContent className="space-y-6 pt-2">
                <div className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                        <Label className="text-xs">{t('settings.theme')}</Label>
                        <p className="text-xs text-muted-foreground">{t('settings.theme_desc')}</p>
                    </div>
                    <Switch 
                        checked={theme === 'dark'}
                        onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                    />
                </div>
                 <div className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                        <Label className="text-xs">{t('settings.font')}</Label>
                        <p className="text-xs text-muted-foreground">{t('settings.font_desc')}</p>
                    </div>
                    <Select value={font} onValueChange={setFont}>
                        <SelectTrigger className="w-[180px] h-8 text-xs">
                            <SelectValue placeholder={t('settings.select_font')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="font-poppins" className="text-xs">Poppins</SelectItem>
                            <SelectItem value="font-inter" className="text-xs">Inter</SelectItem>
                            <SelectItem value="font-roboto" className="text-xs">Roboto</SelectItem>
                            <SelectItem value="font-lora" className="text-xs">Lora</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                        <Label className="text-xs">{t('settings.email_notifications')}</Label>
                        <p className="text-xs text-muted-foreground">{t('settings.email_notifications_desc')}</p>
                    </div>
                    <Switch 
                         checked={emailNotifications}
                         onCheckedChange={setEmailNotifications}
                    />
                </div>
                 <div className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                        <Label className="text-xs">{t('settings.language')}</Label>
                        <p className="text-xs text-muted-foreground">{t('settings.language_desc')}</p>
                    </div>
                    <Select value={locale} onValueChange={(value) => setLocale(value as any)}>
                        <SelectTrigger className="w-[180px] h-8 text-xs">
                            <SelectValue placeholder={t('settings.select_language')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="fr" className="text-xs">{t('settings.french')}</SelectItem>
                            <SelectItem value="en" className="text-xs">{t('settings.english')}</SelectItem>
                            <SelectItem value="es" className="text-xs">{t('settings.spanish')}</SelectItem>
                            <SelectItem value="zh" className="text-xs">{t('settings.chinese')}</SelectItem>
                            <SelectItem value="ar" className="text-xs">{t('settings.arabic')}</SelectItem>
                            <SelectItem value="it" className="text-xs">{t('settings.italian')}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <Button size="sm" className="text-xs" onClick={handleSave}><span className="text-white">{t('settings.save')}</span></Button>
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
    )
};

const SecuritySection = () => {
    const { t } = useLanguage();
    const [is2faEnabled, setIs2faEnabled] = useState(false);
    const [is2faDialogOpen, setIs2faDialogOpen] = useState(false);
    const { toast } = useToast();

    const handle2faChange = (checked: boolean) => {
        if (checked) {
            setIs2faDialogOpen(true);
        } else {
            // In a real app, you'd confirm this and then disable it on the backend
            setIs2faEnabled(false);
            toast({ title: "2FA Désactivée", description: "L'authentification à deux facteurs a été désactivée." });
        }
    };
    
    const handle2faVerification = () => {
        // In a real app, you would verify the code with the backend
        toast({ title: "2FA Activée", description: "L'authentification à deux facteurs est maintenant active." });
        setIs2faEnabled(true);
        setIs2faDialogOpen(false);
    };

    return (
    <Card>
      <Accordion type="single" collapsible>
        <AccordionItem value="item-1">
          <AccordionTrigger className="p-6">
            <div>
              <CardTitle className="text-sm text-left">{t('settings.security')}</CardTitle>
              <CardDescription className="text-xs text-left">{t('settings.security_desc')}</CardDescription>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <CardContent className="space-y-6 pt-2">
                <div className="space-y-2">
                    <Label htmlFor="current-password" className="text-xs">{t('settings.current_password')}</Label>
                    <Input id="current-password" type="password" className="h-8 text-xs" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="new-password" className="text-xs">{t('settings.new_password')}</Label>
                    <Input id="new-password" type="password" className="h-8 text-xs" />
                </div>
                 <div className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                        <Label className="text-xs">{t('settings.two_factor')}</Label>
                        <p className="text-xs text-muted-foreground">{t('settings.two_factor_desc')}</p>
                    </div>
                    <Dialog open={is2faDialogOpen} onOpenChange={setIs2faDialogOpen}>
                        <Switch
                            checked={is2faEnabled}
                            onCheckedChange={handle2faChange}
                        />
                         <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Activer l'authentification à deux facteurs</DialogTitle>
                                <DialogDescription>
                                    Scannez ce QR code avec votre application d'authentification (Google Authenticator, Authy, etc.), puis entrez le code à 6 chiffres pour terminer la configuration.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="flex justify-center py-4">
                                <div className="p-4 bg-white rounded-lg">
                                    {/* This is a placeholder for a real QR code */}
                                    <QrCode className="h-40 w-40" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="2fa-code">Code de vérification</Label>
                                <Input id="2fa-code" placeholder="123456" maxLength={6} />
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIs2faDialogOpen(false)}>Annuler</Button>
                                <Button onClick={handle2faVerification}><span className="text-white">Vérifier et Activer</span></Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
                <Button size="sm" className="text-xs"><span className="text-white">{t('settings.change_password')}</span></Button>
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
)};

const PlaceholderSection = ({ title, description }: { title: string, description: string }) => {
    const { t } = useLanguage();
    return (
    <Card>
        <CardHeader>
            <CardTitle className="text-sm">{title}</CardTitle>
            <CardDescription className="text-xs">{description}</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="text-center text-muted-foreground py-16">
                <p className="text-xs">{t('settings.wip')}</p>
            </div>
        </CardContent>
    </Card>
)};


export default function SettingsPage() {
    const { currentUser } = useAuth();
    const { t } = useLanguage();

    if (!currentUser) return null;

    const availableSections = settingsSections(currentUser.role);
    
    return (
        <div className="space-y-6">
            <h1 className="text-base font-bold font-headline">{t('settings.title')}</h1>
            
            <PreferencesSection />
            <SecuritySection />

            {availableSections.find(s => s.id === 'user-management') && (
                <UserManagementSection />
            )}
            
            {availableSections.find(s => s.id === 'system-config') && (
                <SystemConfigSection />
            )}

            {availableSections.find(s => s.id === 'audit') && (
                 <PlaceholderSection title={t('settings.audit_reports')} description={t('settings.audit_reports_desc')}/>
            )}

            <UserProfileSection user={currentUser}/>
        </div>
    );
}
