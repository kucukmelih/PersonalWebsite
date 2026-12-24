/**
 * Lamba renkleri. Her proje perdeyi kendi ışığıyla aydınlatır.
 *   core → lambanın hemen önü, mid → perdenin gövdesi, deep → ışığın uzağı
 *   tint → tasvirlerin yarı saydam "deri" bölgelerinden geçen renk
 *   accent → aynı tasvirdeki ikinci deri rengi (küçük alanlarda)
 */
export interface Palette {
  core: string;
  mid: string;
  deep: string;
  tint: string;
  accent: string;
}

export const PALETTES = {
  /** Sitenin ana ışığı */
  mor: { core: '#eedcff', mid: '#9c5aff', deep: '#2b0a86', tint: '#7c33ff', accent: '#6fdcff' },
  /** Anchovision: uygulamanın çivit mavisine yaklaşan mor */
  civit: { core: '#e6deff', mid: '#7f6cff', deep: '#2a1ab0', tint: '#3f2be0', accent: '#45cfff' },
  /** Kahve dükkânı: kehribar */
  kehribar: { core: '#fff0da', mid: '#f0924a', deep: '#7a2413', tint: '#d4511f', accent: '#2f9f7c' },
  /** Otreka: çam yeşili */
  cam: { core: '#eafff4', mid: '#2fb58d', deep: '#06443c', tint: '#e8743b', accent: '#ffd34d' },
  /** LGS çalışması: buz mavisi */
  buz: { core: '#eef8ff', mid: '#5fa8ff', deep: '#123a94', tint: '#2f6bff', accent: '#ffa24a' },
  /** Fıkra üretici: nar */
  nar: { core: '#fff0f3', mid: '#ff6f91', deep: '#8a1046', tint: '#ff3d6e', accent: '#ffc94d' },
  /** Teknofest kulübü: gün batımı kırmızısı */
  kor: { core: '#fff1ea', mid: '#ff6a4d', deep: '#8a1420', tint: '#ff3b2f', accent: '#ffd166' },
} satisfies Record<string, Palette>;

export type PaletteName = keyof typeof PALETTES;

export type RGB = [number, number, number];

/** #rrggbb → doğrusal (linear) RGB */
export function linear(hex: string): RGB {
  const n = Number.parseInt(hex.slice(1), 16);
  const ch = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [ch((n >> 16) & 255), ch((n >> 8) & 255), ch(n & 255)];
}
