'use client';

import { useState } from 'react';
import { usePasswordStore } from '@/context/password-store';
import { Button } from '@/components/ui/button';
import { PasswordList } from '@/components/password-list';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PasswordForm } from '@/components/password-form';
import { PlusCircle } from 'lucide-react';

export function PasswordVault() {
  const { passwords, isLoading } = usePasswordStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Password Vault</h2>
          <p className="text-muted-foreground">
            A secure list of all your saved credentials.
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Password</DialogTitle>
              <DialogDescription>
                Enter the details for the new credential.
              </DialogDescription>
            </DialogHeader>
            <PasswordForm onFinished={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="rounded-lg border">
          <div className="p-4 space-y-3">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
          </div>
        </div>
      ) : passwords.length > 0 ? (
        <PasswordList passwords={passwords} />
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
            <h3 className="text-xl font-semibold tracking-tight">No Passwords Saved</h3>
            <p className="text-sm text-muted-foreground">Click "Add New" to get started.</p>
        </div>
      )}
    </div>
  );
}
