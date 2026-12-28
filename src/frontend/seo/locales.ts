export type Locale = 'en' | 'zh';

export const LOCALES: Locale[] = ['en', 'zh'];

/** BCP 47 tag for <html lang> and hreflang */
export const HTML_LANG: Record<Locale, string> = { en: 'en', zh: 'zh-CN' };

export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', zh: 'zh_CN' };

/** Public URLs end with "/" because each page is prerendered as a folder with an index.html */
export const homePath = (locale: Locale): string => (locale === 'en' ? '/' : '/zh/');

export const templatePath = (locale: Locale, id: string): string => `${homePath(locale)}templates/${id}/`;
