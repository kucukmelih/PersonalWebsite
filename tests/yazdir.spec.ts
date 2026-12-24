import { expect, test, type Page } from '@playwright/test';
import { PAGES, open, overflow, scrollTo } from './yardimci';

/** A4'te kenar boşluklarından kalan yazı alanı, 96 dpi */
const A4 = { width: 680, height: 994 };

/** Görünen her yazının rengi, yeri ve metni */
const texts = (page: Page) =>
  page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const luminance = (color: string) => {
      canvas.fillStyle = '#fff';
      canvas.fillRect(0, 0, 1, 1);
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const found: { text: string; contrast: number; opacity: number; blur: boolean; lines: { left: number; right: number; top: number; bottom: number }[] }[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const el = node.parentElement!;
      if (!node.textContent?.trim() || !el.checkVisibility() || el.closest('.sr, script, noscript, [hidden]')) continue;
      let opacity = 1;
      let blur = false;
      for (let up: Element | null = el; up; up = up.parentElement) {
        const style = getComputedStyle(up);
        opacity *= Number(style.opacity);
        blur ||= style.filter !== 'none';
      }
      const range = document.createRange();
      range.selectNodeContents(node);
      // Satır yüksekliği değil harflerin kendi kutusu: komşu satırlar dar aralıkta hafifçe değer
      const lines = [...range.getClientRects()].map((r) => ({ left: r.left, right: r.right, top: r.top + scrollY + r.height * 0.25, bottom: r.bottom + scrollY - r.height * 0.25 }));
      found.push({ text: node.textContent.trim().slice(0, 40), contrast: 1.05 / (luminance(getComputedStyle(el).color) + 0.05), opacity, blur, lines });
    }
    return found;
  });

for (const path of PAGES) {
  test(`${path} kâğıtta okunur: koyu yazı, beyaz zemin, üst üste binme yok`, async ({ page }) => {
    await open(page, path);
    const heading = await page.getByRole('heading', { level: 1 }).textContent();
    await page.setViewportSize(A4);
    await page.emulateMedia({ media: 'print' });
    await page.waitForTimeout(200);

    await expect(page.locator('.stage-canvas')).toBeHidden();
    await expect(page.locator('.nav')).toBeHidden();
    await expect(page.locator('.screen:visible, .btn:visible, button:visible')).toHaveCount(0);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('[data-site-credit]')).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);

    const seen = await texts(page);
    expect(seen.some(({ text }) => heading!.startsWith(text.slice(0, 12)))).toBe(true);
    expect(seen.filter(({ contrast }) => contrast < 7).map(({ text, contrast }) => `${text}: ${contrast.toFixed(1)}`)).toEqual([]);
    expect(seen.filter(({ opacity, blur }) => opacity < 1 || blur).map(({ text }) => text)).toEqual([]);

    const lines = seen.flatMap(({ text, lines: list }) => list.map((r) => ({ text, ...r })));
    const clash: string[] = [];
    for (const [i, a] of lines.entries())
      for (const b of lines.slice(i + 1))
        if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) clash.push(`${a.text} × ${b.text}`);
    expect(clash).toEqual([]);

    // Sabitlenen sahnelerin yüksekliği kalırsa sayfa boşluklarla dolar
    const images = await page.locator('main img').evaluateAll((all) =>
      all.map((img) => {
        const r = img.getBoundingClientRect();
        return { top: r.top + scrollY, bottom: r.bottom + scrollY };
      }),
    );
    let end = 0;
    let gap = 0;
    for (const { top, bottom } of [...lines, ...images].sort((a, b) => a.top - b.top)) {
      gap = Math.max(gap, top - end);
      end = Math.max(end, bottom);
    }
    expect(gap, 'art arda iki içerik arasındaki en büyük boşluk').toBeLessThan(90);
  });
}

test('PDF az sayfa tutar ve sayfa ortasında yazdırmak ekrandaki yeri değiştirmez', async ({ page }) => {
  await open(page, '/');
  await scrollTo(page, 2800);
  const state = () => page.evaluate(() => [scrollY, document.documentElement.dataset.pin ?? '', document.querySelector('.stage-canvas')!.checkVisibility()]);
  const before = await state();
  const pdf = (await page.pdf({ format: 'A4', preferCSSPageSize: true })).toString('latin1');
  expect(pdf.match(/\/Type\s*\/Page\b/g)?.length).toBeLessThanOrEqual(2);
  await expect.poll(state).toEqual(before);
});

test('yazılmış mesaj kâğıda geçer, boş mesaj alanı geçmez', async ({ page }) => {
  await open(page, '/iletisim/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.letter')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await page.getByText('Sadece merhaba').click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.letter-text')).toContainText('Siteni gördüm, tanışmak istedim.');
  await expect(page.locator('.letter-text')).toBeVisible();
  await expect(page.locator('.letter-actions')).toBeHidden();
});
