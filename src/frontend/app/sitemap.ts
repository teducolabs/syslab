import type { MetadataRoute } from 'next';
import { BRAND } from '../config/brand';
import { HTML_LANG, LOCALES } from '../seo/locales';
import { PUBLIC_PAGES } from '../seo/pages';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((page) => ({
    url: `${BRAND.siteUrl}${page.path}`,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [HTML_LANG[l], `${BRAND.siteUrl}${page.alternates[l]}`])) },
  }));
}
