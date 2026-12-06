# Melih Küçük portföyü

Türkçe kişisel portföy. Astro, TypeScript ve Tailwind ile bağımsız statik site. Yayınlama için [Vercel kılavuzunu](VERCEL.md) kullan.

## Yerel çalışma

Node.js 24 ile proje kökünde çalıştır.

```sh
npm ci --ignore-scripts
npm run check
npm run test:deployment
npm run build
npm run preview -- dist 4327
```

Yerel adres `http://127.0.0.1:4327/`. Varsayılan build ve yerel önizleme `noindex` kullanır. Vaka çalışmaları `src/content.ts`, görsel sistem `src/styles/site.css` üzerinden düzenlenir.

`npm test` üretim build’i ve kurulu Playwright tarayıcılarıyla arayüzü doğrular. Görsel karşılaştırma macOS Chromium masaüstü ve mobil WebKit referanslarını kullanır. Production HTML’yi yerelde simüle etmek için `VERCEL_ENV=production npm run build -- --outDir .qa/production` çalıştır. `SITE_ORIGIN` yalnızca alternatif HTTPS ana alan adı için gerekir.
