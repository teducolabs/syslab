'use client';

import React, { useEffect } from 'react';
import { ConsentBanner } from './ConsentBanner';
import { ToastContainer } from './Toast';
import { initAnalytics } from '../services/analytics';
import { cleanupLegacyStorage } from '../services/localStore';

/** Browser-only startup work and the overlays present on every page */
export const ClientShell: React.FC = () => {
  useEffect(() => {
    cleanupLegacyStorage();
    initAnalytics();
  }, []);

  return (
    <>
      <ConsentBanner />
      <ToastContainer />
    </>
  );
};
