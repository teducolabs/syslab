import { BRAND } from '../config/brand';
import { LANDING } from './landingCopy';
import { HTML_LANG, homePath, LOCALES, OG_LOCALE, templatePath, type Locale } from './locales';
import { TEMPLATES, templateText } from './templateText';

export interface PublicPage {
  path: string;
  locale: Locale;
  title: string;
  description: string;
  /** The same page in every language, including this one */
  alternates: Record<Locale, string>;
  jsonLd: object[];
}

const url = (path: string) => `${BRAND.siteUrl}${path}`;

const perLocale = (path: (locale: Locale) => string) =>
  Object.fromEntries(LOCALES.map((l) => [l, path(l)])) as Record<Locale, string>;

const homePage = (locale: Locale): PublicPage => {
  const copy = LANDING[locale];
  return {
    path: homePath(locale),
    locale,
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: perLocale(homePath),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: BRAND.fullName,
        alternateName: BRAND.name,
        url: url(homePath(locale)),
        description: copy.metaDescription,
        inLanguage: HTML_LANG[locale],
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web browser',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@type': 'Organization', name: BRAND.parent },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: copy.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  };
};

const templatePages = (locale: Locale): PublicPage[] =>
  TEMPLATES.map((template) => {
    const text = templateText(template, locale);
    const path = templatePath(locale, template.id);
    return {
      path,
      locale,
      title: `${text.title} – ${LANDING[locale].template.titleSuffix} · ${BRAND.name}`,
      description: text.description,
      alternates: perLocale((l) => templatePath(l, template.id)),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: text.title,
          description: text.description,
          url: url(path),
          inLanguage: HTML_LANG[locale],
          isAccessibleForFree: true,
          publisher: { '@type': 'Organization', name: BRAND.parent },
        },
      ],
    };
  });

export const PUBLIC_PAGES: PublicPage[] = LOCALES.flatMap((locale) => [homePage(locale), ...templatePages(locale)]);

const trim = (path: string) => path.replace(/\/+$/, '');

export const findPage = (pathname: string): PublicPage | undefined => PUBLIC_PAGES.find((p) => trim(p.path) === trim(pathname));

export interface HeadTag {
  tag: 'meta' | 'link' | 'script';
  attrs: Record<string, string>;
  content?: string;
}

/** Everything a public page puts in <head> besides <title>: used by the prerender and by client-side navigation */
export const headTags = (page: PublicPage): HeadTag[] => {
  const meta = (key: 'name' | 'property', id: string, content: string): HeadTag => ({ tag: 'meta', attrs: { [key]: id, content } });
  const alternate = (hreflang: string, path: string): HeadTag => ({ tag: 'link', attrs: { rel: 'alternate', hreflang, href: url(path) } });
  const image = url('/brand/og-image.png');
  return [
    meta('name', 'description', page.description),
    { tag: 'link', attrs: { rel: 'canonical', href: url(page.path) } },
    ...LOCALES.map((l) => alternate(HTML_LANG[l], page.alternates[l])),
    alternate('x-default', page.alternates.en),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', BRAND.fullName),
    meta('property', 'og:locale', OG_LOCALE[page.locale]),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', url(page.path)),
    meta('property', 'og:image', image),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', page.title),
    meta('name', 'twitter:description', page.description),
    meta('name', 'twitter:image', image),
    ...page.jsonLd.map((data): HeadTag => ({ tag: 'script', attrs: { type: 'application/ld+json' }, content: JSON.stringify(data) })),
  ];
};
