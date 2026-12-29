'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  Boxes,
  Check,
  FolderOpen,
  GitCompare,
  Github,
  KeyRound,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BRAND } from '../config/brand';
import { LANDING } from '../seo/landingCopy';
import { homePath, templatePath, type Locale } from '../seo/locales';
import { TEMPLATES, TIER_LABEL, templateText } from '../seo/templateText';
import { diagramApi, peekGuestId } from '../services/api';
import { BrandMark } from '../components/BrandLogo';

const FEATURE_ICONS = [Boxes, Activity, GitCompare, ShieldCheck];

/** Public home page: what SysLab is, how it works and how data is handled. Fully anonymous: visiting it creates nothing. */
export const LandingPage: React.FC<{ locale: Locale }> = ({ locale }) => {
  const copy = LANDING[locale];
  const otherLocale: Locale = locale === 'en' ? 'zh' : 'en';
  const router = useRouter();
  const [projectCount, setProjectCount] = useState(0);

  useEffect(() => {
    // Only a returning visitor has a workspace; do not create an id just by visiting the home page
    if (peekGuestId()) {
      diagramApi
        .getAll()
        .then((all) => setProjectCount(all.length))
        .catch(() => setProjectCount(0));
    }
  }, []);

  return (
    <div className="h-screen overflow-y-auto bg-canvas text-ink font-sans">
      {/* Hero */}
      <section className="bg-brand-navy text-white">
        <header className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href={homePath(locale)} className="flex items-center gap-2" aria-label={BRAND.name}>
            <BrandMark />
            <span className="text-[15px] font-bold tracking-tight">
              Sys<span className="text-brand-cyan">Lab</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1">
            <a href="#how-it-works" className="hidden sm:inline-flex h-8 items-center px-3 rounded-lg text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/10">
              {copy.nav.howItWorks}
            </a>
            <a href="#privacy" className="hidden sm:inline-flex h-8 items-center px-3 rounded-lg text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/10">
              {copy.nav.privacy}
            </a>
            <Link href="/projects" className="h-8 inline-flex items-center px-3 rounded-lg text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/10">
              {copy.nav.projects}
            </Link>
            <Link href={homePath(otherLocale)} lang={copy.switchLanguage.lang} className="h-8 inline-flex items-center px-3 rounded-lg text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/10">
              {copy.switchLanguage.label}
            </Link>
            <a
              href={BRAND.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/10"
              aria-label={`${BRAND.name} on GitHub`}
            >
              <Github className="w-4 h-4" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </nav>
        </header>

        <div className="max-w-6xl mx-auto px-6 pt-10 pb-20 flex flex-col items-center text-center">
          <img
            src={BRAND.assets.logo}
            alt={`${BRAND.name} – ${BRAND.tagline}`}
            className="w-[300px] sm:w-[400px] h-auto"
            width={1200}
            height={443}
          />
          <h1 className="mt-4 text-[24px] sm:text-[30px] font-bold tracking-tight">{copy.heading}</h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-slate-300">{copy.intro}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[12px] font-medium">
            {copy.badges.map((label) => (
              <span key={label} className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-slate-200">
                <Check className="w-3.5 h-3.5 text-brand-cyan" />
                {label}
              </span>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => router.push('/editor')}
              className="h-11 inline-flex items-center gap-2 px-5 rounded-xl bg-primary text-white text-[14px] font-semibold hover:bg-primary-hover shadow-lg shadow-blue-900/30"
            >
              <Play className="w-4 h-4" />
              {copy.openPlayground}
            </button>
            <button
              type="button"
              onClick={() => router.push('/projects')}
              className="h-11 inline-flex items-center gap-2 px-5 rounded-xl border border-white/20 text-white text-[14px] font-semibold hover:bg-white/10"
            >
              <FolderOpen className="w-4 h-4" />
              {copy.nav.projects}{projectCount > 0 ? ` (${projectCount})` : ''}
            </button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-14" aria-labelledby="features-title">
        <h2 id="features-title" className="text-[20px] font-bold tracking-tight">{copy.featuresTitle}</h2>
        <p className="text-[13px] text-muted mt-1 mb-5">{copy.featuresText}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {copy.features.map(([title, text], index) => {
            const Icon = FEATURE_ICONS[index];
            return (
            <div key={title} className="bg-white border border-border rounded-2xl p-5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-primary flex items-center justify-center mb-3">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-[14px] font-semibold text-ink">{title}</h3>
              <p className="text-[13px] text-muted mt-1 leading-relaxed">{text}</p>
            </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-6 pb-14 scroll-mt-4" aria-labelledby="how-title">
        <h2 id="how-title" className="text-[20px] font-bold tracking-tight">{copy.howTitle}</h2>
        <ol className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {copy.steps.map(([title, text], index) => (
            <li key={title} className="bg-white border border-border rounded-2xl p-5">
              <span className="w-7 h-7 rounded-full bg-primary text-white text-[13px] font-bold inline-flex items-center justify-center">{index + 1}</span>
              <h3 className="mt-3 text-[14px] font-semibold text-ink">{title}</h3>
              <p className="text-[13px] text-muted mt-1 leading-relaxed">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Templates */}
      <section className="max-w-6xl mx-auto px-6 pb-14" aria-labelledby="templates-title">
        <h2 id="templates-title" className="text-[20px] font-bold tracking-tight">{copy.templatesTitle}</h2>
        <p className="text-[13px] text-muted mt-1 mb-4">{copy.templatesText}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TEMPLATES.map((template) => {
            const text = templateText(template, locale);
            return (
              <article key={template.id} className="flex flex-col bg-white border border-border rounded-xl p-4 hover:border-gray-300 hover:shadow-float transition-all">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-semibold text-ink">{text.title}</h3>
                  <span className="text-[10px] font-semibold uppercase text-muted">{TIER_LABEL[locale][template.tier]}</span>
                </div>
                <p className="text-[12px] text-muted mt-1 line-clamp-2">{text.description}</p>
                <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-[12px] font-semibold">
                  <Link href={`/editor?template=${template.id}`} rel="nofollow" className="inline-flex items-center gap-1 text-primary hover:underline">
                    {copy.tryIt} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link href={templatePath(locale, template.id)} className="text-muted hover:text-ink hover:underline" aria-label={`${copy.readLesson}: ${text.title}`}>
                    {copy.readLesson}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Privacy */}
      <section id="privacy" className="max-w-6xl mx-auto px-6 pb-14 scroll-mt-4" aria-labelledby="privacy-title">
        <div className="bg-white border border-border rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 id="privacy-title" className="text-[20px] font-bold tracking-tight">{copy.privacyTitle}</h2>
          </div>
          <p className="text-[13px] text-muted mt-2 max-w-3xl leading-relaxed">{copy.privacyText}</p>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-[13px] font-semibold text-ink mb-2">{copy.storedTitle}</h3>
              <ul className="space-y-2">
                {copy.stored.map((item) => (
                  <li key={item} className="flex gap-2 text-[13px] text-ink">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-[13px] font-semibold text-ink mb-2">{copy.notStoredTitle}</h3>
              <ul className="space-y-2">
                {copy.notStored.map((item) => (
                  <li key={item} className="flex gap-2 text-[13px] text-ink">
                    <X className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-6 flex gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-[13px] text-amber-900">
            <KeyRound className="w-4 h-4 shrink-0 mt-0.5" />
            {copy.keepPrivate}
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-6 pb-16" aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-[20px] font-bold tracking-tight mb-4">{copy.faqTitle}</h2>
        <div className="space-y-2">
          {copy.faq.map(([q, a]) => (
            <details key={q} className="group bg-white border border-border rounded-xl px-4 py-3">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-[14px] font-semibold text-ink">
                {q}
                <ArrowRight className="w-4 h-4 text-muted transition-transform group-open:rotate-90" />
              </summary>
              <p className="mt-2 text-[13px] text-muted leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => router.push('/editor')}
            className="h-11 inline-flex items-center gap-2 px-5 rounded-xl bg-primary text-white text-[14px] font-semibold hover:bg-primary-hover"
          >
            <Play className="w-4 h-4" />
            {copy.openPlayground}
          </button>
        </div>
      </section>

      <footer className="border-t border-border py-6 text-center text-[12px] text-muted">
        {copy.footer} ·{' '}
        <a href={BRAND.githubUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
          {copy.source}
        </a>
      </footer>
    </div>
  );
};
