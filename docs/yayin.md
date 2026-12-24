# Yayına alma

## Gerekenler

- Statik dosya sunan herhangi bir hosting: Apache, nginx ya da paylaşımlı hosting. PHP, Node.js ve veritabanı gerekmez.
- Yaklaşık 4 MB disk alanı.
- HTTPS sertifikası.
- Sitenin alan adının kökünde durması (`ornek.com/`). Alt klasörde (`ornek.com/site/`) çalışmaz; alt alan adı (`yeni.ornek.com`) olur.

Derleme kendi bilgisayarında yapılır, sunucuya yalnız sonuç gider. Hosting henüz seçilmediği için bu belge Apache ya da nginx çalışan sıradan bir Linux hosting'i varsayar. Site belirli bir platforma bağlı değildir; Türkiye'deki bir hosting'e de aynı biçimde kurulur.

## Ayarlar

| Değişken | Varsayılan | Ne işe yarar |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://melihkucuk.com` | Kanonik adres, site haritası ve paylaşım görsellerinin tam adresi |
| `NEXT_PUBLIC_NOINDEX` | kapalı | `1` olursa arama motorlarına "dizine ekleme" denir. Önizleme yayınında kullan |

```bash
NEXT_PUBLIC_SITE_URL=https://ornek.com npm run build
```

Şu an `melihkucuk.com` adresinde başka bir site var. Bu siteyi oraya koymadan önce eskisini yedekle ya da önce bir alt alan adında dene.

## Yükleme

`out/` klasörünün **içindekileri** alan adının kök klasörüne kopyala (çoğu panelde `public_html`). `.htaccess` gizli dosyadır, onu da aldığından emin ol.

- **Apache:** Önbellek, sıkıştırma, güvenlik başlıkları ve 404 sayfası `.htaccess` ile kendiliğinden gelir. HTTPS'e ve www'siz adrese yönlendirmeyi panelden aç; panelde yoksa dosyanın sonundaki hazır satırları aç.
- **nginx:** [nginx.ornek.conf](nginx.ornek.conf) dosyasını kendi alan adına göre düzenle ve `nginx -t` ile denetle. Yönlendirmeler içinde hazır.

Güncellerken yeni `out/` içeriğini eskisinin üstüne kopyala. `_next/static` altındaki eski dosyaları birkaç gün bırak; o sırada sayfası açık olan ziyaretçi onları isteyebilir.

## Gizlilik

| Konu | Durum |
| --- | --- |
| Çerez | Yok |
| Analiz ve izleme | Yok |
| Dış servis | Yok. Yazı tipi dahil her dosya kendi alan adından gelir |
| Tarayıcıda saklanan | Yalnız `hareket` tercihi, o da ziyaretçi düğmeye basarsa (localStorage) |
| İletişim formu | Hiçbir yere göndermez. Yazılan metin ziyaretçinin e-posta uygulamasında açılır |

Sunucunun, yedeklerin ve e-postanın verileri nerede tuttuğu seçeceğin hizmete bağlıdır; bu sitede konum hakkında bir iddia yoktur. Hosting firması ziyaretçi IP adreslerini kendi günlüğünde tutar. E-posta adresi bir Outlook hesabıdır, yani gelen mesajlar Microsoft'un hizmetinde durur.

Form gönderimi ya da ziyaret istatistiği istersen ayrıca servis kurulması, aydınlatma metni yazılması ve içerik güvenlik politikasının ([scripts/postbuild.mjs](../scripts/postbuild.mjs)) güncellenmesi gerekir.

## Yayın öncesi kontrol listesi

**İçerik**

- [ ] [dogrulanacaklar.md](dogrulanacaklar.md) içindeki maddeler tek tek geçildi
- [ ] Birinci ağızdan yazılmış cümleler okundu, sana ait olmayan değiştirildi
- [ ] Web hizmetleri sayfasındaki kapsam gerçekten verdiğin hizmetle aynı
- [ ] E-posta, LinkedIn ve GitHub bağlantıları tıklanıp doğru hesaba gittiği görüldü
- [ ] İzni alınan işler `permissions.json` içinde açıldı, alınmayanlar `false`
- [ ] CV açılacaksa telefon ve özel bilgiler PDF'ten çıkarıldı

**Teknik**

- [ ] `NEXT_PUBLIC_SITE_URL` gerçek adresle derlendi, `NEXT_PUBLIC_NOINDEX` kapalı
- [ ] `npm run build` "Yayın denetimi temiz" dedi
- [ ] `npm test` geçti
- [ ] Adres hem `http` hem `www` ile açılınca tek adrese yönleniyor
- [ ] Olmayan bir adres sitenin kendi 404 sayfasını gösteriyor
- [ ] HTTPS sorunsuz; birkaç gün sonra HSTS satırı açıldı
- [ ] Site gerçek bir iPhone'da ve Android telefonda gezildi
- [ ] Bağlantı WhatsApp ve LinkedIn'de paylaşıldı, görsel doğru göründü
- [ ] Site haritası (`/sitemap.xml`) Google Search Console'a eklendi

**Hukuk**

- [ ] Hizmet satılan bir site için gereken tanıtıcı bilgiler (5651) ve KVKK yükümlülüğü bir uzmana soruldu
