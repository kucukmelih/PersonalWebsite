import { expect, test } from '@playwright/test';
import { MOBILE, PROJECTS, open, scrollTo, watch } from './yardimci';

test('menüden bütün sayfalara gidilir, açık sayfa işaretlidir', async ({ page }) => {
  const seen = watch(page);
  await open(page, '/');
  for (const [name, url, title] of [
    ['Projeler', '/projeler/', 'Projeler'],
    ['Web hizmetleri', '/web-hizmetleri/', 'İşletmene, telefonda da rahat gezilen bir web sitesi.'],
    ['Hakkımda', '/hakkimda/', 'Fikirle ekran arasındaki mesafede çalışıyorum.'],
  ] as const) {
    await page.getByRole('navigation', { name: 'Ana menü' }).getByRole('link', { name }).click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByRole('navigation', { name: 'Ana menü' }).getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
    // Odak yeni sayfanın başlığına taşınır, ekran okuyucu nerede olduğunu söyler
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  }
  await page.locator('.header').getByRole('link', { name: 'Bana yaz' }).click();
  await expect(page).toHaveURL('/iletisim/');
  expect(seen).toEqual([]);
});

test('proje sayfaları doğru içeriği gösterir ve sırayla birbirine bağlanır', async ({ page }) => {
  await open(page, PROJECTS[0]!);
  const visited: string[] = [];
  for (let i = 0; i < PROJECTS.length; i++) {
    const path = new URL(page.url()).pathname;
    visited.push(path);
    const heading = await page.getByRole('heading', { level: 1 }).textContent();
    await expect(page).toHaveTitle(/ \| Melih Küçük$/);
    const next = page.getByRole('navigation', { name: 'Sıradaki proje' }).getByRole('link').first();
    const name = await next.textContent();
    expect(name).not.toBe(heading);
    await next.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name!);
    expect(await page.evaluate(() => scrollY)).toBeLessThan(5);
  }
  expect(visited).toEqual(PROJECTS);
  expect(new URL(page.url()).pathname).toBe(PROJECTS[0]);
});

test('geri ve ileri düğmeleri sayfayı ve kaldığın yeri geri getirir', async ({ page }) => {
  await open(page, '/projeler/');
  const link = page.getByRole('link', { name: 'Otreka' });
  await link.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  expect(before).toBeGreaterThan(200);
  await link.click();
  await expect(page).toHaveURL('/projeler/otreka/');
  await page.waitForTimeout(900);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projeler');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before - 60);
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Otreka');
});

test('proje adresleri doğrudan açılır ve paylaşılabilir', async ({ page }) => {
  for (const path of PROJECTS) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('ana sayfadaki sabit sahneler sırayla gelir, her sahnenin düğmesi kendi projesini açar', async ({ page }) => {
  await open(page, '/');
  for (const [slug, title] of [
    ['anchovision', 'Anchovision'],
    ['kahve-dukkani-sitesi', 'Kahve dükkânı'],
    ['otreka', 'Otreka'],
  ] as const) {
    const act = page.locator('.acts .act', { has: page.locator(`a[href="/projeler/${slug}/"]`) });
    const top = await act.evaluate((el) => el.getBoundingClientRect().top + scrollY);
    await scrollTo(page, top + 900);
    await expect(act).not.toHaveAttribute('data-hidden');
    await expect(act.getByRole('heading', { name: title })).toBeInViewport();
    await expect(page.locator('.acts .act:not([data-hidden])')).toHaveCount(1);
    // Üstte duran sahnenin düğmesi gerçekten tıklanabilir olmalı
    const button = act.getByRole('link', { name: /Projeyi incele/ });
    const hit = await button.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    });
    expect(hit, `${title} düğmesi tıklanabilir`).toBe(true);
  }
});

test.describe('telefon', () => {
  test.use(MOBILE);

  test('menü açılır, gezinir ve kapanır', async ({ page }) => {
    await open(page, '/');
    const opener = page.getByRole('button', { name: 'Menü' });
    await opener.tap();
    const menu = page.getByRole('dialog', { name: 'Site menüsü' });
    await expect(menu).toBeVisible();
    await expect(opener).toHaveAttribute('aria-expanded', 'true');
    await menu.getByRole('link', { name: 'Web hizmetleri' }).tap();
    await expect(page).toHaveURL('/web-hizmetleri/');
    await expect(menu).toBeHidden();
    await page.getByRole('button', { name: 'Menü' }).tap();
    await page.getByRole('button', { name: 'Kapat' }).tap();
    await expect(menu).toBeHidden();
  });

  test('telefonda sahneler sabit görüntülerle doğal sırada akar', async ({ page }) => {
    await open(page, '/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
    await expect(page.locator('html')).toHaveAttribute('data-gl', 'off');
    expect(await page.locator('.motion-toggle').count()).toBeGreaterThan(0);
    for (const toggle of await page.locator('.motion-toggle').all()) await expect(toggle).toBeHidden();
    const acts = page.locator('.acts .act');
    await expect(acts.locator('.act-title')).toHaveText(['Anchovision', 'Kahve dükkânı', 'Otreka']);
    const bounds = await acts.evaluateAll((nodes) => nodes.map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, pin: getComputedStyle(el.querySelector('.act-pin')!).position };
    }));
    for (let i = 0; i < bounds.length; i++) {
      expect(bounds[i]!.pin).not.toBe('sticky');
      if (i) expect(bounds[i]!.top).toBeGreaterThanOrEqual(bounds[i - 1]!.bottom - 1);
    }
    for (const act of await acts.all()) await expect(act.getByRole('link', { name: /Projeyi incele/ })).toBeVisible();
  });
});
