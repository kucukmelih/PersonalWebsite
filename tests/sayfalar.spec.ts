import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { PAGES, PROJECTS, expectNoOverflow, open, watch } from './yardimci';

for (const path of PAGES) {
  test(`${path} hatasız açılır, başlık ve paylaşım bilgileri tamdır`, async ({ page, request }) => {
    const seen = watch(page);
    await open(page, path);
    await page.waitForTimeout(400);
    expect(seen).toEqual([]);

    const info = await page.evaluate(() => {
      const meta = (q: string) => document.querySelector<HTMLMetaElement>(q)?.content ?? '';
      const levels = [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => Number(h.tagName[1]));
      return {
        lang: document.documentElement.lang,
        title: document.title,
        description: meta('meta[name="description"]'),
        canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? '',
        image: meta('meta[property="og:image"]'),
        shareUrl: meta('meta[property="og:url"]'),
        shareTitle: meta('meta[property="og:title"]'),
        shareText: meta('meta[property="og:description"]'),
        csp: meta('meta[http-equiv="Content-Security-Policy"]'),
        h1: levels.filter((l) => l === 1).length,
        jumps: levels.filter((l, i) => i > 0 && l - levels[i - 1]! > 1).length,
        noAlt: [...document.images].filter((img) => !img.hasAttribute('alt')).length,
        broken: [...document.images].filter((img) => img.complete && img.naturalWidth === 0).length,
        font: document.fonts.check('600 40px Geologica') || [...document.fonts].some((f) => f.status === 'loaded'),
      };
    });
    expect(info.lang).toBe('tr');
    expect(info.title.length).toBeGreaterThan(8);
    expect(info.title.length).toBeLessThanOrEqual(70);
    expect(info.description.length).toBeGreaterThan(50);
    expect(info.description.length).toBeLessThanOrEqual(170);
    expect(new URL(info.canonical).pathname).toBe(path);
    // Paylaşım kartı ana sayfayı değil bu sayfayı anlatır
    expect(info.shareUrl).toBe(info.canonical);
    expect(info.shareTitle).toContain(info.title.split(' | ')[0]!);
    expect(info.shareText).toBe(info.description);
    expect(info.csp).toContain("object-src 'none'");
    expect(info.h1).toBe(1);
    expect(info.jumps).toBe(0);
    expect(info.noAlt).toBe(0);
    expect(info.broken).toBe(0);
    expect(info.font).toBe(true);
    expect((await request.get(new URL(info.image).pathname)).status()).toBe(200);
  });

  test(`${path} altı genişlikte yatay taşmaz`, async ({ page }) => {
    await open(page, path);
    for (const [width, height] of [[320, 640], [360, 740], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]] as const) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(60);
      await expectNoOverflow(page, `${path} ${width}px`);
      // Metin taşıyan hiçbir öğe ekranın dışında kalmamalı
      const outside = await page.evaluate(() => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const found: string[] = [];
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const el = node.parentElement!;
          if (!node.textContent?.trim() || !el.checkVisibility() || el.closest('[aria-hidden="true"], .gallery, .sr, .skip, dialog')) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const r = range.getBoundingClientRect();
          if (r.width > 0 && (r.right > innerWidth + 1 || r.left < -1)) found.push(`${el.tagName}.${el.className}: ${node.textContent.trim().slice(0, 40)}`);
        }
        return found;
      });
      expect(outside, `${path} ${width}px ekran dışına taşan metin`).toEqual([]);
    }
  });
}

test('ana sayfanın yapılandırılmış verisi geçerli ve yalnız kimlik bilgisi taşır', async ({ page }) => {
  await page.goto('/');
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!) as { '@graph': Record<string, unknown>[] };
  expect(data['@graph'].map((node) => node['@type'])).toEqual(['WebSite', 'Person']);
  expect(Object.keys(data['@graph'][1]!).sort()).toEqual(['@id', '@type', 'name', 'sameAs', 'url']);
});

test('gerçek ekranı olmayan proje, gölgelerinin temsilî olduğunu söyler', async ({ page }) => {
  for (const path of PROJECTS) {
    await open(page, path);
    const note = page.locator('.p-lead .note');
    await expect(note, path).toBeVisible();
    if ((await page.locator('article img').count()) === 0) await expect(note, path).toContainText(/gölge/);
    else await expect(note, path).not.toContainText(/temsilî/);
  }
});

test('Anchovision üç temsilî perdeyle anlatılır, eski deneme ekranları pakette yoktur', async ({ page }) => {
  await open(page, '/projeler/anchovision/');
  const steps = page.getByRole('group', { name: 'Nasıl çalışıyor' }).getByRole('listitem');
  await expect(steps).toHaveCount(3);
  for (const step of await steps.all()) {
    await expect(step.locator('.screen .fig')).not.toHaveCount(0);
    await expect(step.locator('figcaption')).toBeVisible();
  }
  await expect(page.locator('article img')).toHaveCount(0);
  expect(readdirSync('out', { recursive: true, encoding: 'utf8' }).filter((f) => /anchovision[-/](sor|cozum|analiz)/.test(f))).toEqual([]);
});

test('alt bilgi telif satırını ve imzayı bütün genişliklerde taşır', async ({ page }) => {
  for (const path of ['/', '/iletisim/']) {
    await open(page, path);
    const credit = page.getByRole('contentinfo').locator('[data-site-credit]');
    const rights = credit.locator('span');
    const link = credit.getByRole('link', { name: 'Developed by Anchovision' });
    await expect(rights).toHaveText(`© ${new Date().getFullYear()} Melih Küçük. Tüm hakları saklıdır.`);
    await expect(link).toHaveAttribute('href', 'https://anchovision.com/');
    await expect(link).toHaveAttribute('lang', 'en');
    for (const [width, sameLine] of [[320, false], [390, false], [768, true], [1024, true], [1440, true]] as const) {
      await page.setViewportSize({ width, height: 800 });
      await link.scrollIntoViewIfNeeded();
      const [a, b] = [(await rights.boundingBox())!, (await link.boundingBox())!];
      expect(b.height, `${width}px dokunma yüksekliği`).toBeGreaterThanOrEqual(24);
      // Aynı satırdaysa iki ucu da hizalı, değilse alt alta ve soldan başlar
      if (sameLine) expect(Math.abs(a.y + a.height / 2 - (b.y + b.height / 2)), `${width}px`).toBeLessThan(2);
      else expect([b.y > a.y + a.height - 1, Math.round(b.x - a.x)], `${width}px`).toEqual([true, 0]);
    }
  }
});

test('olmayan adres 404 sayfasını gösterir', async ({ page }) => {
  const response = await page.goto('/boyle-bir-sayfa-yok/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bu perdede bir şey yok.');
  await page.getByRole('link', { name: 'Ana sayfaya dön' }).click();
  await expect(page).toHaveURL('/');
});
