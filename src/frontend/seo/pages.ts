import type { Metadata } from 'next';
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

/** <head> metadata of a public page (JSON-LD is rendered by components/JsonLd.tsx) */
export const pageMetadata = (page: PublicPage): Metadata => {
  const image = url('/brand/og-image.png');
  const languages = Object.fromEntries(LOCALES.map((l) => [HTML_LANG[l], url(page.alternates[l])]));
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url(page.path), languages: { ...languages, 'x-default': url(page.alternates.en) } },
    openGraph: {
      type: 'website',
      siteName: BRAND.fullName,
      locale: OG_LOCALE[page.locale],
      title: page.title,
      description: page.description,
      url: url(page.path),
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title: page.title, description: page.description, images: [image] },
  };
};
