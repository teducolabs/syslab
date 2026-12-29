import React from 'react';
import type { Metadata, Viewport } from 'next';
import '../app/fonts';
import 'reactflow/dist/style.css';
import '../index.css';
import { BRAND, pageTitle } from '../config/brand';
import { HTML_LANG, type Locale } from '../seo/locales';
import { ClientShell } from './ClientShell';

/** Shared by the root layouts: one per language, so the static HTML carries the right <html lang> */
export const rootMetadata: Metadata = {
  title: pageTitle(),
  applicationName: BRAND.name,
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export const rootViewport: Viewport = { themeColor: BRAND.colors.navy };

export const RootDocument: React.FC<{ locale: Locale; children: React.ReactNode }> = ({ locale, children }) => (
  <html lang={HTML_LANG[locale]}>
    <body>
      {children}
      <ClientShell />
    </body>
  </html>
);
