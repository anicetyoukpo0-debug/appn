'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { users, addUser, notifications as initialNotifications, addNotification as addNotificationToData } from '@/lib/data';
import type { User, Notification } from '@/lib/types';
import { useLanguage } from '../language-provider';

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updatedUser: Partial<User>) => void;
  loading: boolean;
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>) => void;
  markAllNotificationsAsRead: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const router = useRouter();
  const { setLocale } = useLanguage();

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        setNotifications(initialNotifications.filter(n => n.userId === user.id || (user.role === 'ADMIN' || user.role === 'MANAGER')));
    }
    setLoading(false);
  }, []);

  const updateUser = (updatedUser: Partial<User>) => {
    setCurrentUser(prevUser => {
        if (!prevUser) return null;
        const newUser = { ...prevUser, ...updatedUser };
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        const userIndex = users.findIndex(u => u.id === newUser.id);
        if (userIndex !== -1) {
            users[userIndex] = { ...users[userIndex], ...newUser };
        }
        return newUser;
    });
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      setCurrentUser(userWithoutPassword);
      localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
      // Filter notifications based on role
      if (user.role === 'ADMIN' || user.role === 'MANAGER') {
          setNotifications(initialNotifications.filter(n => n.userId === user.id || n.title.includes('demande'))); // Show all for admin/manager for demo
      } else {
          setNotifications(initialNotifications.filter(n => n.userId === user.id));
      }
      router.push('/dashboard');
      return true;
    }
    return false;
  };
  
  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return false; // User already exists
    }

    const newUser: User = {
      id: Date.now(),
      name,
      email,
      password,
      role: 'COLLABORATEUR',
      department: 'Informatique',
      grade: 'Agent',
      fonction: 'Collaborateur',
      avatar: name.charAt(0).toUpperCase(),
      startDate: new Date().toISOString().split('T')[0],
      contractType: 'CDI'
    };

    addUser(newUser);
    const { password: _, ...userWithoutPassword } = newUser;
    setCurrentUser(userWithoutPassword);
    localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
    setNotifications([]); // No notifications for new user
    router.push('/dashboard');
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setNotifications([]);
    setLocale('fr');
    router.push('/login');
  };
  
  const addNotification = (notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>) => {
    const newNotification = addNotificationToData({ ...notification, isRead: false, createdAt: new Date().toISOString() });
    // This part is tricky without a real backend. We'll just update the state for the current user if it's relevant.
    if (currentUser?.id === newNotification.userId || currentUser?.role === 'ADMIN' || currentUser?.role === 'MANAGER') {
        setNotifications(prev => [newNotification, ...prev]);
    }
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    // In a real app, you'd also update this on the backend
  };

  const value = { currentUser, login, signup, logout, loading, updateUser, notifications, addNotification, markAllNotificationsAsRead };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
