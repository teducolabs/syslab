'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { BRAND } from '../config/brand';
import { BrandMark, BrandWordmark } from './BrandLogo';

const NavLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => {
  const isActive = usePathname().replace(/\/$/, '') === href;
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={`h-8 inline-flex items-center px-3 rounded-lg text-[13px] font-medium transition-colors ${
        isActive ? 'bg-gray-100 text-ink' : 'text-muted hover:text-ink hover:bg-gray-50'
      }`}
    >
      {children}
    </Link>
  );
};

/** Top bar for non-editor pages (projects, compare, settings) */
export const AppHeader: React.FC = () => (
  <header className="h-14 shrink-0 bg-white border-b border-border flex items-center gap-4 px-6">
    <Link href="/" className="flex items-center gap-2" aria-label={`${BRAND.name} – home`}>
      <BrandMark />
      <BrandWordmark className="text-[15px]" />
    </Link>
    <nav className="flex items-center gap-1">
      <NavLink href="/projects">
        Projects
      </NavLink>
      <NavLink href="/editor">
        Editor
      </NavLink>
      <NavLink href="/settings">
        Settings
      </NavLink>
    </nav>
    <span
      className="ml-auto hidden sm:inline-flex items-center gap-1.5 text-[12px] text-muted"
      title="No account: projects are linked to an anonymous id kept in this browser"
    >
      <ShieldCheck className="w-3.5 h-3.5" />
      Anonymous · no sign-up
    </span>
  </header>
);
