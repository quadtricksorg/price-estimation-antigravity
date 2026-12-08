import React from 'react';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { PwaStatusBar } from './PwaStatusBar';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div className="qt-grid-backdrop relative flex min-h-svh flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1 pt-22 sm:pt-24">
        <PwaStatusBar />
        {children}
      </main>
      <Footer />
    </div>
  );
};
