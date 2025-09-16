'use client';

import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { User } from 'lucide-react';

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  const handleSignOut = () => {
    auth.signOut();
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:px-6">
        <div className="flex items-center gap-2 font-semibold">
          <Logo />
          <span className="text-xl font-headline">KeyWise365</span>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <div className='flex items-center gap-2'>
            <User className='h-5 w-5' />
            <span className='text-sm'>{auth.currentUser?.email}</span>
          </div>
          <Button variant="ghost" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>
      </header>
      <div className='flex-1'>{children}</div>
      <footer className="flex items-center justify-center p-4 border-t">
        <p className="text-sm text-muted-foreground">© 2025 MICROTECH 365 LLC. All rights reserved.</p>
      </footer>
    </div>
  );
}
