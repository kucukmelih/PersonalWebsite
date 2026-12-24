/**
 * Dilden bağımsız site ayarları.
 * Yayın adresi NEXT_PUBLIC_SITE_URL ile değiştirilebilir (bkz. docs/yayin.md).
 */
export const SITE = {
  name: 'Melih Küçük',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://melihkucuk.com').replace(/\/+$/, ''),
  locale: 'tr_TR',
  lang: 'tr',
  /** Arama motorları dizinlesin mi? Önizleme yayınlarında NEXT_PUBLIC_NOINDEX=1 verin. */
  indexable: process.env.NEXT_PUBLIC_NOINDEX !== '1',
  /** Yayından önce doğrulanacak iletişim bilgileri. Telefon bilerek yok. */
  email: 'kucuk.melih@outlook.com',
  linkedin: 'https://www.linkedin.com/in/kucukmelih',
  github: 'https://github.com/kucukmelih',
} as const;
