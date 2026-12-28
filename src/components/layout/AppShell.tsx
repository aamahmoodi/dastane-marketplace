'use client';

import React from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { Header } from '@/components/layout/Header';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Footer } from '@/components/layout/Footer';
import { AuthModal } from '@/components/auth/AuthModal';
import { ToastContainer } from '@/components/ui';

function ShellInner({ children }: { children: React.ReactNode }) {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-[#FAF7F2] text-[#231F1E]">
      <Header />
      <main className="min-w-0 flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />
      <AuthModal />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <ShellInner>{children}</ShellInner>
    </AppProvider>
  );
}
