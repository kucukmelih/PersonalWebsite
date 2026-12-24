import { expect, test, type Page } from '@playwright/test';
import { PAGES, PROJECTS, open } from './yardimci';

/**
 * Sabitlenen sahnede sığmayan yazı kaydırılarak görülemez, kaybolur. Bu yüzden
 * yaygın ekranlarda her sahne yerine oturduğu anda ölçülür: hiçbir yazı ya da
 * düğme kesilmemeli, birbirinin üstüne binmemeli.
 *
 * 390×664, iPhone'da Safari çubukları açıkken; 1366×650, küçük dizüstünde
 * tarayıcı çubuklarıyla kalan alandır.
 */
const SIZES = ['1920x1080', '1440x900', '1366x650', '1280x720', '1024x768', '820x1180', '430x932', '390x664', '360x640', '320x568', '844x390'];

/** Sayfa sonunda "sıradaki proje" olarak Anchovision'ı gösteren proje */
const BEFORE_ANCHOVISION = PROJECTS.at(PROJECTS.indexOf('/projeler/anchovision/') - 1)!;

/** Sahnenin içindeki kesilen ve çakışan yazıları bulur. */
const inspect = (page: Page, index: number) =>
  page.evaluate((i) => {
    const pin = document.querySelectorAll('.act')[i]!.querySelector<HTMLElement>('.act-pin')!;
    const area = pin.getBoundingClientRect();
    const pinned = getComputedStyle(pin).position === 'sticky';
    const bar = document.querySelector('.header')!.getBoundingClientRect().bottom;
    const visible = (el: Element) => {
      let opacity = 1;
      for (let n: Element | null = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
      return el.checkVisibility() && opacity > 0.3;
    };
    const name = (el: Element) => `“${el.textContent!.trim().slice(0, 28)}”`;
    const texts = [...pin.querySelectorAll('.act-title, .act-summary, .captions li, .facts, .btn, .note, .build-title, .build-text > p, .build-steps li')]
      .filter(visible)
      .map((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return { el, box: (el.matches('.btn') ? el : range).getBoundingClientRect(), title: el.matches('.act-title') };
      });

    const problems: string[] = [];
    for (const { el, box, title } of texts) {
      if (box.bottom > area.bottom - 2) problems.push(`${name(el)} altta ${Math.round(box.bottom - area.bottom)} px kesiliyor`);
      if (pinned && box.top < bar - (title ? box.height * 0.35 : 0)) problems.push(`${name(el)} menünün altında kalıyor`);
      if (box.right > innerWidth + 1) problems.push(`${name(el)} sağdan taşıyor`);
    }
    for (const [n, a] of texts.entries()) {
      for (const b of texts.slice(n + 1)) {
        // Adımlar aynı yerde sırayla görünür; geçiş anında iki adım üst üste gelir
        if (a.el.contains(b.el) || b.el.contains(a.el) || (a.el.matches('li') && b.el.matches('li'))) continue;
        const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
        const down = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
        // Dev başlığın satır yüksekliği harften uzundur
        const slack = a.title || b.title ? 0.3 * Math.min(a.box.height, b.box.height) : 1;
        if (across > 1 && down > slack) problems.push(`${name(a.el)} ile ${name(b.el)} çakışıyor`);
      }
    }
    return problems;
  }, index);

for (const size of SIZES) {
  const [width, height] = size.split('x').map(Number) as [number, number];
  const touch = width < 1000;

  test.describe(size, () => {
    test.use({ viewport: { width, height }, isMobile: touch, hasTouch: touch });

    test('sahnelerde hiçbir yazı kesilmez, üst üste binmez', async ({ page }) => {
      const found: string[] = [];
      for (const path of ['/', '/web-hizmetleri/']) {
        await open(page, path);
        const count = await page.locator('.act').count();
        for (let i = 0; i < count; i++) {
          for (const at of [0.35, 0.62]) {
            await page.evaluate(
              ([index, share]) => {
                const act = document.querySelectorAll<HTMLElement>('.act')[index!]!;
                const pinned = getComputedStyle(act.querySelector('.act-pin')!).position === 'sticky';
                const top = act.getBoundingClientRect().top + scrollY;
                window.scrollTo({ top: top + (pinned ? (act.offsetHeight - innerHeight) * share! : 0), behavior: 'instant' });
              },
              [i, at],
            );
            await page.waitForTimeout(200);
            found.push(...(await inspect(page, i)).map((problem) => `${path} ${problem}`));
          }
        }
      }
      expect([...new Set(found)]).toEqual([]);
    });

    test('dev başlıkların üstüne net bir tasvir gelmez', async ({ page }) => {
      const found: string[] = [];
      for (const path of PAGES) {
        await open(page, path);
        const hits = await page.evaluate(() => {
          const pen = document.createElement('canvas').getContext('2d')!;
          /** Harflerin gerçekten kapladığı satırlar: büyük harf tepesinden taban çizgisine */
          const lines = [...document.querySelectorAll('h1.ink, h2.ink, h3.ink')]
            .filter((el) => el.checkVisibility())
            .flatMap((el) => {
              const style = getComputedStyle(el);
              pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
              const m = pen.measureText('Hk');
              // Yalnız yazı düğümleri: blok satırın kutusu yazıdan geniştir
              const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
              const rects: DOMRect[] = [];
              while (words.nextNode()) {
                const range = document.createRange();
                range.selectNodeContents(words.currentNode);
                rects.push(...range.getClientRects());
              }
              return rects
                .filter((r) => r.width > 4)
                .map((r) => {
                  const middle = r.top + r.height / 2;
                  const base = middle + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
                  return { text: el.textContent!.trim(), left: r.left, right: r.right, top: base - m.actualBoundingBoxAscent, bottom: base };
                });
            });
          /** Perdeye yakın, yani net çizilen tasvirler; uzaktakiler zaten bulanık bir lekedir */
          const figures = [...document.querySelectorAll<HTMLElement>('[data-fig], [data-shot]')]
            .filter((el) => el.checkVisibility() && Number(el.dataset.z ?? 0) <= 0.1)
            .map((el) => {
              const r = el.getBoundingClientRect();
              const turn = (Math.abs(Number(el.dataset.rot ?? 0)) * Math.PI) / 180;
              const w = (el.offsetWidth * Math.cos(turn) + el.offsetHeight * Math.sin(turn)) / 2;
              const h = (el.offsetHeight * Math.cos(turn) + el.offsetWidth * Math.sin(turn)) / 2;
              const x = (r.left + r.right) / 2;
              const y = (r.top + r.bottom) / 2;
              return { name: el.className, left: x - w, right: x + w, top: y - h, bottom: y + h };
            });
          return lines.flatMap((a) =>
            figures.flatMap((b) => {
              const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              return across > 6 && down > 6 ? [`“${a.text.slice(0, 24)}” ile ${b.name}: ${Math.round(across)}×${Math.round(down)} px`] : [];
            }),
          );
        });
        found.push(...hits.map((hit) => `${path} ${hit}`));
      }
      expect([...new Set(found)]).toEqual([]);
    });

    test('yan yana duran telefon gölgeleri birbirine karışmaz, perdeden taşmaz', async ({ page }) => {
      const found: string[] = [];
      for (const path of ['/', '/projeler/', '/projeler/anchovision/', BEFORE_ANCHOVISION]) {
        await open(page, path);
        const hits = await page.evaluate(() =>
          [...document.querySelectorAll('.screen')].flatMap((screen) => {
            const area = screen.getBoundingClientRect();
            const phones = [...screen.querySelectorAll<HTMLElement>('.a-tel')].map((el) => {
              const r = el.getBoundingClientRect();
              const turn = (Number(el.dataset.rot ?? 0) * Math.PI) / 180;
              const [c, s] = [Math.cos(turn), Math.sin(turn)];
              return { name: el.dataset.fig, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, w: el.offsetWidth / 2, h: el.offsetHeight / 2, axes: [[c, s], [-s, c]] as const };
            });
            type Phone = (typeof phones)[number];
            const reach = (p: Phone, [ax, ay]: readonly [number, number]) =>
              p.w * Math.abs(p.axes[0][0] * ax + p.axes[0][1] * ay) + p.h * Math.abs(p.axes[1][0] * ax + p.axes[1][1] * ay);
            return phones.flatMap((a, i) => {
              const spill = Math.max(area.left - (a.x - reach(a, [1, 0])), a.x + reach(a, [1, 0]) - area.right, area.top - (a.y - reach(a, [0, 1])), a.y + reach(a, [0, 1]) - area.bottom);
              // Eğik iki dikdörtgenin arası: köşegen eksenlerin en açık olanı
              const crowded = phones.slice(i + 1).flatMap((b) => {
                const gap = Math.max(...[...a.axes, ...b.axes].map((axis) => Math.abs((b.x - a.x) * axis[0] + (b.y - a.y) * axis[1]) - reach(a, axis) - reach(b, axis)));
                return gap < 0 ? [`${a.name} ile ${b.name} ${Math.round(-gap)} px iç içe`] : [];
              });
              return spill > 0 ? [...crowded, `${a.name} perdeden ${Math.round(spill)} px taşıyor`] : crowded;
            });
          }),
        );
        found.push(...hits.map((hit) => `${path} ${hit}`));
      }
      expect(found).toEqual([]);
    });

    test('mürekkep başlıklar kutularına sığar', async ({ page }) => {
      const found: string[] = [];
      for (const path of PAGES) {
        await open(page, path);
        const wide = await page.evaluate(() =>
          [...document.querySelectorAll('.ink')]
            .filter((el) => el.checkVisibility())
            .filter((el) => {
              // Mürekkep yalnız kutunun içini boyar; dışına taşan harf görünmez
              const box = el.getBoundingClientRect();
              const range = document.createRange();
              range.selectNodeContents(el);
              return [...range.getClientRects()].some((r) => r.right > box.right + 0.5 || r.left < box.left - 0.5 || r.right > innerWidth);
            })
            .map((el) => el.textContent!.trim().slice(0, 28)),
        );
        found.push(...wide.map((text) => `${path} “${text}”`));
      }
      expect(found).toEqual([]);
    });
  });
}

test('üst menü her genişlikte kenar boşluğunun içinde kalır', async ({ page }) => {
  await open(page, '/');
  const out: string[] = [];
  for (const width of [320, 344, 360, 375, 384, 390, 393, 402, 412, 424, 430, 480, 600, 768, 832, 834, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const { gap, room } = await page.evaluate(() => {
      const header = document.querySelector<HTMLElement>('.header')!;
      const style = getComputedStyle(header);
      const items = [...header.children].filter((el) => el.checkVisibility()).map((el) => el.getBoundingClientRect());
      return {
        room: innerWidth - parseFloat(style.paddingRight) - Math.max(...items.map((r) => r.right)),
        gap: Math.min(...items.slice(1).map((r, i) => r.left - items[i]!.right)),
      };
    });
    if (room < -0.5 || gap < 4) out.push(`${width} px: sağda ${room.toFixed(1)}, arada ${gap.toFixed(1)}`);
  }
  expect(out).toEqual([]);
});
