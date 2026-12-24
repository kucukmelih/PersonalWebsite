import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

/** Sitedeki bütün sayfalar; liste site haritasından okunur, elle tutulmaz. */
export const PAGES = [...readFileSync('out/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
export const PROJECTS = PAGES.filter((p) => /^\/projeler\/.+/.test(p));

/** iPhone'da Safari çubukları açıkken görünen alan */
export const MOBILE = { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true } as const;
export const TABLET = { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true } as const;

/** Sayfayı açar, ışık ve yazı tipi hazır olana kadar bekler. */
export async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await page.waitForFunction(() => document.documentElement.dataset.gl !== 'wait');
  await page.evaluate(() => document.fonts.ready);
}

/** Konsol hatalarını, yüklenemeyen dosyaları ve CSP ihlallerini toplar. */
export function watch(page: Page): string[] {
  const seen: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') seen.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => seen.push(`hata: ${e.message}`));
  page.on('response', (r) => {
    if (r.status() >= 400) seen.push(`${r.status()}: ${r.url()}`);
  });
  return seen;
}

/** Kaydırmayı tarayıcının kendisine yaptırır ve bir kare bekler. */
export async function scrollTo(page: Page, top: number): Promise<void> {
  await page.evaluate(async (y) => {
    window.scrollTo({ top: y, behavior: 'instant' });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, top);
}

export const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

export async function expectNoOverflow(page: Page, where: string): Promise<void> {
  expect(await overflow(page), `${where} yatay taşma`).toBeLessThanOrEqual(0);
}
