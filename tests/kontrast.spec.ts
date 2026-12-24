import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { MOBILE, PAGES, TABLET, open } from './yardimci';

/**
 * Yazıların arkasında düz renk değil, hesaplanan bir ışık var; bu yüzden
 * kontrast CSS'ten okunamaz. Aynı kare bir yazılı, bir yazısız çekilir ve
 * her harfin altındaki gerçek pikseller ölçülür.
 */
interface Line {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: [number, number, number, number];
  ink: [number[], number[]] | null;
  large: boolean;
  /** Sahne değişirken ışık bu yazının altından geçiyor */
  passing: boolean;
}
type Rgb = [number, number, number];

const channel = (v: number) => (v <= 0.04045 * 255 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]: Rgb) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

async function frame(page: Page) {
  const { data, info } = await sharp(await page.screenshot({ scale: 'css' })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = (x: number, y: number): Rgb => {
    const i = (y * info.width + x) * 3;
    return [data[i]!, data[i + 1]!, data[i + 2]!];
  };
  return { at, width: info.width, height: info.height };
}

const lines = (page: Page) =>
  page.evaluate(() => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgba = (value: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = value;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return [r!, g!, b!, a! / 255] as [number, number, number, number];
    };
    const changing = [...document.querySelectorAll<HTMLElement>('[data-act]')].some((act) => {
      const n = Number(act.style.getPropertyValue('--n') || 1);
      return n > 0.01 && n < 0.99;
    });
    const header = document.querySelector('.header')!;
    const shade = scrollY > 0 ? Math.max(header.getBoundingClientRect().bottom, parseFloat(getComputedStyle(header, '::before').height)) : 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const found: Line[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const el = node.parentElement!;
      if (!node.textContent?.trim() || el.closest('[aria-hidden="true"], .sr, .skip, noscript, dialog:not([open])') || !el.checkVisibility({ visibilityProperty: true })) continue;
      const style = getComputedStyle(el);
      let opacity = 1;
      for (let n: Element | null = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
      // Sahne değişirken bulanıklaşan ya da netleşen yazı ölçülmez
      let blurred = false;
      for (let n: Element | null = el; n; n = n.parentElement) blurred ||= /blur\((?!0px)/.test(getComputedStyle(n).filter);
      if (blurred || opacity < 0.05) continue;
      const ink = el.closest<HTMLElement>('.ink');
      const color = rgba(style.color);
      color[3] *= opacity;
      const size = parseFloat(style.fontSize);
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        const x = Math.max(0, Math.floor(r.left));
        const y = Math.max(0, Math.floor(r.top));
        const w = Math.min(innerWidth, Math.ceil(r.right)) - x;
        const h = Math.min(innerHeight, Math.ceil(r.bottom)) - y;
        if (w < 4 || h < r.height * 0.6) continue;
        // Kaydırırken sabit menünün ve karartmasının altından geçen satırlar sayılmaz
        if (y < shade && !el.closest('.header, dialog')) continue;
        found.push({
          text: node.textContent.trim().slice(0, 34),
          x, y, w, h, color,
          ink: ink ? [rgba(getComputedStyle(ink).getPropertyValue('--dark')), rgba(getComputedStyle(ink).getPropertyValue('--light'))] : null,
          large: size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700),
          passing: changing && Boolean(ink),
        });
      }
    }
    return found;
  });

/** Ekrandaki bütün satırları ölçer; sınırın altında kalanları döndürür. */
async function weak(page: Page, where: string): Promise<{ checked: number; low: string[] }> {
  const list = await lines(page);
  const on = await frame(page);
  const hide = await page.addStyleTag({ content: '*, ::placeholder { color: transparent !important; caret-color: transparent !important; text-decoration-color: transparent !important } .ink { background-image: none !important }' });
  const off = await frame(page);
  await hide.evaluate((el) => el.parentNode!.removeChild(el));

  // Işığın kenarı bir piksellik geçiştir: harfin o satırı ne aydınlıkta ne karanlıkta sayılır
  const light = (x: number, y: number) => luminance(off.at(Math.min(Math.max(x, 0), off.width - 1), Math.min(Math.max(y, 0), off.height - 1)));
  const onEdge = (x: number, y: number) => contrast(light(x, y - 1), light(x, y + 1)) > 3 || contrast(light(x - 1, y), light(x + 1, y)) > 3;

  const low: string[] = [];
  for (const line of list) {
    const ratios: number[] = [];
    for (let y = line.y; y < Math.min(line.y + line.h, on.height); y++) {
      for (let x = line.x; x < Math.min(line.x + line.w, on.width); x++) {
        const a = on.at(x, y);
        const b = off.at(x, y);
        // Yalnız harfin gövdesi: kenar yumuşatması ölçümü bozar
        if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 24) continue;
        const back = luminance(b);
        let fore: number;
        if (line.ink) {
          const [dark, light] = line.ink as [Rgb, Rgb];
          fore = luminance(luminance(a) < back ? dark : light);
        } else {
          const k = line.color[3];
          fore = luminance([0, 1, 2].map((i) => line.color[i]! * k + b[i]! * (1 - k)) as Rgb);
        }
        const ratio = contrast(fore, back);
        if (line.ink && ratio < 4.5 && onEdge(x, y)) continue;
        ratios.push(ratio);
      }
    }
    if (ratios.length < 12) {
      low.push(`${where} “${line.text}” görünmüyor (${ratios.length} piksel)`);
      continue;
    }
    ratios.sort((p, q) => p - q);
    const value = ratios[Math.floor(ratios.length * 0.05)]!;
    // Işık harfin altından geçerken siyah ile açık rengin eşit okunduğu tavan 4,2:1'dir
    const limit = line.large ? 3 : line.passing ? 4 : 4.5;
    if (value < limit) low.push(`${where} “${line.text}” ${value.toFixed(2)}`);
  }
  return { checked: list.length, low };
}

