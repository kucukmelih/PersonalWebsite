# Melih Küçük portföyünü Vercel’e yayınlama

Bu klasör Vercel’e aktarılacak bağımsız proje köküdür. `package.json`, `package-lock.json`, `astro.config.mjs` ve `vercel.json` aynı seviyededir. Kaynak paketinden çalışıyorsan ZIP içindeki en üst proje klasörünü kullan.

## 1. Kaynağı GitHub’a koy

Çalışma alanındaki `projects/melih-kucuk/site/` kendi yerel Git deposudur. GitHub’da boş bir repo oluşturup bu klasörden aşağıdaki komutları çalıştır. ZIP’i yeni bir klasöre açtıysan önce `git init -b main`, `git add .` ve `git commit -m "Vercel için portföy sürümü"` çalıştır. GitHub’da oluşturduğun deponun adresini kullan.

```sh
git remote add origin https://github.com/KULLANICI/REPO.git
git push -u origin main
```

GitHub’a yalnızca bu proje kökünü aktar. `dist/`, `node_modules/`, yerel QA çıktıları ve `.vercel/` depo dışında tutulur. [Vercel Git entegrasyonu](https://vercel.com/docs/git).

## 2. Vercel’de projeyi içe aktar

Vercel Dashboard’da **Add New → Project** ile GitHub reposunu seç. Yapılandırma kaynaktan okunur. Ayarları aşağıdaki değerlerle kontrol et.

| Ayar | Değer |
| --- | --- |
| Framework Preset | Astro |
| Root Directory | Repo kökü `.` |
| Production Branch | `main` |
| Node.js Version | 24.x |
| Install Command | `npm ci --ignore-scripts` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

**Environment Variables** ekranında **Enable access to System Environment Variables** etkin olsun. Proje Production ve Preview ayrımını Vercel’in sistem değişkenlerinden okur. İlk deploy bu seçenek kapalıyken çalıştıysa etkinleştirip **Redeploy** yap. `melihkucuk.com` için kullanıcı tanımlı bir ortam değişkeni gerekmiyor. Başka bir ana alan adı seçersen **Production** kapsamına `SITE_ORIGIN=https://ANA-ALAN-ADI` gir ve yeni build al. [Astro on Vercel](https://vercel.com/docs/frameworks/frontend/astro) · [Sistem değişkenleri](https://vercel.com/docs/environment-variables/system-environment-variables).

Projeyi önce Vercel’in ürettiği URL’de gözden geçir. Vercel benzersiz deployment adresine `X-Robots-Tag: noindex` ekleyebilir. İndeksleme kontrolünü bağladığın ana alan adında yap. [Vercel yanıt başlıkları](https://vercel.com/docs/headers/response-headers).

## 3. Alan adını bağla

Önce DNS panelinden mevcut kayıtların ve önceki yayının yedeğini al. Vercel’de **Settings → Domains** altında `melihkucuk.com` alan adını ekle. Vercel’in bu projeye gösterdiği DNS kayıtlarını mevcut DNS sağlayıcısına gir. MX ve e-posta doğrulama kayıtlarını koru. `www.melihkucuk.com` kullanıyorsan onu da ekleyip ana HTTPS adrese yönlendir. Alan adı doğrulaması ile sertifika hazır olunca ana adresi aç. [Alan adı ekleme](https://vercel.com/docs/domains/working-with-domains/add-a-domain) · [Alan adı yönlendirme](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting).

## 4. Yayından sonra kontrol et

```sh
npm run verify:live -- https://melihkucuk.com
```

Komut ana sayfa, vaka sayfası, slash yönlendirmesi, gerçek 404, canonical, robots, sitemap ve güvenlik başlıklarını kontrol eder. Son olarak telefon ekranında ana sayfayı açıp **Projeleri incele**, **İletişime geç** ve dış profil bağlantılarını dene. Ana domain sayfası ve sitemap doğrulanınca istersen Search Console üzerinden `https://melihkucuk.com/sitemap.xml` gönder. [Google sitemap kılavuzu](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

## 5. Güncelle ve geri dön

İçerik `src/content.ts`, ana sayfa `src/pages/index.astro`, görsel sistem `src/styles/site.css` içindedir. Değişiklikleri önce ayrı dalda Preview ile incele. `main` dalına alınan sürüm Production build oluşturur. Yayından sonra sorun çıkarsa Vercel **Deployments** ekranında önceki çalışan sürüme **Instant Rollback** ile dön. İlk Vercel yayını öncesindeki siteye dönüş için yedek DNS kayıtlarını ve eski barındırmayı koru. [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback).

Site statik ve sunucu işlevi gerektirmiyor. Kişisel kullanım koşullarını karşılayan hesaplarda Vercel Hobby planı ücretsizdir. Domain yenileme, varsa eski hosting ve plan limitleri mevcut hesap koşullarına bağlıdır. [Vercel planları](https://vercel.com/docs/plans).
