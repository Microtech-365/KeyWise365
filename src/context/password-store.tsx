'use client';

import React, { createContext, useContext, useCallback, useEffect, useMemo } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  where,
} from 'firebase/firestore';
import { useCollection } from 'react-firebase-hooks/firestore';
import type { PasswordEntry } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { useAuth } from './auth-context';

interface PasswordStoreContextType {
  passwords: (PasswordEntry & { id: string })[];
  isLoading: boolean;
  addPassword: (password: Omit<PasswordEntry, 'id' | 'loginHistory' | 'lastUsed'>) => Promise<void>;
  updatePassword: (password: Omit<PasswordEntry, 'loginHistory' | 'lastUsed' | 'createdAt'> & { id: string }) => Promise<void>;
  deletePassword: (id: string) => Promise<void>;
  recordLogin: (id: string) => Promise<void>;
  getLoginHistory: (id: string) => PasswordEntry['loginHistory'];
}

const PasswordStoreContext = createContext<PasswordStoreContextType | undefined>(undefined);

export function PasswordStoreProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const passwordsRef = collection(db, 'passwords');
  const userPasswordsQuery = user ? query(passwordsRef, where('userId', '==', user.uid)) : null;

  const [snapshot, loading, error] = useCollection(userPasswordsQuery);

  const passwords = useMemo(() => {
    if (!snapshot) return [];
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as (PasswordEntry & { id: string })));
    // Sort by createdAt descending
    return docs.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : 0;
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : 0;
        if (dateA > dateB) return -1;
        if (dateA < dateB) return 1;
        return 0;
    });
  }, [snapshot]);


  useEffect(() => {
    if (error) {
      toast({
        title: "Error loading passwords",
        description: error.message,
        variant: "destructive"
      });
    }
  }, [error, toast]);

  const addPassword = useCallback(async (passwordData: Omit<PasswordEntry, 'id'| 'loginHistory' | 'lastUsed'>) => {
    if (!user) {
      toast({ title: 'Authentication Error', description: 'You must be logged in to add a password.', variant: 'destructive' });
      return;
    }
    try {
      await addDoc(passwordsRef, {
        ...passwordData,
        userId: user.uid,
        createdAt: serverTimestamp(),
        loginHistory: [],
      });
      toast({ title: 'Success!', description: 'Password added successfully.' });
    } catch (e: any) {
      console.error("Error adding document: ", e);
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  }, [user, toast]);

  const updatePassword = useCallback(async (updatedPassword: Omit<PasswordEntry, 'loginHistory' | 'lastUsed'|'createdAt'> & { id: string }) => {
    const { id, ...data } = updatedPassword;
    const docRef = doc(db, 'passwords', id);
    try {
      await updateDoc(docRef, data);
      toast({ title: 'Success!', description: 'Password updated successfully.' });
    } catch (e: any) {
      console.error("Error updating document: ", e);
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  }, [toast]);

  const deletePassword = useCallback(async (id: string) => {
    const docRef = doc(db, 'passwords', id);
    try {
      await deleteDoc(docRef);
      toast({ title: 'Deleted!', description: 'Password has been deleted.' });
    } catch (e: any) {
      console.error("Error deleting document: ", e);
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  }, [toast]);

  const recordLogin = useCallback(async (id: string) => {
    const password = passwords.find(p => p.id === id);
    if (!password) return;

    const docRef = doc(db, 'passwords', id);
    const newHistoryEntry = { date: new Date().toISOString() };
    const updatedHistory = [...(password.loginHistory || []), newHistoryEntry];
    
    try {
      await updateDoc(docRef, { loginHistory: updatedHistory });
    } catch (e: any) {
      console.error("Error recording login: ", e);
      // We don't toast here as it's a background operation
    }
  }, [passwords]);

  const getLoginHistory = useCallback((id: string) => {
    const password = passwords.find(p => p.id === id);
    return password ? password.loginHistory || [] : [];
  }, [passwords]);

  const value = {
    passwords,
    isLoading: authLoading || loading,
    addPassword,
    updatePassword,
    deletePassword,
    recordLogin,
    getLoginHistory,
  };

  return (
    <PasswordStoreContext.Provider value={value}>
      {children}
    </PasswordStoreContext.Provider>
  );
}

export const usePasswordStore = () => {
  const context = useContext(PasswordStoreContext);
  if (context === undefined) {
    throw new Error('usePasswordStore must be used within a PasswordStoreProvider');
  }
  return context;
};
