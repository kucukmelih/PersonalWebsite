import { clamp, mix, mixRgb, smooth } from './math';
import type { RGB } from './palettes';

/**
 * Mürekkep: ışığın üstündeki harf siyah, karanlıktaki harf açık renktir.
 * Siyahın okunabilmesi ışığın o andaki gücüne bağlı olduğundan perdenin
 * parlaklığı burada, gölgelendiricideki formülün aynısıyla hesaplanır.
 */
export interface Beam {
  x: number;
  y: number;
  w: number;
  h: number;
  lampX: number;
  lampY: number;
  core: RGB;
  mid: RGB;
  deep: RGB;
  reach: number;
  power: number;
}

/** Perdenin, lambadan r piksel uzaktaki parlaklığı (0–1). Bkz. shaders.ts: LAMP ve FINAL. */
function brightness({ core, mid, deep, reach, power }: Beam, r: number): number {
  const i = (1 + (r / reach) ** 2) ** -1.5;
  const tone = mixRgb(mixRgb(deep, mid, smooth(i, 0.04, 0.5)), core, smooth(i, 0.5, 1.06) * 0.92);
  const gain = (0.34 + 0.5 * i + 1.25 * i * i) * power;
  const peak = Math.max(...tone) * gain;
  const luminance = (0.2126 * tone[0] + 0.7152 * tone[1] + 0.0722 * tone[2]) * gain;
  return mix((luminance * (1 - Math.exp(-1.3 * peak))) / Math.max(peak, 1e-4), 1, smooth(peak, 1.1, 3.6) * 0.55);
}

/** Parlaklığın sınıra indiği uzaklık; iki nokta arasında aranır, parlaklık uzaklaştıkça hep azalır. */
function radiusAt(beam: Beam, limit: number, near: number, far: number): number {
  for (let n = 0; n < 12; n++) {
    const middle = (near + far) / 2;
    if (brightness(beam, middle) > limit) near = middle;
    else far = middle;
  }
  return near;
}

/**
 * Hangi parlaklıkta hangi renk okunur? dark: siyah yazı en az bu kadar ışık
 * ister. light: açık yazı en çok bu kadar ışığı kaldırır. Büyük yazıda 3:1,
 * küçük yazıda 4,5:1 hedeflenir; perdenin dokusu ve kenar kararması payı içinde.
 */
const LIMITS = {
  large: { dark: 0.128, light: 0.24 },
  small: { dark: 0.2, light: 0.15 },
};
/** Siyahla beyazın eşit okunduğu parlaklık */
const EVEN = 0.179;

export interface InkGoal {
  beam: Beam;
  /** Yazının lambaya en yakın ve en uzak noktası */
  nearest: number;
  farthest: number;
  /** 0: bütün harfler açık renk, 1: ışığın üstündeki bütün harfler siyah */
  k: number;
}

/** Işık yazıya değmiyorsa null. */
export function inkGoal(beams: Beam[], r: DOMRect, large: boolean): InkGoal | null {
  // Bölümde birden çok ışık varsa başlık en yakınındakine bakar
  const overlap = (b: Beam) => Math.min(r.bottom, b.y + b.h) - Math.max(r.top, b.y);
  const beam = beams.reduce((best, b) => (overlap(b) > overlap(best) ? b : best));
  const x0 = Math.max(r.left, beam.x) - beam.lampX;
  const x1 = Math.min(r.right, beam.x + beam.w) - beam.lampX;
  const y0 = Math.max(r.top, beam.y) - beam.lampY;
  const y1 = Math.min(r.bottom, beam.y + beam.h) - beam.lampY;
  if (x1 <= x0 || y1 <= y0) return null;

  const nearest = Math.hypot(Math.max(x0, 0, -x1), Math.max(y0, 0, -y1));
  const farthest = Math.hypot(Math.max(-x0, x1), Math.max(-y0, y1));
  const limit = large ? LIMITS.large : LIMITS.small;
  let k = 1;
  if (brightness(beam, farthest) < limit.dark) {
    // Bütünüyle siyah olmuyorsa bütünüyle açık; ikisi de olmuyorsa parlak yer siyah, sönük yer açık
    k = brightness(beam, nearest) <= limit.light ? 0 : clamp((radiusAt(beam, EVEN, nearest, farthest) - nearest) / (farthest - nearest));
  }
  return { beam, nearest, farthest, k };
}

export const INK_PROPS = ['--il', '--it', '--iw', '--ih', '--ix', '--iy', '--ir'] as const;
export const NO_INK = INK_PROPS.map(() => '0px');
const px = (n: number) => `${n.toFixed(1)}px`;

/** Koyu bölge: perdenin dikdörtgeni ile lambadan yayılan dairenin kesişimi. */
export function inkBox({ beam, nearest, farthest }: InkGoal, r: DOMRect, k: number): string[] {
  if (k <= 0) return NO_INK;
  const box = [beam.x - r.left, beam.y - r.top, beam.w, beam.h].map(px);
  // Bütün harfler koyuysa daireyi yazma: lamba oynadıkça boşuna boyanmasın
  if (k >= 1) return [...box, '0px', '0px', '99999px'];
  return [...box, px(beam.lampX - beam.x), px(beam.lampY - beam.y), px(mix(nearest, farthest, k))];
}
