// Official AWS, Azure and Google Cloud architecture icons, one SVG per catalog entry in
// assets/cloud-icons, named by component id. See assets/cloud-icons/README.md for sources and terms.
// Rendered with <img> as provided: the vendors forbid altering their icons (cropping, recoloring, distorting).

const files = import.meta.glob('../assets/cloud-icons/*.svg', { eager: true, import: 'default' }) as Record<
  string,
  string | { src: string }
>;

/** Catalog component id -> icon URL */
export const CLOUD_ICONS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.svg'.length), typeof url === 'string' ? url : url.src]),
);

export function getCloudIcon(componentId: string | undefined): string | undefined {
  return componentId ? CLOUD_ICONS[componentId] : undefined;
}
