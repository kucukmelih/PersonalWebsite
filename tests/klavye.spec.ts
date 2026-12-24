import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { MOBILE, PAGES, PROJECTS, open } from './yardimci';

test('ilk sekme içeriğe geçme bağlantısıdır ve çalışır', async ({ page }) => {
  await open(page, '/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'İçeriğe geç' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#icerik')).toBeFocused();
});

for (const path of PAGES.filter((p) => !/^\/projeler\/(?!anchovision)./.test(p))) {
  test(`${path} klavyeyle baştan sona gezilir, odak hep görünür`, async ({ page }) => {
    await open(page, path);
    const count = await page.evaluate(
      () =>
        [...document.querySelectorAll<HTMLElement>('a[href], button, input, textarea')].filter((el) => el.checkVisibility() && !el.closest('dialog:not([open])')).length,
    );
    const problems: string[] = [];
    const names = new Set<string>();
    for (let i = 0; i < count; i++) {
      await page.keyboard.press('Tab');
      const state = await page.evaluate(async () => {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const el = document.activeElement as HTMLElement;
        if (!el || el === document.body) return null;
        const r = el.getBoundingClientRect();
        const ring = (node: Element | null) => (node ? getComputedStyle(node).outlineStyle !== 'none' : false);
        const label = el.getAttribute('aria-label') ?? el.textContent?.trim() ?? '';
        return {
          name: `${el.tagName} ${label || el.closest('label')?.textContent || el.getAttribute('name')}`.slice(0, 60),
          onScreen: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth,
          // Bazı öğelerde halka, görünen kutunun üzerindedir (konu düğmesi, proje karosu)
          ring: ring(el) || ring(el.nextElementSibling) || ring(el.closest('.tile')),
        };
      });
      if (!state) break;
      names.add(state.name);
      if (!state.onScreen) problems.push(`${state.name}: ekranda değil`);
      if (!state.ring) problems.push(`${state.name}: odak halkası yok`);
    }
    expect(problems).toEqual([]);
    expect(names.size).toBeGreaterThan(5);
  });
}

test('gizli sahnenin düğmesine odaklanınca o sahne ekrana gelir', async ({ page }) => {
  await open(page, '/');
  const link = page.locator('a.btn[href="/projeler/otreka/"]');
  await link.focus();
  await expect(page.locator('.acts .act', { has: link })).not.toHaveAttribute('data-hidden');
  await expect(link).toBeInViewport();
});

test.describe('telefon menüsü', () => {
  test.use(MOBILE);

  test('odak menüde kalır, Escape kapatır ve odağı geri verir', async ({ page }) => {
    await open(page, '/');
    const opener = page.getByRole('button', { name: 'Menü' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('dialog', { name: 'Site menüsü' });
    await expect(menu).toBeVisible();
    await expect(page.getByRole('button', { name: 'Kapat' })).toBeFocused();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement?.closest('dialog')));
      expect(inside).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(opener).toHaveAttribute('aria-expanded', 'false');
  });
});

/** Galeri yalnız gerçek ekran görüntüsü paylaşılan projede çıkar; öyle bir proje yoksa bu denemeler de yoktur */
for (const path of PROJECTS.filter((p) => readFileSync(`out${p}index.html`, 'utf8').includes('class="gallery'))) {
  test(`${path} galerisi dar ekranda klavyeyle kaydırılır`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, path);
    const gallery = page.getByRole('group', { name: 'Ekran görüntüleri' }).getByRole('list');
    await expect(gallery).toHaveAttribute('tabindex', '0');
    await gallery.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => gallery.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test(`${path} galerisi geniş ekranda boş bir sekme durağı bırakmaz`, async ({ page }) => {
    await open(page, path);
    await expect(page.getByRole('group', { name: 'Ekran görüntüleri' }).getByRole('list')).not.toHaveAttribute('tabindex');
  });
}