interface Part {
  path: string;
  /** Uzun sayfa paralel koşabilsin diye bölünür: kaçıncı parça, toplam kaç parça */
  index: number;
  count: number;
}

async function walk(page: Page, { path, index, count }: Part, step: number, settle: (page: Page) => Promise<unknown>) {
  // Renk geçişleri iki karenin arasına girmesin
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important }' });
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const end = (height * (index + 1)) / count;
  const low: string[] = [];
  let checked = 0;
  for (let y = (height * index) / count; ; y = Math.min(end, y + step)) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await settle(page);
    const result = await weak(page, `${path} @${Math.round(y)}`);
    checked += result.checked;
    low.push(...result.low);
    if (y >= end) break;
  }
  return { checked, low };
}

/**
 * Sık tarama, bir tasarım değişikliğinden sonra elle koşulur:
 *   KONTRAST_ADIM=120 npx playwright test kontrast                         her 120 pikselde bir kare
 *   KONTRAST_ADIM=120 KONTRAST_EKRAN=1280x720 npx playwright test kontrast   başka bir ekranda
 */
const FINE = Number(process.env.KONTRAST_ADIM) || 0;
const SIZE = process.env.KONTRAST_EKRAN?.split('x').map(Number);
const SCREENS = SIZE
  ? [{ name: SIZE.join('x'), use: { viewport: { width: SIZE[0]!, height: SIZE[1]! }, isMobile: SIZE[0]! < 1000, hasTouch: SIZE[0]! < 1000 }, step: 500 }]
  : [
      { name: 'bilgisayar', use: {}, step: 500 },
      { name: 'telefon', use: MOBILE, step: 480 },
      { name: 'tablet', use: TABLET, step: 700 },
    ];
const PARTS: Part[] = PAGES.flatMap((path) => {
  const count = FINE ? (path === '/' ? 4 : /^\/(web-hizmetleri|hakkimda)/.test(path) ? 2 : 1) : 1;
  return Array.from({ length: count }, (_, index) => ({ path, index, count }));
});
const title = ({ path, index, count }: Part) => (count > 1 ? `${path} ${index + 1}/${count}` : path);

if (FINE) test.setTimeout(180_000);
test.use({ bypassCSP: true });

for (const { name, use, step } of SCREENS) {
  test.describe(name, () => {
    test.use(use);

    test.describe('hareket kapalı', () => {
      test.use({ contextOptions: { reducedMotion: 'reduce' } });
      for (const part of PARTS) {
        test(title(part), async ({ page }) => {
          await open(page, part.path);
          const { checked, low } = await walk(page, part, FINE || step, (p) => p.waitForTimeout(120));
          expect(checked).toBeGreaterThan(8);
          expect(low).toEqual([]);
        });
      }
    });

    test.describe('hareket açık', () => {
      for (const part of PARTS) {
        test(title(part), async ({ page }) => {
          // Saat durdurulur ve elle ilerletilir: ışık iki kare arasında oynamaz
          await page.clock.install();
          await open(page, part.path);
          await page.clock.runFor(2600);
          await page.clock.pauseAt(Date.now() + 60_000);
          const { checked, low } = await walk(page, part, FINE || step, async (p) => {
            await p.clock.runFor(1500);
            // CSS'in kaydırmaya bağlı kısmı gerçek bir kare ister
            await p.waitForTimeout(60);
          });
          expect(checked).toBeGreaterThan(8);
          expect(low).toEqual([]);
        });
      }
    });
  });
}
