import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { ToastContainer } from './components/Toast';
import { ConsentBanner } from './components/ConsentBanner';
import { LandingPage } from './pages/LandingPage';
import { TemplatePage } from './pages/TemplatePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SeoHead } from './seo/SeoHead';

// App screens load on demand, so visitors arriving from a search engine only download the public pages
const ProjectListPage = lazy(() => import('./pages/ProjectListPage').then((m) => ({ default: m.ProjectListPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const EditorPage = lazy(() => import('./pages/EditorPage').then((m) => ({ default: m.EditorPage })));
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })));

/** Layout for regular pages: top bar + scrollable content */
const PageShell: React.FC = () => (
  <div className="flex flex-col h-screen overflow-hidden bg-canvas text-ink font-sans">
    <AppHeader />
    <Suspense fallback={null}>
      <Outlet />
    </Suspense>
  </div>
);

/** No sign-in: every page is public; projects are owned by an anonymous guest id (kept with the visitor's consent) */
const App: React.FC = () => (
  <BrowserRouter>
    <SeoHead />
    <Routes>
      <Route path="/" element={<LandingPage locale="en" />} />
      <Route path="/zh" element={<LandingPage locale="zh" />} />
      <Route path="/templates/:id" element={<TemplatePage locale="en" />} />
      <Route path="/zh/templates/:id" element={<TemplatePage locale="zh" />} />
      {/* Editor is full-screen, with controls floating over the canvas */}
      <Route
        path="/editor"
        element={
          <Suspense fallback={null}>
            <EditorPage />
          </Suspense>
        }
      />
      <Route element={<PageShell />}>
        <Route path="/projects" element={<ProjectListPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    <ConsentBanner />
    <ToastContainer />
  </BrowserRouter>
);

export default App;
