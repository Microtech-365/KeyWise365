'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { usePasswordStore } from '@/context/password-store';
import type { PasswordEntry } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
  } from "@/components/ui/alert-dialog"
  
import { PasswordForm } from '@/components/password-form';
import { useToast } from '@/hooks/use-toast';
import { Copy, FileClock, FilePenLine, MoreHorizontal, Trash2 } from 'lucide-react';
import { Badge } from './ui/badge';

interface PasswordListProps {
  passwords: (PasswordEntry & {id: string})[];
}

export function PasswordList({ passwords }: PasswordListProps) {
  const { deletePassword, recordLogin, getLoginHistory } = usePasswordStore();
  const { toast } = useToast();
  const [editingPassword, setEditingPassword] = useState<(PasswordEntry & {id: string}) | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [historyPassword, setHistoryPassword] = useState<(PasswordEntry & {id: string}) | null>(null);

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied!', description: `${type} copied to clipboard.` });
  };

  const handleCopyAndRecord = (passwordEntry: (PasswordEntry & {id: string}), type: 'Username' | 'Password') => {
      const text = type === 'Username' ? passwordEntry.username : passwordEntry.password;
      if (text) {
        handleCopy(text, type);
        recordLogin(passwordEntry.id);
      }
  };

  const loginHistory = historyPassword ? getLoginHistory(historyPassword.id) : [];

  return (
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Username</TableHead>
              <TableHead>Password</TableHead>
              <TableHead className="hidden sm:table-cell">Category</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {passwords.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">
                  <div>{p.name}</div>
                  <div className="text-xs text-muted-foreground hidden sm:block">{p.url}</div>
                </TableCell>
                <TableCell className="hidden md:table-cell">{p.username}</TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" onClick={() => handleCopyAndRecord(p, 'Password')}>
                    <Copy className="mr-2 h-3 w-3" />
                    Copy
                  </Button>
                </TableCell>
                <TableCell className="hidden sm:table-cell"><Badge variant="secondary">{p.category}</Badge></TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => handleCopyAndRecord(p, 'Username')}>
                        <Copy className="mr-2 h-4 w-4" /> Copy Username
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setHistoryPassword(p)}>
                        <FileClock className="mr-2 h-4 w-4" /> View History
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setEditingPassword(p)}>
                        <FilePenLine className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setDeletingId(p.id)} className="text-destructive focus:text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!editingPassword} onOpenChange={(open) => !open && setEditingPassword(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Password</DialogTitle>
            <DialogDescription>Update the details for this credential.</DialogDescription>
          </DialogHeader>
          <PasswordForm
            existingPassword={editingPassword!}
            onFinished={() => setEditingPassword(null)}
          />
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete this password
                from your vault.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
                onClick={async () => {
                  if (deletingId) {
                    await deletePassword(deletingId);
                  }
                }}
            >
                Continue
            </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!historyPassword} onOpenChange={(open) => !open && setHistoryPassword(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Login History for {historyPassword?.name}</DialogTitle>
            <DialogDescription>Shows when you've copied the password.</DialogDescription>
          </DialogHeader>
          {loginHistory.length > 0 ? (
            <div className="max-h-64 overflow-y-auto">
                <ul className="space-y-2">
                {[...loginHistory].reverse().map((entry, index) => (
                    <li key={index} className="text-sm text-muted-foreground">
                    Used {formatDistanceToNow(new Date(entry.date), { addSuffix: true })}
                    </li>
                ))}
                </ul>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">No login history recorded yet.</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
