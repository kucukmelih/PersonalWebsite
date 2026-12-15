# Cloudflare yayını

Portföy statik Astro çıktısı olarak Cloudflare Workers Static Assets üzerinde çalışır. `wrangler.jsonc` ana adresi, `wrangler.www.jsonc` ise www ve HTTP yönlendirmelerini tanımlar. Cloudflare hesabı alan adının sahibi olan hesaptır.

## Otomatik yayın

`main` dalına her push'ta [.github/workflows/deploy.yml](.github/workflows/deploy.yml) tip kontrolünü ve yayın testini çalıştırır, üretim build'i alır, ana siteyi ve www yönlendirmesini yayımlar, ardından canlı kontrolü yapar. Bir adım başarısız olursa yayın yapılmaz ve canlı sürüm değişmez. Elle başlatmak için GitHub'da Actions → Deploy → Run workflow.

GitHub repo ayarları → Secrets and variables → Actions:

- Secret `CLOUDFLARE_API_TOKEN`: Cloudflare → My Profile → API Tokens → "Edit Cloudflare Workers" şablonu, hesap ve `melihkucuk.com` alanıyla sınırlı.
- Variable `CLOUDFLARE_ACCOUNT_ID`: Cloudflare hesap kimliği.

Sonda eğik çizgisi olmayan sayfa adresleri (`/projeler/otreka`) `deployment/slash-redirect.mjs` ile 308 döner. Worker yalnız `run_worker_first` listesindeki adreslerde çalışır, bu liste her yayında `node scripts/slash-routes.mjs` ile `dist` içinden yenilenir. Diğer istekler dosya olarak sunulur ve Worker istek sınırına sayılmaz.

## Elle yayın

Yayımlanacak kaynak sürümünde aşağıdaki komutları çalıştır.

```sh
npm ci --ignore-scripts
npm run check
npm run test:deployment
SITE_MODE=production npm run build
node scripts/slash-routes.mjs
npx --yes wrangler@4.171.0 deploy --dry-run
npx --yes wrangler@4.171.0 deploy
npm run verify:live -- https://melihkucuk.com
```

Yönlendirme kodu veya kuralı değiştiğinde `npx --yes wrangler@4.171.0 deploy --config wrangler.www.jsonc` çalıştır. www yönlendirmesinin yolu ve sorguyu koruduğunu doğrula.

Varsayılan Astro derlemesi yerel önizleme için indekslemeyi kapatır. Üretim derlemesinde `SITE_MODE=production` kullan. `public/_headers` güvenlik ve önbellek başlıklarını taşır. `no-transform` Cloudflare’ın sayfaya otomatik analitik betiği eklemesini önler. Geçici yayın adreslerinde ayrıca HTTP `noindex` başlığı kullan.

Geri dönüş için ilgili Worker’ın **Deployments** ekranından önceki uygun sürümü seç. Barındırma sağlayıcısı değişirse önceki DNS kaydı yedeğine ve teslim işletim notuna bak.
