import type { MetadataRoute } from 'next';
import { SITE } from '@content/site';

export const dynamic = 'force-static';

/**
 * Önizleme yayınında da tarama açık kalır: arama motoru sayfadaki "noindex"
 * etiketini ancak sayfayı okuyabilirse görür.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    ...(SITE.indexable && { sitemap: `${SITE.url}/sitemap.xml` }),
  };
}
