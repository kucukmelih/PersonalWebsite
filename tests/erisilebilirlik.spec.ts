import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import type { AxeResults } from 'axe-core';
import { MOBILE, PAGES, open } from './yardimci';

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

async function check(page: Page): Promise<string[]> {
  await page.addScriptTag({ path: axe });
  const result = await page.evaluate(
    () =>
      (window as unknown as { axe: { run: (c: Document, o: object) => Promise<AxeResults> } }).axe.run(document, {
        runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
        // Yazı kontrastı tuvalin üstünde ölçülür: bkz. kontrast.spec.ts
        rules: { 'color-contrast': { enabled: false } },
      }) as Promise<AxeResults>,
  );
  return result.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(' | ')}`);
}

test.use({ bypassCSP: true });

for (const path of PAGES) {
  test(`${path} axe denetiminden temiz geçer`, async ({ page }) => {
    await open(page, path);
    expect(await check(page)).toEqual([]);
  });
}

test.describe('telefon', () => {
  test.use(MOBILE);

  test('ana sayfa, açık menü ve doldurulmuş mesaj temiz geçer', async ({ page }) => {
    await open(page, '/');
    expect(await check(page)).toEqual([]);
    await page.getByRole('button', { name: 'Menü' }).tap();
    expect(await check(page)).toEqual([]);
    await open(page, '/iletisim/');
    await page.getByText('İş teklifi').tap();
    await page.getByText('Tam zamanlı').tap();
    expect(await check(page)).toEqual([]);
  });

  test('dokunma hedefleri en az 24 piksel, ana düğmeler en az 44', async ({ page }) => {
    for (const path of PAGES) {
      await open(page, path);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('a[href], button, label.cell, input[type="range"]')]
          .filter((el) => el.checkVisibility() && !el.closest('dialog:not([open])') && !el.classList.contains('skip'))
          .flatMap((el) => {
            const r = el.getBoundingClientRect();
            const need = el.matches('.btn, .cell, .menu-open, .motion-toggle') ? 44 : 24;
            // Proje karosunda bağlantı bütün karoyu kaplar
            const h = el.closest('.tile, .next') ? 99 : r.height;
            return h + 0.5 < need ? [`${el.textContent?.trim()}: ${r.width.toFixed(0)}×${r.height.toFixed(0)}`] : [];
          }),
      );
      expect(small, path).toEqual([]);
    }
  });
});
