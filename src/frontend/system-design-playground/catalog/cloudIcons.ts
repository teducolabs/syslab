// Official AWS Architecture Icons and Azure Architecture Icons, one SVG per catalog entry in
// assets/cloud-icons, named by component id. See assets/cloud-icons/README.md for sources and terms.
// Rendered with <img> as provided: both vendors forbid altering the icons (cropping, recoloring, distorting).

const files = import.meta.glob('../assets/cloud-icons/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>;

/** Catalog component id -> icon URL */
export const CLOUD_ICONS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.svg'.length), url]),
);

export function getCloudIcon(componentId: string | undefined): string | undefined {
  return componentId ? CLOUD_ICONS[componentId] : undefined;
}
