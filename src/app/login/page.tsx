'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/components/language-provider';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    const success = await login(email, password);
    setIsLoading(false);
    if (success) {
      toast({
        title: t('login.success_title'),
        description: t('login.success_desc'),
      });
    } else {
      setError(t('login.error_desc'));
    }
  };
  
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl rounded-lg">
        <CardHeader className="text-center p-8">
          <div className="bg-primary w-20 h-20 rounded-lg flex items-center justify-center mx-auto mb-6">
            <Users className="text-primary-foreground" size={40} />
          </div>
          <CardTitle className="font-headline text-2xl font-['Poppins']">{t('login.title')}</CardTitle>
          <CardDescription className="pt-2 text-sm">{t('login.description')}</CardDescription>
        </CardHeader>
        <CardContent className="px-8">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">{t('login.email_label')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('login.email_placeholder')}
                required
                disabled={isLoading}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('login.password_label')}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('login.password_placeholder')}
                required
                disabled={isLoading}
                className="h-10"
              />
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{t('login.error_title')}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full h-10 text-sm" disabled={isLoading}>
              {isLoading ? t('login.loading') : <span className="text-white">{t('login.button')}</span>}
            </Button>
          </form>
           <div className="mt-4 text-center text-sm">
              {t('login.no_account')}{' '}
              <Link href="/signup" className="underline">
                {t('login.signup')}
              </Link>
            </div>
        </CardContent>
        <CardFooter className="p-8">
          <div className="w-full mt-4 p-4 bg-muted rounded-lg">
            <p className="text-xs text-muted-foreground font-semibold mb-3">{t('login.demo_accounts')}</p>
            <div className="space-y-2 text-xs text-muted-foreground">
              <div className="flex justify-between items-center">
                <span className="font-medium text-foreground">👑 {t('login.admin')}:</span>
                <span className="font-mono">yilys.admin@gmail.com / Admin@123</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-foreground">🧑‍💼 {t('login.manager')}:</span>
                <span className="font-mono">yilys.manager@gmail.com / Manag@123</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-foreground">👤 {t('login.collaborator')}:</span>
                <span className="font-mono">collab1@example.com / Collab@123</span>
              </div>
            </div>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
