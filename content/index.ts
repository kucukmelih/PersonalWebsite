import 'server-only';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import permissions from './permissions.json';
import { tr } from './tr';
import { projects as trProjects } from './tr/projects';
import type { Content, Project } from './types';

/**
 * İçeriğe tek giriş noktası. Yalnızca derleme sırasında çalışır; izni olmayan
 * bilgi tarayıcıya giden koda hiç karışmaz.
 *
 * İkinci bir dil eklemek için: content/en/ klasörünü aynı tiplerle doldurun,
 * aşağıdaki sözlüğe ekleyin ve src/app/en/ altında aynı sayfa bileşenlerini
 * `getContent('en')` ile çağırın (bkz. docs/icerik.md).
 */
const LOCALES = { tr: { content: tr, projects: trProjects } } as const;

export type Locale = keyof typeof LOCALES;

export function getContent(locale: Locale = 'tr'): Content {
  return LOCALES[locale].content;
}

export function isGranted(key: 'client-site' | 'cv-download'): boolean {
  return permissions[key].granted;
}

/**
 * Müşteri sitesinin gerçek adı, metni ve ekranları repoda tutulmaz.
 * İzin verildiğinde assets/projects/client-site/proje.json okunur.
 */
function clientSite(project: Project): Project {
  if (project.slug !== 'kahve-dukkani-sitesi' || !isGranted('client-site')) return project;
  const file = path.join(process.cwd(), 'assets', 'projects', 'client-site', 'proje.json');
  if (!existsSync(file)) return project;
  return { ...project, ...(JSON.parse(readFileSync(file, 'utf8')) as Partial<Project>) };
}

/**
 * CV yalnızca iki koşul birden sağlanınca yayınlanır: permissions.json izni
 * ve assets/cv/cv.pdf dosyası. Aksi hâlde düğme de dosya da siteye girmez.
 */
export function getCv(): string | null {
  const href = '/media/cv/Melih-Kucuk-CV.pdf';
  return isGranted('cv-download') && existsSync(path.join(process.cwd(), 'public', href)) ? href : null;
}

export function getProjects(locale: Locale = 'tr'): Project[] {
  return LOCALES[locale].projects.map(clientSite);
}

export function getProject(slug: string, locale: Locale = 'tr'): Project | undefined {
  return getProjects(locale).find((p) => p.slug === slug);
}
