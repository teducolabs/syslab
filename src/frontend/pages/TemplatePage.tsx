import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Play } from 'lucide-react';
import { BrandMark, BrandWordmark } from '../components/BrandLogo';
import { LANDING } from '../seo/landingCopy';
import { homePath, templatePath, type Locale } from '../seo/locales';
import { TEMPLATES, templateText } from '../seo/templateText';
import { NotFoundPage } from './NotFoundPage';

/** Public, indexable description of one template: its architecture, what the run shows and what to try */
export const TemplatePage: React.FC<{ locale: Locale }> = ({ locale }) => {
  const { id } = useParams();
  const template = TEMPLATES.find((t) => t.id === id);
  if (!template) return <NotFoundPage />;

  const copy = LANDING[locale];
  const text = templateText(template, locale);
  const otherLocale: Locale = locale === 'en' ? 'zh' : 'en';
  const components = template.nodes.map((node) => node.label ?? node.componentId);

  return (
    <div key={id} className="h-screen overflow-y-auto bg-canvas text-ink font-sans">
      <header className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to={homePath(locale)} className="flex items-center gap-2">
          <BrandMark />
          <BrandWordmark />
        </Link>
        <Link to={templatePath(otherLocale, template.id)} lang={copy.switchLanguage.lang} className="text-[13px] font-medium text-muted hover:text-ink">
          {copy.switchLanguage.label}
        </Link>
      </header>
      <main className="max-w-3xl mx-auto px-6 pb-16">
        <Link to={homePath(locale)} className="text-[12px] font-semibold text-primary hover:underline">
          {copy.template.back}
        </Link>
        <h1 className="mt-3 text-[26px] font-bold tracking-tight">{text.title}</h1>
        <p className="mt-2 text-[14px] text-muted leading-relaxed">{text.description}</p>
        <Link
          to={`/editor?template=${template.id}`}
          rel="nofollow"
          className="mt-5 h-11 inline-flex items-center gap-2 px-5 rounded-xl bg-primary text-white text-[14px] font-semibold hover:bg-primary-hover"
        >
          <Play className="w-4 h-4" />
          {copy.template.open}
        </Link>

        {[
          [copy.template.watch, text.watch],
          [copy.template.tryNext, text.tryNext],
          [copy.template.components, components],
        ].map(([heading, items]) => (
          <section key={heading as string} className="mt-8">
            <h2 className="text-[17px] font-bold">{heading as string}</h2>
            <ul className="mt-3 list-disc pl-5 space-y-2 text-[14px] leading-relaxed">
              {(items as string[]).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}

        <nav className="mt-10 border-t border-border pt-6">
          <h2 className="text-[15px] font-bold">{copy.template.others}</h2>
          <ul className="mt-3 grid sm:grid-cols-2 gap-2">
            {TEMPLATES.filter((t) => t.id !== template.id).map((t) => (
              <li key={t.id}>
                <Link to={templatePath(locale, t.id)} className="text-[13px] text-primary hover:underline">
                  {templateText(t, locale).title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </div>
  );
};
