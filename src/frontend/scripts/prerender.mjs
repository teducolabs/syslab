// Writes one static HTML file per public page into dist/, plus sitemap.xml and robots.txt,
// so crawlers that do not run JavaScript (Baidu, link previews) see the content.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { BRAND, PUBLIC_PAGES, HTML_LANG, headTags, render } = await import(
  pathToFileURL(path.join(root, 'node_modules/.ssr/entry-server.js')).href
);

const escape = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const toHtml = ({ tag, attrs, content }) => {
  const attributes = Object.entries(attrs).map(([name, value]) => `${name}="${escape(value)}"`).join(' ');
  return tag === 'script' ? `<script ${attributes}>${content.replace(/</g, '\\u003c')}</script>` : `<${tag} ${attributes} />`;
};

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const head = /<!-- seo:start[\s\S]*?<!-- seo:end -->/;
if (!head.test(template) || !template.includes('<div id="root"></div>')) {
  throw new Error('prerender: index.html is missing the seo markers or the empty #root element');
}

for (const page of PUBLIC_PAGES) {
  const tags = [`<title>${escape(page.title)}</title>`, ...headTags(page).map(toHtml)].join('\n    ');
  const html = template
    .replace('<html lang="en">', `<html lang="${HTML_LANG[page.locale]}">`)
    .replace(head, () => tags)
    .replace('<div id="root"></div>', () => `<div id="root">${render(page.path)}</div>`);
  const dir = path.join(dist, page.path);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), html);
}

const urls = PUBLIC_PAGES.map((page) => {
  const links = Object.entries(page.alternates)
    .map(([locale, href]) => `    <xhtml:link rel="alternate" hreflang="${HTML_LANG[locale]}" href="${BRAND.siteUrl}${href}" />`)
    .join('\n');
  return `  <url>\n    <loc>${BRAND.siteUrl}${page.path}</loc>\n${links}\n  </url>`;
});
await writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
);
// App screens are not disallowed: crawlers must be able to load them to see their noindex
await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BRAND.siteUrl}/sitemap.xml\n`);

console.log(`prerender: ${PUBLIC_PAGES.length} pages, sitemap.xml, robots.txt`);
