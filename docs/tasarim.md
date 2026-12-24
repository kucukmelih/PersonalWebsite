# Tasarım notu

## Fikir

Karagöz'de tasvir, lambayla beyaz perde arasında tutulur. Perdeye uzakken gölgesi büyük ve bulanıktır; yaklaştıkça küçülür, keskinleşir, tanınır. Bir fikrin ürüne dönüşmesi de böyle görünür. Site bunu tek bir kurala indirir: **uzaktaki şey gölgedir, tamamlanan şey nettir.**

Bu kural üç isteği aynı sahnede toplar:

- **Dijital evren:** karanlık oda, tek ışık, derinliği olan şekiller.
- **Dijital atölye:** parçaların perdede birleşip çalışan bir siteye dönüşmesi.
- **İki dünya:** gölge tarafında fikir, ışık tarafında ürün. Başlıklar tam sınırda durur; bir yarısı karanlıkta, bir yarısı ışıktadır.

Karagöz ve Hacivat figürleri kullanılmadı. Alınan şey perdenin optiği ve deri oyma tekniğidir: delik sıraları, rozetler, ışığı geçiren iki renkli deri. Bunlar tarayıcı penceresi, telefon, adisyon fişi, optik form gibi dijital nesnelere uygulandı.

### Dürüstlük kuralı

Görsel dil aynı zamanda bir etiket sistemidir. Gerçek ekran görüntüsü renkli ve net durur. Görseli olmayan proje oyma gölgeyle anlatılır ve yanında bunun temsilî olduğu yazar. Sahte ekran görüntüsü yoktur. Şu an projelerin hepsi gölgeyle duruyor.

Anchovision'ın gölgeleri uygulamanın arayüzünü taklit etmez, tek bir sorunun yolculuğunu anlatır. Kenarları 6 ve 8 olan üçgen önce kâğıtta sorulur, sonra adım adım çözülür. Son perdede konular bir çiçeğin yapraklarıdır; "Üçgenler" yaprağı yarım kalmıştır ve çevresindeki ok onu tekrara çağırır. Ana sayfadaki üç telefon ile proje sayfasındaki üç yakın plan aynı hikâyedir.

## Elenen fikirler

| Fikir | Neden seçilmedi |
| --- | --- |
| Katlanan paravan | Projeler arası geçişte güzeldi ama açılışta ne anlattığı belirsizdi |
| Işık yarığı, eşik | Güçlü tek an, sayfa boyunca söyleyecek ikinci bir şeyi yok |
| Tek çizginin her şeye dönüşmesi | Önceki bir portfolyo denemesinde kullanılmıştı; aynı fikri tekrarlamak istemedim |
| Tutulma ya da küre | Beklenen "yapay zekâ sitesi" görüntüsü |
| Parçacık ızgarası | Etkileyici ama kişiye ve işe dair bir şey anlatmıyor |

Perde seçildi, çünkü aynı ilke açılışta, projelerde, hizmet anlatımında ve iletişimde farklı biçimlerle çalışıyor; ayrıca Türkçe bir sitenin kendi kültüründen geliyor.

## Görsel dil

- **Zemin** gerçek siyah. Mor yüzeylere boyanmaz, yalnız lambadan gelir.
- **Işık** projeye göre renk değiştirir: Anchovision çivit, kahve dükkânı kehribar, Otreka yeşil, LGS mavi, fıkra pembe, Teknofest kırmızı.
- **Parlak sarı** kurulum sahnesinin sonunda beliren örnek işletme sitesinin rengidir. Mor gölge dünyasından bambaşka bir markanın dünyasına geçildiğini gösterir.
- **Yazı** tek ailedir: Geologica. Keskinlik ekseni (SHRP) netleşme hareketine katılır. Türkçe karakterlerle birlikte 28 KB.
- **Düğme ve menü** ışıklı tabela gibidir: açık sayfanın arkasında lamba yanar.

## Hareket

Tek hareket dili netleşmedir; bölümler aşağıdan kayarak gelmez.

