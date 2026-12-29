'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Cookie } from 'lucide-react';
import {
  getAnalyticsConsent,
  getConsent,
  setAnalyticsConsent,
  setConsent,
  subscribeConsent,
  type ConsentChoice,
} from '../services/localStore';
import { homePath, type Locale } from '../seo/locales';

/** The visitor's storage choice, re-rendering when it changes */
export const useConsent = () => useSyncExternalStore(subscribeConsent, getConsent, getConsent);

/** Whether analytics is allowed (null: not asked yet), re-rendering when it changes */
export const useAnalyticsConsent = () => useSyncExternalStore(subscribeConsent, getAnalyticsConsent, getAnalyticsConsent);

const COPY = {
  en: {
    label: 'Privacy choices',
    title: 'Your privacy choices',
    text: "We can save a random anonymous id in this browser so your projects are still here next time. If you also allow analytics, Google Analytics (loaded through Google Tag Manager) sets cookies and sends Google data about your visit, so we can see how SysLab is used.",
    analyticsTitle: 'Allow analytics?',
    analyticsText: 'Google Analytics (loaded through Google Tag Manager) sets cookies and sends Google data about your visit, so we can see how SysLab is used. Your projects are saved either way.',
    more: 'Learn more',
    all: 'Accept all',
    projectsOnly: 'Only keep my projects',
    session: 'This session only',
    yes: 'Allow analytics',
    no: 'No analytics',
  },
  zh: {
    label: '隐私选项',
    title: '你的隐私选项',
    text: '我们可以在此浏览器中保存一个随机的匿名 ID，让你的项目下次仍然可用。如果你同时允许分析，Google Analytics（通过 Google Tag Manager 加载）会设置 Cookie 并向 Google 发送有关你访问的数据，帮助我们了解 SysLab 的使用情况。',
    analyticsTitle: '是否允许分析？',
    analyticsText: 'Google Analytics（通过 Google Tag Manager 加载）会设置 Cookie 并向 Google 发送有关你访问的数据，帮助我们了解 SysLab 的使用情况。无论如何选择，你的项目都会保留。',
    more: '了解更多',
    all: '全部接受',
    projectsOnly: '仅保存我的项目',
    session: '仅本次会话',
    yes: '允许分析',
    no: '不允许分析',
  },
};

const secondary = 'h-9 px-3.5 rounded-lg border border-border text-[13px] font-medium text-ink hover:bg-gray-50';
const primary = 'h-9 px-3.5 rounded-lg bg-primary text-white text-[13px] font-semibold hover:bg-primary-hover';

/**
 * Consent, shown at the bottom of every page until the visitor answers. Not a modal: the site works either way.
 * Two separate choices: keeping the anonymous workspace id in localStorage, and Google Analytics (nothing is loaded
 * from Google before it is allowed). Visitors who answered the storage question earlier are only asked about analytics.
 */
export const ConsentBanner: React.FC = () => {
  const consent = useConsent();
  const analytics = useAnalyticsConsent();
  const pathname = usePathname();
  // The prerendered HTML cannot know the visitor's earlier answer: show nothing until mounted
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const storageAnswered = consent !== null;
  if (!mounted || (storageAnswered && analytics !== null)) return null;

  const locale: Locale = /^\/zh(\/|$)/.test(pathname) ? 'zh' : 'en';
  const copy = COPY[locale];
  const answer = (choice: ConsentChoice, allowAnalytics: boolean) => {
    setConsent(choice);
    setAnalyticsConsent(allowAnalytics);
  };

  return (
    <div
      role="region"
      aria-label={copy.label}
      data-nosnippet
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-3xl bg-white border border-border rounded-2xl shadow-float p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex gap-3">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-50 border border-blue-100 text-primary flex items-center justify-center">
            <Cookie className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-ink">{storageAnswered ? copy.analyticsTitle : copy.title}</p>
            <p className="text-[12px] text-muted mt-0.5 leading-relaxed">
              {storageAnswered ? copy.analyticsText : copy.text}{' '}
              <a href={`${homePath(locale)}#privacy`} className="text-primary font-medium hover:underline">
                {copy.more}
              </a>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {storageAnswered ? (
            <>
              <button type="button" onClick={() => setAnalyticsConsent(false)} className={secondary}>
                {copy.no}
              </button>
              <button type="button" onClick={() => setAnalyticsConsent(true)} className={primary}>
                {copy.yes}
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => answer('session', false)} className={secondary}>
                {copy.session}
              </button>
              <button type="button" onClick={() => answer('accepted', false)} className={secondary}>
                {copy.projectsOnly}
              </button>
              <button type="button" onClick={() => answer('accepted', true)} className={primary}>
                {copy.all}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
