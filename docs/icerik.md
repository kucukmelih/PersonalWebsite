# İçeriği değiştirmek

Sitede görünen her cümle `content/` klasöründedir. Bileşenlerin içinde metin yoktur. Değişiklikten sonra `npm run build` çalıştır.

| Ne değişecek | Dosya |
| --- | --- |
| Sayfa metinleri, menü, düğmeler, hizmetler, zaman çizelgesi, sertifikalar, alt bilgi ve imza | [content/tr/index.ts](../content/tr/index.ts) |
| Projeler | [content/tr/projects.ts](../content/tr/projects.ts) |
| E-posta, LinkedIn, GitHub, site adresi | [content/site.ts](../content/site.ts) |
| Müşteri işi ve CV izinleri | [content/permissions.json](../content/permissions.json) |

Alanların hepsi [content/types.ts](../content/types.ts) içinde tanımlıdır; yanlış ya da eksik yazılan alanı derleme söyler.

## Projeler

Projeler sitede dosyadaki sırayla görünür. İlk üçü ana sayfada tam ekran sahnedir, sonraki üçü "Üniversitede yakılan ışıklar" bölümündedir.

Yeni proje için var olan bir kaydı kopyalayıp `slug` alanını değiştir. İlk derleme paylaşım görselinin eksik olduğunu söyleyip durur; `npm run og` ve yeniden `npm run build` çalıştırınca tamamlanır.

Boş bırakılan alan sayfada hiç görünmez. Örneğin `results` şu an hiçbir projede yok, çünkü doğrulanmış bir sonuç yok. Eklediğin anda "Sonuç" bölümü kendiliğinden açılır:

```ts
results: ['Doğrulanmış bir sonuç cümlesi.'],
process: [{ title: 'Araştırma', text: 'Bu adımda ne yapıldığı.' }],
```

## Gerçek ekran görüntüsü eklemek

Projelerin hepsi şu an temsilî gölgeyle duruyor. Paylaşabileceğin görseller hazır olduğunda:

1. Görselleri `assets/projects/<proje>/` klasörüne koy. Telefon ekranı için en az 780, masaüstü için en az 1440 piksel genişlik yeterli.
2. [assets/projects/images.json](../assets/projects/images.json) dosyasına satırlarını ekle:

   ```json
   "otreka/kasa": { "file": "otreka/kasa.png", "widths": [720, 1080, 1440] }
   ```

3. Projede `shots` alanını doldur. `alt` görmeyen ziyaretçiye ekranı anlatır, boş bırakma.

   ```ts
   shots: [{ image: 'otreka/kasa', alt: 'Kasa ekranı: masa listesi ve açık hesap', caption: 'Kasa ekranı' }],
   ```

Görseller proje sayfasındaki galeride görünür. Yatay ve dikey ekranlar birlikte olabilir, yerleşim görselin biçimine göre değişir. Büyük sahnedeki gölgelerin yerini de alsınlar istersen [src/scenes/index.tsx](../src/scenes/index.tsx) içindeki ilgili sahnede `Fig` yerine `Shot` kullan; kahve sahnesi örnektir. Sonra `visual: 'real'` yap ve `visualNote` cümlesini güncelle. Anchovision'da ayrıca `steps` alanını sil, yoksa galeri ile üç perde art arda görünür.

## Anchovision'ın üç perdesi

Ana sayfadaki üç telefon ile proje sayfasındaki üç perde aynı sorunun yolculuğunu anlatır: kenarları 6 ve 8 olan üçgen sorulur, adım adım çözülür, eksik kalan konu tekrar ister. Uygulamanın ekranları değil, temsilî çizimlerdir.

| Ne değişecek | Nerede |
| --- | --- |
| Proje sayfasındaki altyazılar | `projects.ts` içinde `steps` |
| Ana sayfadaki altyazılar | `index.ts` içinde `home.acts.captions.anchovision` |
| Telefonlar | `assets/figures/` içinde `telefon-soru`, `telefon-cozum`, `telefon-analiz` |
| Yakın plan şekilleri | Aynı klasörde `soru-kagidi`, `kadraj`, `kalem`, `adim-1`, `adim-2`, `adim-3`, `konu-cicegi`, `tekrar` |

Çizimi değiştirmek için SVG'yi aynı adla kaydedip derlemen yeterli. Renklerin anlamı aşağıda, "Oyma şekiller" bölümünde.

## İzin bekleyen işletme sitesi

İşletmenin adı, metni ve ekranları `assets/projects/client-site/` klasöründe hazır duruyor. Bu klasör git'e girmez, `permissions.json` içinde izin `false` olduğu sürece derlemeye de girmez. Sitede yalnız "Bir kahve dükkânı" yazar.

İşletme sahibinden yazılı onay alınca:

1. `permissions.json` içinde `client-site.granted` değerini `true` yap.
2. `npm run build`, `npm run og`, `npm run build` komutlarını sırayla çalıştır. Paylaşım görseli de gerçek ekranla yenilenir.

Gerçek ad, metin ve ekranlar kendiliğinden yerine gelir. Site yayına girince `proje.json` içindeki `status` alanını ve `links` alanını güncelle.

## CV indirme düğmesi

Düğme şu an yok. Açmak için iki şey gerekir:

1. Telefon numarası ve paylaşmak istemediğin bilgiler çıkarılmış bir CV'yi `assets/cv/cv.pdf` olarak koy.
2. `permissions.json` içinde `cv-download.granted` değerini `true` yap.

Düğme Hakkımda sayfasında görünür. Denetim PDF'in içini okumaz; telefonun çıkarıldığını sen kontrol etmelisin.

## Oyma şekiller

Şekiller `assets/figures/` içindeki SVG dosyalarıdır. Yalnız dört renk kullanılır ve renkler ışığa ne olduğunu söyler:

| Renk | Anlamı |
| --- | --- |
| Siyah `#000` | Işığı keser |
| Macenta `#f0f` | Birinci renkli deri |
| Camgöbeği `#0ff` | İkinci renkli deri |
| Beyaz `#fff` | Delik, ışık olduğu gibi geçer |

Derinin gerçek rengi projenin ışığından gelir ([src/stage/palettes.ts](../src/stage/palettes.ts)). Yeni şekil için `viewBox="0 0 genişlik yükseklik"` yazılı bir SVG eklemek yeter; adı sahnelerde kullanılabilir hâle gelir. Yerleri [src/styles/scenes.css](../src/styles/scenes.css) içinde durur.

## Laboratuvar

Şu an göstermeye hazır bir deney olmadığı için bölüm gizli. `content/tr/index.ts` içindeki `lab.items` listesine ilk kaydı eklediğinde projeler sayfasında açılır:

```ts
items: [{ title: 'Deneyin adı', text: 'Ne yaptığı', href: 'https://…' }],
```

## İkinci dil

Metinler sayfalardan ayrı olduğu için İngilizce sonradan eklenebilir:

1. `content/tr` klasörünü `content/en` olarak kopyala ve çevir.
2. [content/index.ts](../content/index.ts) içindeki `LOCALES` sözlüğüne ekle.
3. `src/app/en/` altında aynı sayfaları `getContent('en')` ile aç, `<html lang>` ve `hreflang` etiketlerini ekle.

Yazı tipi dosyası Türkçe ve temel Latin harflerini içerir; İngilizce için yeterlidir.