| Yer | Ne olur |
| --- | --- |
| Açılış | Lamba yanar, başlık ve gölgeler netleşir. İmleç ya da parmak lambayı taşır |
| Projeler | Perde bir projeden ötekine giderken biçim ve renk değiştirir. Anchovision'da soru, çözüm ve tekrar telefonları sırayla netleşir |
| Proje detayı | Tıkladığın sahne yeni sayfanın açılışına dönüşür |
| Web hizmetleri | Perde telefon biçiminde başlar, geniş ekrana açılır. Dağınık parçalar yerleşip örnek bir siteye dönüşür |
| Hakkımda | Işık dar bir kapı aralığıdır. Bir sürgüyle şekilleri perdeye yaklaştırıp fikri kendin denersin |
| İletişim | Perde mektup olur. Yaptığın seçimler mesajını yazar |

Sayfa kaydırması ele geçirilmez, imleç değiştirilmez. Girdi gelmeyince çizim birkaç saniye içinde durur, ışık ekrandan çıkınca hiç çalışmaz. "Hareketi durdur" düğmesi açılış ekranında, telefon menüsünde ve alt bilgide durur; tercih hatırlanır. Cihazın hareket azaltma ayarı kendiliğinden uygulanır.

## Yerleşim ilkesi

Yazılar ve düğme önce kendi yerini alır, kalan yükseklik ışığındır. Sahneler ancak ekranda yeterince yer varsa sabitlenir; alçak ekranda alt alta akar ve her perde kendi yerinde yanar. Net şekiller hiçbir ekranda dev başlığın üstüne gelmez. Gölgeler üst üste binince birbirine karıştığı için yan yana duran telefonlar birbirine değmez. Dördü de [tests/yerlesim.spec.ts](../tests/yerlesim.spec.ts) ile denetlenir.

## Kâğıtta

Yazdırınca ya da PDF olarak kaydedince lamba söner: gölgeler, menü ve düğmeler çıkar, yazı beyaz zeminde koyu renkle düz akar. Gerçek ekran görüntüsü varsa o kalır, dış bağlantıların adresi yanında yazar. Mesaj alanı yalnız bir mesaj yazılmışsa basılır. Kurallar [src/styles/print.css](../src/styles/print.css) içinde, A4'e göre ayarlı.

## Referanslardan ne alındı

| Kaynak | Alınan ilke | Nasıl incelendi |
| --- | --- | --- |
| [Naman Does](https://www.namandoes.com/) | Işığın gölgelendiriciyle canlı çizilmesi, metnin bulanıktan nete gelmesi | Canlı site |
| [KOTA](https://madebykota.com/) | Her projeye tam ekran bir sahne ve dev bir ad vermek, projeler arasında kopmadan geçmek | Canlı site |
| [Nōrdlys](https://nordlys-template.framer.website/) | Moru yüzey rengi değil ışık olarak kullanmak | Canlı site |
| [Rekord](https://www.rekordsoftware.com/) | Solda ad, ortada kutulu menü, sağda tek belirgin düğme | Galeri görselindeki yerleşim esas alındı, canlı sitede menü solda |
| [Galaxy](https://www.getgalaxy.io/), "Get started today" | Adımları düğümlü kesikli bir hatla tek merkeze bağlamak. İletişim sayfasındaki ip buradan geliyor | Bölüm canlı sitede artık yok. Yalnız galeri görselinden incelendi, hareketi görülemedi |
| [lajapathy.com](https://www.lajapathy.com/) | Finalde sahnenin değişmesi | Canlı site. Eğik kart destesi bilerek alınmadı |
| [itomdev.com](https://itomdev.com/) | Yok | Yalnız açılış ekranı görülebildi |
| [Justus John](https://www.cssdesignawards.com/sites/justus-john/49862/) | Yok | Yalnız ödül sayfası açıldı, sitenin kendisi incelenmedi |

Hiçbir referanstan kod, görsel ya da metin alınmadı.

Karagöz ile ilgili bilgiler için: [UNESCO, Karagöz](https://ich.unesco.org/en/RL/karagz-turkish-shadow-theatre-00180) ve [2009 tarihli kayıt kararı](https://ich.unesco.org/en/Decisions/4.COM/13.73).
