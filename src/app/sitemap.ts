import type { MetadataRoute } from 'next';
import { getProjects } from '@content/index';
import { SITE } from '@content/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/projeler/', ...getProjects().map((p) => `/projeler/${p.slug}/`), '/web-hizmetleri/', '/hakkimda/', '/iletisim/'];
  return pages.map((path) => ({ url: `${SITE.url}${path}` }));
}
