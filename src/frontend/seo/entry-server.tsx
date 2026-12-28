import React from 'react';
import { renderToString } from 'react-dom/server';
import { Route, Routes, StaticRouter } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { TemplatePage } from '../pages/TemplatePage';

export { BRAND } from '../config/brand';
export { PUBLIC_PAGES, headTags } from './pages';
export { HTML_LANG } from './locales';

/** Build-time rendering of the public pages (see scripts/prerender.mjs). Routes mirror App.tsx. */
export const render = (path: string): string =>
  renderToString(
    <StaticRouter location={path}>
      <Routes>
        <Route path="/" element={<LandingPage locale="en" />} />
        <Route path="/zh" element={<LandingPage locale="zh" />} />
        <Route path="/templates/:id" element={<TemplatePage locale="en" />} />
        <Route path="/zh/templates/:id" element={<TemplatePage locale="zh" />} />
      </Routes>
    </StaticRouter>,
  );
