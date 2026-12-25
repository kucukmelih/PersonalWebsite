import { expect, test, type Page } from '@playwright/test';
import { MOBILE, PAGES, open, scrollTo } from './yardimci';

/** Tuvalin kaç kare çizdiğini sayar (sayfa kodundan önce kurulur). */
const countDraws = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { __cizim: number };
    w.__cizim = 0;
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      w.__cizim++;
      return draw.apply(this, args);
    };
  });
const draws = (page: Page) => page.evaluate(() => (window as unknown as { __cizim: number }).__cizim);

/** Metin taşıyıp da görünmeyen öğeler */
const invisible = (page: Page) =>
  page.evaluate(() => {
    const walker = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
    const found: string[] = [];
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent?.trim();
      const el = walker.currentNode.parentElement!;
      if (!text || el.closest('[hidden], .sr, noscript, script, option')) continue;
      let opacity = 1;
      for (let n: Element | null = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
      const r = el.getBoundingClientRect();
      if (opacity < 0.9 || r.width === 0 || !el.checkVisibility({ visibilityProperty: true })) found.push(`${text.slice(0, 40)} (${opacity.toFixed(2)})`);
    }
    return found;
  });

test.describe('cihaz hareket azaltmayı istiyor', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  for (const path of PAGES) {
    test(`${path} bütün içerik sabit ve görünür`, async ({ page }) => {
      await countDraws(page);
      await open(page, path);
      await page.waitForTimeout(700);
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
      expect(await invisible(page)).toEqual([]);
      const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
      expect(running).toBe(0);
      // Kendiliğinden çizim yok: ışık yalnız kaydırma ya da boyut değişince yenilenir
      const before = await draws(page);
      await page.waitForTimeout(600);
      expect(await draws(page)).toBe(before);
    });
  }
});

test('hareket düğmesi durdurur, seçim sayfalar arasında ve yenilemede hatırlanır', async ({ page }) => {
  await open(page, '/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-motion', 'on');
  await page.locator('.hero').getByRole('button', { name: 'Hareketi durdur' }).click();
  await expect(html).toHaveAttribute('data-motion', 'off');
  await expect(page.locator('.hero').getByRole('button', { name: 'Hareketi başlat' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Ana menü' }).getByRole('link', { name: 'Projeler' }).click();
  await expect(page).toHaveURL('/projeler/');
  await page.reload();
  await expect(html).toHaveAttribute('data-motion', 'off');
  await page.locator('footer').getByRole('button', { name: 'Hareketi başlat' }).click();
  await expect(html).toHaveAttribute('data-motion', 'on');
});

test('hareketi durdurmak okuduğun bölümü kaybettirmez', async ({ page }) => {
  await open(page, '/');
  const section = page.locator('.school');
  await scrollTo(page, await section.evaluate((el) => el.getBoundingClientRect().top + scrollY + 40));
  await expect(section).toBeInViewport();
  await page.evaluate(() => document.querySelector<HTMLButtonElement>('footer .motion-toggle')!.click());
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await expect(section.getByRole('heading', { level: 2 })).toBeInViewport();
});

test('girdi yokken ve ışık ekranda değilken çizim durur', async ({ page }) => {
  await countDraws(page);
  await open(page, '/hakkimda/');
  await expect.poll(async () => draws(page)).toBeGreaterThan(10);
  // 4 sn bekleme + 1,6 sn sönme
  await page.waitForTimeout(6800);
  const rest = await draws(page);
  await page.waitForTimeout(700);
  expect(await draws(page)).toBe(rest);
  // Fare oynayınca ışık yeniden uyanır
  await page.mouse.move(700, 300);
  await expect.poll(async () => draws(page)).toBeGreaterThan(rest);
});

test.describe('dokunmatik hareket', () => {
  test.use(MOBILE);

  test('parmak hareketi sahneyi uyandırmaz, perdeye dokunmak dalgayı başlatır', async ({ page }) => {
    await countDraws(page);
    await open(page, '/');
    await expect.poll(async () => draws(page)).toBeGreaterThan(10);
    await page.waitForTimeout(6800);
    const before = await draws(page);
    await page.evaluate(() => {
      document.body.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'touch', pointerId: 7, clientX: 100, clientY: 250 }));
    });
    await page.waitForTimeout(300);
    expect(await draws(page)).toBe(before);
    await page.evaluate(() => {
      const screen = document.querySelector('.hero-screen')!.getBoundingClientRect();
      const event = { bubbles: true, pointerType: 'touch', pointerId: 7, clientX: screen.left + screen.width / 2, clientY: screen.top + screen.height / 2 };
      document.body.dispatchEvent(new PointerEvent('pointerdown', event));
      document.body.dispatchEvent(new PointerEvent('pointerup', event));
    });
    await expect.poll(async () => draws(page)).toBeGreaterThan(before);
  });
});
