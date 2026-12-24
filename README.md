# Melih Küçük portfolyo sitesi

Yazılım, yapay zekâ ve web işlerini bir araya getiren kişisel site. Fikri Karagöz perdesinden geliyor: ışığa uzak duran şekil bulanık bir gölgedir, perdeye yaklaştıkça netleşir ve ürüne dönüşür. Işık, gölge ve yansıma tarayıcıda gerçek zamanlı hesaplanır.

Site tamamen statiktir. Derleme sonunda çıkan `out/` klasörü herhangi bir web sunucusuna kopyalanabilir; canlıda Node.js, veritabanı ya da belirli bir platform gerekmez.

## Çalıştırma

Node.js 20.9 ya da üstü gerekir (24 ile geliştirildi).

```bash
npm ci
npm run build
npm start
```

Site <http://localhost:4321> adresinde açılır. Düzenleme yaparken `npm run dev` kullan; değişiklikler <http://localhost:3000> adresinde anında görünür.

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Görselleri üretir, siteyi `out/` klasörüne derler, yayın denetimini çalıştırır |
| `npm start` | Derlenmiş siteyi yalnız bu bilgisayarda açar |
| `npm test` | Bütün testler. İlk seferinde `npx playwright install` ister, derlenmiş siteyi dener |
| `npm run typecheck`, `npm run lint` | Tür ve kod denetimi |
| `npm run og` | Paylaşım görsellerini yeniler. Öncesinde ve sonrasında `npm run build` gerekir |

## Belgeler

- [docs/icerik.md](docs/icerik.md): metin, proje, görsel, renk ve izinler nasıl değiştirilir
- [docs/yayin.md](docs/yayin.md): barındırma, ayarlar, gizlilik ve yayın öncesi kontrol listesi
- [docs/dogrulanacaklar.md](docs/dogrulanacaklar.md): CV'den neyin kullanıldığı, eksik ve teyit bekleyen bilgiler
- [docs/tasarim.md](docs/tasarim.md): konsept, hareket dili, elenen fikirler ve referanslar
- [docs/testler.md](docs/testler.md): yapılan denemeler, sonuçları ve bilinen eksikler
- [docs/lisanslar.md](docs/lisanslar.md): yazı tipi, görsel ve paket lisansları

## Klasörler

```
content/            Sitedeki her cümle, projeler, iletişim bilgileri, paylaşım izinleri
assets/figures/     Oyma şekiller (SVG)
assets/projects/    Proje ekran görüntülerinin özgün hâlleri
src/app/            Sayfalar
src/components/     Menü, sahneler, mesaj hazırlayıcı, zaman çizelgesi
src/scenes/         Hangi şeklin hangi sahnede, perdeden ne kadar uzakta durduğu
src/stage/          Işık motoru
src/styles/         Stiller. Sahne yerleşimleri scenes.css, kâğıt çıktısı print.css içinde
scripts/            Görsel üretimi, yayın denetimi, yerel sunucu
tests/              Playwright testleri
docs/               Belgeler ve nginx örneği
```

`public/media/`, `src/generated/` ve `out/` derlemede üretilir, elle düzenlenmez.

## Nasıl kurulu

**Next.js 16, React 19 ve TypeScript.** Sayfalar derleme sırasında HTML olarak üretilir. Her projenin kendi adresi vardır, metinler JavaScript çalışmadan da okunur. Animasyon ya da 3B kütüphanesi yoktur; stiller sade CSS'tir.

**Işık motoru.** Sayfanın arkasında tek bir WebGL2 tuvali durur. HTML'deki perde ve şekil kutularının yerini okur; lambayı, yarı gölgeyi, renkli saydam deriyi ve zemindeki yansımayı çizer. Yerleşim CSS'te kaldığı için yazı tarayıcının kendi yazısıdır: seçilir, büyütülür, ekran okuyucuda okunur.

**Işığa göre değişen yazı.** Başlıklar perdenin üstünde siyah, karanlıkta açık renktir. Sınır, o noktadaki gerçek parlaklıktan hesaplanır ([src/stage/ink.ts](src/stage/ink.ts)).

**Yedekler.** WebGL yoksa aynı sahneler CSS ile yanar. JavaScript kapalıysa menü açık bağlantılara döner. Cihaz hareket azaltmayı istiyorsa ya da ziyaretçi "Hareketi durdur" derse sahneler sabitlenmez ve her şey son hâliyle durur.

**Yayın denetimi.** `npm run build` her sayfaya içerik güvenlik politikası yazar. Kırık bağlantı, telefon numarası, izinsiz müşteri adı ya da görseli, izinsiz CV bulursa derlemeyi durdurur ([scripts/postbuild.mjs](scripts/postbuild.mjs)).
