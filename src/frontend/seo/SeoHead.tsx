import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { findPage, headTags } from './pages';
import { HTML_LANG } from './locales';

const MANAGED = 'meta[name="description"], meta[name="robots"], meta[name^="twitter:"], meta[property^="og:"], link[rel="canonical"], link[rel="alternate"], script[type="application/ld+json"]';

/** Keeps <head> in step with client-side navigation. Public pages get their metadata; app screens are noindex. */
export const SeoHead = (): null => {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = findPage(pathname);
    document.head.querySelectorAll(MANAGED).forEach((el) => el.remove());
    document.documentElement.lang = HTML_LANG[page?.locale ?? 'en'];
    const tags = page ? headTags(page) : [{ tag: 'meta' as const, attrs: { name: 'robots', content: 'noindex' } }];
    for (const { tag, attrs, content } of tags) {
      const el = document.createElement(tag);
      Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
      if (content) el.textContent = content;
      document.head.appendChild(el);
    }
    // App screens set their own title (useDocumentTitle)
    if (page) document.title = page.title;
  }, [pathname]);

  return null;
};
