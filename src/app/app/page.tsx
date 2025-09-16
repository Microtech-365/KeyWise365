'use client';

import { KeyRound, ShieldCheck, Wand2 } from 'lucide-react';
import { PasswordStoreProvider } from '@/context/password-store';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PasswordGenerator } from '@/components/password-generator';
import { StrengthAnalyzer } from '@/components/strength-analyzer';
import { PasswordVault } from '@/components/password-vault';

export default function AppPage() {
  return (
    <PasswordStoreProvider>
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          <Tabs defaultValue="vault" className="w-full">
            <div className="flex justify-center">
              <TabsList className="grid w-full max-w-lg grid-cols-3">
                <TabsTrigger value="vault">
                  <KeyRound className="mr-2 h-4 w-4" />
                  Vault
                </TabsTrigger>
                <TabsTrigger value="generator">
                  <Wand2 className="mr-2 h-4 w-4" />
                  Generator
                </TabsTrigger>
                <TabsTrigger value="analyzer">
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Analyzer
                </TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="vault" className="mt-6">
              <PasswordVault />
            </TabsContent>
            <TabsContent value="generator" className="mt-6">
              <PasswordGenerator />
            </TabsContent>
            <TabsContent value="analyzer" className="mt-6">
              <StrengthAnalyzer />
            </TabsContent>
          </Tabs>
        </main>
    </PasswordStoreProvider>
  );
}
