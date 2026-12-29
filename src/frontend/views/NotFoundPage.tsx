'use client';

import React from 'react';
import Link from 'next/link';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const NotFoundPage: React.FC = () => {
  useDocumentTitle('Page not found');
  return (
    <main className="h-screen flex flex-col items-center justify-center gap-3 bg-canvas text-ink font-sans px-6 text-center">
      <h1 className="text-[20px] font-bold">Page not found</h1>
      <Link href="/" className="text-[14px] font-semibold text-primary hover:underline">
        Go to the home page
      </Link>
    </main>
  );
};
