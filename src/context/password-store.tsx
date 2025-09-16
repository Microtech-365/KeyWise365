'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { PasswordEntry } from '@/lib/types';
import { toast } from "@/hooks/use-toast";

const STORAGE_KEY = 'keywise-passwords';

interface PasswordStoreContextType {
  passwords: PasswordEntry[];
  isLoading: boolean;
  addPassword: (password: Omit<PasswordEntry, 'id' | 'loginHistory' | 'password'> & { password: string }) => void;
  updatePassword: (password: Omit<PasswordEntry, 'loginHistory'>) => void;
  deletePassword: (id: string) => void;
  recordLogin: (id: string) => void;
  getLoginHistory: (id: string) => PasswordEntry['loginHistory'];
}

const PasswordStoreContext = createContext<PasswordStoreContextType | undefined>(undefined);

export function PasswordStoreProvider({ children }: { children: React.ReactNode }) {
  const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedPasswords = window.localStorage.getItem(STORAGE_KEY);
      if (storedPasswords) {
        setPasswords(JSON.parse(storedPasswords));
      }
    } catch (error) {
      console.error("Failed to load passwords from local storage", error);
      toast({
        title: "Error",
        description: "Could not load passwords from local storage.",
        variant: "destructive"
      });
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(passwords));
      } catch (error) {
        console.error("Failed to save passwords to local storage", error);
        toast({
          title: "Error",
          description: "Could not save passwords to local storage.",
          variant: "destructive"
        });
      }
    }
  }, [passwords, isLoading]);

  const addPassword = useCallback((passwordData: Omit<PasswordEntry, 'id' | 'loginHistory' | 'password'> & { password: string }) => {
    const newPassword: PasswordEntry = {
      ...passwordData,
      id: crypto.randomUUID(),
      loginHistory: [],
    };
    setPasswords((prev) => [...prev, newPassword]);
  }, []);

  const updatePassword = useCallback((updatedPassword: Omit<PasswordEntry, 'loginHistory'>) => {
    setPasswords((prev) =>
      prev.map((p) => (p.id === updatedPassword.id ? { ...p, ...updatedPassword } : p))
    );
  }, []);

  const deletePassword = useCallback((id: string) => {
    setPasswords((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const recordLogin = useCallback((id: string) => {
    setPasswords((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              loginHistory: [...p.loginHistory, { date: new Date().toISOString() }],
            }
          : p
      )
    );
  }, []);
  
  const getLoginHistory = useCallback((id: string) => {
    const password = passwords.find(p => p.id === id);
    return password ? password.loginHistory : [];
  }, [passwords]);

  const value = { passwords, isLoading, addPassword, updatePassword, deletePassword, recordLogin, getLoginHistory };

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
