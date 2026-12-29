import type { MetadataRoute } from 'next';
import { BRAND } from '../config/brand';

export const dynamic = 'force-static';

/** App screens are not disallowed: crawlers must be able to load them to see their noindex */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${BRAND.siteUrl}/sitemap.xml` };
}
