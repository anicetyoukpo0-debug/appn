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

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signup } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    const success = await signup(name, email, password);
    setIsLoading(false);
    if (success) {
      toast({
        title: t('signup.success_title'),
        description: t('signup.success_desc'),
      });
    } else {
      setError(t('signup.error_desc'));
    }
  };
  
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl rounded-lg">
        <CardHeader className="text-center p-8">
          <div className="bg-primary w-20 h-20 rounded-lg flex items-center justify-center mx-auto mb-6">
            <Users className="text-primary-foreground" size={40} />
          </div>
          <CardTitle className="font-headline text-2xl font-['Poppins']">{t('signup.title')}</CardTitle>
          <CardDescription className="pt-2 text-sm">{t('signup.description')}</CardDescription>
        </CardHeader>
        <CardContent className="px-8">
          <form onSubmit={handleSignup} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">{t('signup.name_label')}</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('signup.name_placeholder')}
                required
                disabled={isLoading}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">{t('signup.email_label')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('signup.email_placeholder')}
                required
                disabled={isLoading}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('signup.password_label')}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('signup.password_placeholder')}
                required
                disabled={isLoading}
                className="h-10"
              />
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{t('signup.error_title')}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full h-10 text-sm" disabled={isLoading}>
              {isLoading ? t('signup.loading') : <span className="text-white">{t('signup.button')}</span>}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            {t('signup.have_account')}{' '}
            <Link href="/login" className="underline">
              {t('signup.login')}
            </Link>
          </div>
        </CardContent>
        <CardFooter className="p-8 h-4">
        </CardFooter>
      </Card>
    </div>
  );
}

    