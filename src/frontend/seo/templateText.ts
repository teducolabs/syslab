import { TEMPLATES, type ArchitectureTemplate, type TemplateTier } from '../templates/templates';
import { TEMPLATES_ZH } from './templates.zh';
import type { Locale } from './locales';

export interface TemplateText {
  title: string;
  description: string;
  watch: string[];
  tryNext: string[];
}

export const TIER_LABEL: Record<Locale, Record<TemplateTier, string>> = {
  en: { small: 'small', startup: 'startup', 'scale-up': 'scale-up' },
  zh: { small: '小型', startup: '初创', 'scale-up': '扩张期' },
};

/** A template's user-facing text in the given language (English is the text in templates.ts) */
export const templateText = (template: ArchitectureTemplate, locale: Locale): TemplateText =>
  (locale === 'zh' && TEMPLATES_ZH[template.id]) || template;

export { TEMPLATES };
