// The logo that stands for a catalog entry on the canvas, best source first:
// official AWS/Azure/Google Cloud icons, full-color brand logos (assets/brand-logos), then one-color Simple Icons glyphs.
import type { SimpleIcon } from 'simple-icons';
import { getBrandIcon } from './brandIcons';
import { getCloudIcon } from './cloudIcons';

// Kept as separate files: inlining the small ones would add them all to the editor bundle
const files = import.meta.glob('../assets/brand-logos/*.svg', { eager: true, query: '?url&no-inline', import: 'default' }) as Record<
  string,
  string
>;

const BRAND_LOGOS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.svg'.length), url]),
);

export type Logo = { type: 'image'; url: string } | { type: 'glyph'; icon: SimpleIcon };

/** Undefined for generic components, which are drawn with the standard symbol of their kind */
export function getLogo(componentId: string | undefined): Logo | undefined {
  if (!componentId) return undefined;
  const url = getCloudIcon(componentId) ?? BRAND_LOGOS[componentId];
  if (url) return { type: 'image', url };
  const icon = getBrandIcon(componentId);
  return icon && { type: 'glyph', icon };
}
