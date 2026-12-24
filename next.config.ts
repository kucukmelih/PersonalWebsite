import type { NextConfig } from 'next';

/**
 * Site tamamen statik üretilir (out/ klasörü). Çalışması için Node.js sunucusu
 * ya da belirli bir barındırma platformu gerekmez.
 */
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  devIndicators: false,
};

export default config;
