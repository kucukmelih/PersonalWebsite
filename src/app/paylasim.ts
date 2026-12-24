import { SITE } from '@content/site';

/**
 * Paylaşım kartının her sayfada aynı kalan alanları. './' sayfanın kendi
 * adresine çevrilir. openGraph yazan sayfa bunu da eklemeli; Next.js iki
 * kaydı birleştirmez, sayfadakini alır.
 */
export const OG = { type: 'website', siteName: SITE.name, locale: SITE.locale, url: './' } as const;
