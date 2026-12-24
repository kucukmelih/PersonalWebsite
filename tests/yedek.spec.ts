import { expect, test } from '@playwright/test';
import { MOBILE, PAGES, expectNoOverflow, open } from './yardimci';

test.describe('JavaScript kapalı', () => {
  test.use({ javaScriptEnabled: false });

  for (const path of PAGES) {
    test(`${path} içerik ve bağlantılar yerinde`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      for (const heading of await page.locator('main h2').all()) await expect(heading).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Ana menü' }).getByRole('link')).toHaveCount(3);
      await expect(page.getByRole('contentinfo').getByRole('link', { name: 'kucuk.melih@outlook.com' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Menü' })).toBeHidden();
    });
  }

  test('iletişim sayfası çalışmayan bir form göstermez', async ({ page }) => {
    await page.goto('/iletisim/');
    await expect(page.getByText('Ne hakkında yazıyorsun?')).toBeHidden();
    await expect(page.locator('noscript p')).toHaveText(/Doğrudan e-posta da yazabilirsin\.$/);
    await expect(page.locator('noscript p')).toBeVisible();
    await expect(page.getByRole('link', { name: 'E-posta uygulamamda aç' })).toHaveAttribute('href', /^mailto:/);
  });

  test('telefonda menü bağlantıları doğrudan görünür', async ({ browser }) => {
    const page = await browser.newPage({ ...MOBILE, javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Ana menü' }).getByRole('link', { name: 'Hakkımda' }).tap();
    await expect(page).toHaveURL('/hakkimda/');
    await page.close();
  });
});

test.describe('WebGL yok', () => {
  test.beforeEach(({ page }) => page.addInitScript(() => Reflect.deleteProperty(window, 'WebGL2RenderingContext')));

  test('ışık CSS ile yanar, sahneler üst üste binmez', async ({ page }) => {
    await open(page, '/');
    await expect(page.locator('html')).toHaveAttribute('data-gl', 'off');
    const acts = await page.locator('.acts .act').evaluateAll((list) =>
      list.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + scrollY, bottom: r.bottom + scrollY };
      }),
    );
    for (let i = 1; i < acts.length; i++) expect(acts[i]!.top).toBeGreaterThanOrEqual(acts[i - 1]!.bottom - 1);
    const light = await page.locator('.hero-screen').evaluate((el) => getComputedStyle(el, '::before').backgroundImage);
    expect(light).toContain('radial-gradient');
    await expect(page.locator('.act-anchovision .captions li').first()).toBeVisible();
  });

  for (const path of PAGES) {
    test(`${path} açılır ve taşmaz`, async ({ page }) => {
      await open(page, path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoOverflow(page, path);
    });
  }
});

test('çalışırken WebGL bağlamı kaybolursa sayfa yedek ışığa geçer', async ({ page }) => {
  await open(page, '/projeler/');
  await expect(page.locator('html')).toHaveAttribute('data-gl', 'on');
  await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('.stage-canvas')!;
    canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext();
  });
  await expect(page.locator('html')).toHaveAttribute('data-gl', 'off');
  await expect(page.locator('.tile-screen .fig').first()).toBeVisible();
});
