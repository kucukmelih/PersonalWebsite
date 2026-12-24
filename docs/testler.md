# Testler

Son tur: 23 Aralık 2026, derlenmiş site üzerinde, macOS'ta yerel sunucudan.

## Otomatik testler

```bash
npm run build
npm test                            # hepsi
npx playwright test yerlesim        # tek dosya
```

272 testin 271'i geçti. Biri iPhone boyutunda bilerek atlanıyor, çünkü o öykünmede fare tekerleği yok; aynı davranış öteki tarayıcılarda deneniyor.

| Dosya | Ne dener | Geçen |
| --- | --- | --- |
| `sayfalar` | Her sayfa hatasız açılır, paylaşım kartı o sayfanın adını ve adresini verir, 320–1920 piksel arası altı genişlikte yatay taşma yoktur, alt bilgi ve 404 yerindedir. Gerçek ekranı olmayan proje, gölgelerinin temsilî olduğunu söyler | 27 |
| `gezinme` | Menü, proje sırası, geri ve ileri, kaldığın yere dönme, telefon menüsü | 7 |
| `klavye` | Her sayfa yalnız klavyeyle gezilir, odak hep görünür, menü odağı içinde tutar. Gerçek ekran görüntüsü eklenen projede galeri de denenir | 9 |
| `hareket` | Cihazın hareket azaltma ayarı ve sitedeki düğme. İçerik kaybolmaz, boştayken çizim durur | 14 |
| `yedek` | JavaScript ya da WebGL yokken içerik, menü ve ışık | 26 |
| `iletisim` | Seçimler doğru mesaja dönüşür, e-posta bağlantısı doğrudur, hiçbir şey gönderilmez, dokunulan düğmenin ışığı söner | 6 |
| `yazdir` | Kâğıtta yazı koyu, zemin beyazdır; üst üste binme ve boş alan yoktur. Sayfa ortasında yazdırmak ekrandaki yeri değiştirmez, yazılmış mesaj basılır | 13 |
| `gizlilik` | Dış istek ve çerez yok. Telefon ve CV hiçbir sayfada yok; başarı oranı yalnız "geçmiş sınav sorularında" ifadesiyle geçer | 3 |
| `erisilebilirlik` | WCAG 2.2 AA kurallarıyla axe denetimi (açık menü ve dolu mesaj dahil), dokunma alanlarının boyutu | 13 |
| `kontrast` | Her yazının arkasındaki gerçek pikseller: üç ekran, hareket açık ve kapalı | 66 |
| `yerlesim` | On bir ekran boyutunda kesilen yazı, üst üste binme, başlığın üstüne gelen şekil, birbirine karışan telefon gölgesi yok | 45 |
| `sekiller` | Oyma şekillerin her biri ekran kartına doğru yüklenir. Chrome, Firefox, Safari motoru ve iPhone boyutunda ekran kartından geri okunup dosyayla karşılaştırılır | 4 |
| `tarayicilar` | Firefox, Safari motoru (WebKit) ve iPhone boyutu | 38 |

Tasarım değiştirdiysen kontrastı daha sık karelerle de tara:

```bash
KONTRAST_ADIM=120 KONTRAST_EKRAN=390x664 npx playwright test kontrast
```

Bu sık tarama hareket açıkken, 360×640'tan 2560×1440'a yedi ekranda bütün sayfalarda koşuldu ve geçti. Anchovision'ın çizimleri değişince, ışığı değişen dört sayfada sekiz ekranda yeniden koşuldu ve geçti.

`npm run typecheck`, `npm run lint` ve yayın denetimi (`npm run build` içinde) de temiz.

## Hız ve erişilebilirlik ölçümü

Lighthouse 13.9.1 ile yerel sunucuda ölçüldü. Performans, erişilebilirlik, en iyi uygulamalar ve SEO puanı yedi ölçümün hepsinde 100.

| Sayfa | Ana içeriğin görünmesi (LCP) | Bekletme (TBT) | Kayma (CLS) | İndirilen |
| --- | --- | --- | --- | --- |
| Ana sayfa, bilgisayar | 0,2 sn | 0 ms | 0 | 384 KB |
| Ana sayfa, telefon | 0,9 sn | 10–80 ms, beş ölçümde | 0 | 377 KB |
| Projeler, telefon | 0,9 sn | 10 ms | 0 | 368 KB |
| Anchovision, telefon | 0,9 sn | 10 ms | 0 | 363 KB |
| Web hizmetleri, telefon | 0,9 sn | 10 ms | 0 | 365 KB |
| Hakkımda, telefon | 0,9 sn | 10 ms | 0 | 365 KB |
| İletişim, telefon | 0,9 sn | 10 ms | 0 | 362 KB |

Kareler ayrıca Chrome 159 ile ekran kartı hızlandırması açık ve kapalıyken ölçüldü. İkisinde de karelerin %95'i 17 ms altında geldi; hızlandırma yoksa site WebGL yerine CSS ışığını kullanıyor.

## Gözle kontrol

Bütün sayfalara gerçek tarayıcıda baştan sona bakıldı: 1440×900, 1024×768, 820×1180, 390×844, yatay telefon ve kısa dizüstü ekranı. Anchovision'ın yeni çizimlerine ayrıca 320 pikselden 2560 piksele kadar, Firefox'ta ve Safari motorunda da bakıldı. Hareket kapalı, JavaScript kapalı ve WebGL kapalı görünümler denendi; izinler açıldığında gelecek sürüm (kahve dükkânının gerçek ekranları ve CV düğmesi) ayrı bir kopyada çalıştırıldı.

Bütün sayfaların PDF çıktısına A4'te bakıldı: ana sayfa, Web hizmetleri ve Hakkımda ikişer sayfa, ötekiler birer sayfa. Firefox ve Safari motorunda yazdırma görünümü aynı yerleşimi verdi, bu tarayıcılardan gerçek çıktı alınmadı.

Anchovision, Otreka ve GitHub bağlantıları 23 Aralık'ta doğru sayfayı açtı. LinkedIn otomatik istekleri engelliyor, o bağlantıya elle bakılmalı.

## Sunucu ayarları

Derlenmiş site gerçek sunucularda, yalnız bu bilgisayarda denendi: `.htaccess` Apache 2.4 ile (yönlendirme satırları açıkken de), nginx örneği 1.24.0 ve 1.30.9 sürümleriyle (HTTP/2 açıkken de). Sayfalar, yönlendirmeler, 404, önbellek, sıkıştırma ve güvenlik başlıkları doğru geldi. Seçeceğin hosting'in kendi ayarları farklı olabilir; yayından sonra kontrol listesini yine de uygula.

## Bilinen eksikler

- Gerçek bir telefonda, gerçek Safari'de ve ekran okuyucuyla (VoiceOver, TalkBack) elle deneme yapılmadı. Safari sonucu Playwright'ın WebKit motorundan geliyor.
- Hız ölçümü bu bilgisayarda ve öykünmeyle yapıldı. Canlı sunucudaki değer hostinge göre değişir, gerçek ziyaretçi verisi yok.
- Küçük yazıda kontrast sınırı 4,5:1. Sahne değişirken ışık yazının altından geçtiği kısa anda 4:1'e inebilir.
- 360×640 gibi çok kısa ekranlarda açılıştaki ikinci düğme ilk ekrana tam sığmaz, küçük bir kaydırmayla görünür.
- E-posta düğmesi ziyaretçinin e-posta uygulamasına bağlıdır. Uygulaması olmayan ziyaretçi için "Metni kopyala" düğmesi ve açık adres var.
