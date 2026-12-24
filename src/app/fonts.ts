import localFont from 'next/font/local';

/**
 * Geologica (SIL Open Font License 1.1). Türkçe karakterlere göre daraltılmış
 * tek dosya; kalınlık (wght) ve keskinlik (SHRP) eksenleri değişkendir.
 */
export const geologica = localFont({
  src: '../fonts/geologica-tr.woff2',
  variable: '--font-geologica',
  weight: '300 800',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Arial',
});
