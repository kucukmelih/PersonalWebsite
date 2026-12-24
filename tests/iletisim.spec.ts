import { expect, test } from '@playwright/test';
import { MOBILE, open } from './yardimci';

const letter = '.letter-text';

test('seçimler mesaja dönüşür, bağlantı doğru e-postayı açar', async ({ page }) => {
  await open(page, '/iletisim/');
  const send = page.getByRole('link', { name: 'E-posta uygulamamda aç' });
  await expect(send).toHaveAttribute('href', 'mailto:kucuk.melih@outlook.com');
  await expect(page.getByText('Eklemek istediğin bir şey')).toBeHidden();

  await page.getByText('İşletmem için web sitesi').click();
  await page.getByText('Var, yenilensin').click();
  await page.getByLabel('Eklemek istediğin bir şey').fill('Menüm değişti & yeni şube açtım.\nYarın konuşalım mı?');
  await page.getByLabel('Adın').fill('Deneme Kişisi');

  await expect(page.locator(letter)).toContainText('İşletmem için bir web sitesi yaptırmak istiyorum.');
  await expect(page.locator(letter)).toContainText('Bir sitem var ama yenilenmesini istiyorum.');
  await expect(page.locator(letter)).toContainText('Deneme Kişisi');

  const href = await send.getAttribute('href');
  const url = new URL(href!);
  expect(url.protocol).toBe('mailto:');
  expect(url.pathname).toBe('kucuk.melih@outlook.com');
  expect(url.searchParams.get('subject')).toBe('Web sitesi hakkında');
  expect(url.searchParams.get('body')).toBe(
    [
      'Merhaba Melih,',
      'İşletmem için bir web sitesi yaptırmak istiyorum.',
      'Bir sitem var ama yenilenmesini istiyorum.',
      'Menüm değişti & yeni şube açtım.\r\nYarın konuşalım mı?',
      'Görüşmek üzere,\r\nDeneme Kişisi',
    ].join('\r\n\r\n'),
  );
  expect(href!.length).toBeLessThan(2000);
});

test('her konu ve her aşama kendi cümlesini kurar', async ({ page }) => {
  await open(page, '/iletisim/');
  const steps = page.locator('fieldset.step');
  const topics = await steps.nth(0).locator('label').allTextContents();
  expect(topics).toHaveLength(4);
  for (const topic of topics) {
    await steps.nth(0).getByText(topic, { exact: true }).click();
    const stages = await steps.nth(1).locator('label').allTextContents();
    expect(stages.length).toBeGreaterThanOrEqual(3);
    for (const stage of stages) {
      await steps.nth(1).getByText(stage, { exact: true }).click();
      await expect(page.locator(`${letter} p`)).toHaveCount(4);
    }
  }
});

test('hizmet sayfasından gelen konu seçili açılır', async ({ page }) => {
  await open(page, '/web-hizmetleri/');
  await page.getByRole('link', { name: 'Siteni konuşalım' }).click();
  await expect(page).toHaveURL('/iletisim/?konu=site');
  await expect(page.getByRole('radio', { name: 'İşletmem için web sitesi' })).toBeChecked();
});

test('kopyalama dürüst sonuç verir', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, '/iletisim/');
  await page.getByText('Sadece merhaba').click();
  await page.getByRole('button', { name: 'Metni kopyala' }).click();
  await expect(page.getByRole('status')).toHaveText('Kopyalandı');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Siteni gördüm, tanışmak istedim.');

  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('izin yok'));
  });
  await page.getByRole('button', { name: 'Metni kopyala' }).click();
  await expect(page.getByRole('status')).toHaveText('Kopyalanamadı, metni elle seçebilirsin');
});

test('mesaj alanı hiçbir yere veri göndermez, başarı mesajı uydurmaz', async ({ page }) => {
  await open(page, '/iletisim/');
  const sent: string[] = [];
  page.on('request', (r) => {
    // GET ve HEAD, Next.js'in sayfaları önceden yüklemesidir; gövdeleri yoktur
    const reads = ['GET', 'HEAD'].includes(r.method()) && !r.postData() && r.url().startsWith('http://localhost');
    const leaks = /deneme|kişisi/i.test(decodeURIComponent(r.url()) + (r.postData() ?? ''));
    if (!reads || leaks) sent.push(`${r.method()} ${r.url()}`);
  });
  await page.getByText('İş teklifi').click();
  await page.getByLabel('Adın').fill('Deneme Kişisi');
  await page.getByLabel('Adın').press('Enter');
  await page.waitForTimeout(400);
  expect(sent).toEqual([]);
  await expect(page).toHaveURL('/iletisim/');
  await expect(page.locator('main')).not.toContainText(/gönderildi|teşekkür|aldık/i);
});

test.describe('dokunmatik ekran', () => {
  test.use(MOBILE);

  test('dokunulan düğmenin ışığı söner, fareyle üzerine gelinende yanar', async ({ page, browser }) => {
    await open(page, '/iletisim/');
    await page.getByText('Sadece merhaba').tap();
    const light = (el: Element) => getComputedStyle(el, '::before').opacity;
    const copy = page.getByRole('button', { name: 'Metni kopyala' });
    await copy.tap();
    // Işık 0,3 saniyede yanar; ondan sonra da sönük kalmalı
    await page.waitForTimeout(800);
    expect(await copy.evaluate(light)).toBe('0');

    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, baseURL: test.info().project.use.baseURL });
    await open(desktop, '/iletisim/');
    await desktop.getByText('Sadece merhaba').click();
    const button = desktop.getByRole('button', { name: 'Metni kopyala' });
    expect(await button.evaluate(light)).toBe('0');
    await button.hover();
    await expect.poll(() => button.evaluate(light)).toBe('1');
    await desktop.close();
  });
});
