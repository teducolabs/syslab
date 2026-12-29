import React from 'react';
import { AppHeader } from '../../../components/AppHeader';

/** Layout for regular app pages: top bar + scrollable content */
export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-canvas text-ink font-sans">
      <AppHeader />
      {children}
    </div>
  );
}
