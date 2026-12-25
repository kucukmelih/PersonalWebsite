import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { PAGES, open } from './yardimci';

const permissions = JSON.parse(readFileSync('content/permissions.json', 'utf8')) as Record<string, { granted: boolean }>;

test('site yalnız kendi adresinden dosya ister, çerez ve kayıt bırakmaz', async ({ page, context, baseURL }) => {
  const outside = new Set<string>();
  page.on('request', (r) => {
    const { protocol, origin } = new URL(r.url());
    if (protocol.startsWith('http') && origin !== baseURL) outside.add(r.url());
  });
  for (const path of PAGES) {
    await open(page, path);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }
  expect([...outside]).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) }))).toEqual({ local: [], session: [] });
});

test('telefon ve CV hiçbir sayfada yoktur, başarı oranı neyin üzerinde ölçüldüğüyle yazar', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const html = await page.content();
    expect(html, path).not.toMatch(/tel:|\+90|\b05\d{2}[\s-]?\d{3}/);
    expect(html.replace(/Çıkmış LGS ve YKS sorularında yaptığımız denemede %99,8|Çıkmış LGS ve YKS sorularındaki denemede %99,8/g, ''), path).not.toMatch(/%99[.,]\d/);
    expect(html, path).not.toMatch(/\bbiz(?:im)? ekib|ekibimiz|müşterilerimiz|şirketimiz/i);
    if (!permissions['cv-download']!.granted) await expect(page.getByText('CV’yi indir')).toHaveCount(0);
  }
});

test('dış bağlantılar bilinen adreslerdir', async ({ page }) => {
  const links = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const href of await page.locator('a[href^="http"], a[href^="mailto:"]').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href.split('?')[0]!))) links.add(href);
  }
  expect([...links].sort()).toEqual([
    'https://anchovision.com/',
    'https://github.com/Maltepe-University-SWEng/term-project-team-8',
    'https://github.com/kucukmelih',
    'https://otreka.com/',
    'https://www.linkedin.com/in/kucukmelih',
    'mailto:kucuk.melih@outlook.com',
  ]);
});
