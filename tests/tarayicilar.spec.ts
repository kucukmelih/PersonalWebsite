import { expect, test } from '@playwright/test';
import { PAGES, expectNoOverflow, open, watch } from './yardimci';

test('iPhone üzerinde sahneler hareket motoru açılmadan görünür', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Telefon davranışı iPhone projesinde sınanır');
  await page.addInitScript(() => localStorage.setItem('hareket', 'acik'));
  await open(page, '/');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await expect(page.locator('html')).toHaveAttribute('data-gl', 'off');
  await expect(page.locator('.hero-screen .fig').first()).toBeVisible();
  await expect(page.locator('.motion-toggle').first()).toBeHidden();
  await page.setViewportSize({ width: 956, height: 440 });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await expect(page.locator('html')).toHaveAttribute('data-gl', 'off');
});

/** Firefox, Safari motoru (WebKit) ve iPhone boyutunda WebKit üzerinde koşar. */
for (const path of PAGES) {
  test(`${path} açılır, taşmaz, hata vermez`, async ({ page }) => {
    const seen = watch(page);
    await open(page, path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-gl', /^(on|off)$/);
    await expectNoOverflow(page, path);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    await expect(page.getByRole('contentinfo')).toBeInViewport();
    // Tarayıcının WebGL sürücüsüyle ilgili uyarıları sitenin hatası değildir
    expect(seen.filter((line) => line.startsWith('error') || line.startsWith('hata') || /^\d{3}/.test(line))).toEqual([]);
  });
}

test('gezinme, geri dönüş ve mesaj hazırlama çalışır', async ({ page, isMobile }) => {
  await open(page, '/');
  if (isMobile) {
    await page.getByRole('button', { name: 'Menü' }).tap();
    await page.getByRole('dialog').getByRole('link', { name: 'Projeler' }).tap();
  } else {
    await page.getByRole('navigation', { name: 'Ana menü' }).getByRole('link', { name: 'Projeler' }).click();
  }
  await expect(page).toHaveURL('/projeler/');
  await page.getByRole('link', { name: 'Anchovision' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Anchovision');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projeler');

  await open(page, '/iletisim/');
  await page.getByText('İş teklifi').click();
  await page.getByText('Proje bazlı').click();
  await expect(page.locator('.letter-text')).toContainText('Belirli bir proje için çalışacak birini arıyoruz.');
  await expect(page.getByRole('link', { name: 'E-posta uygulamamda aç' })).toHaveAttribute('href', /^mailto:kucuk\.melih@outlook\.com\?subject=Bir%20i%C5%9F%20teklifi/);
});

test('açık menü kaydırılınca arkadaki sayfa yerinde kalır', async ({ page, isMobile }) => {
  test.skip(isMobile, 'WebKit telefon öykünmesinde tekerlek olayı yok');
  await page.setViewportSize({ width: 420, height: 760 });
  await open(page, '/hakkimda/');
  await page.getByRole('button', { name: 'Menü' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.mouse.move(210, 400);
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => Math.round(scrollY))).toBe(0);
  await page.getByRole('button', { name: 'Kapat' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});
