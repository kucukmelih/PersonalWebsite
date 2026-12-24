import type { Project } from '../types';

/**
 * Projeler, sitede göründükleri sırayla.
 * Boş bırakılan ya da silinen alanlar sayfada hiç görünmez.
 *
 * "Doğrula" notları yalnız bu dosyada kalır, siteye çıkmaz.
 * Ayrıntıları docs/dogrulanacaklar.md içinde.
 */
export const projects: Project[] = [
  {
    // Doğrula: ürün adı, katkı maddeleri ve teknoloji listesi CV'de yok.
    // Başarı oranı kullanıcının isteğiyle yazıldı (24 Aralık 2026). Hep "geçmiş sınav soruları" ile birlikte geçer.
    slug: 'anchovision',
    name: 'Anchovision',
    shortName: 'Anchovision',
    kind: 'Mobil uygulama, yapay zekâ',
    summary: 'YKS, LGS ve KPSS’ye hazırlananlara takıldıkları sorunun çözüm yolunu anlatan mobil öğrenme platformu. Geçmiş sınav sorularında %99,503 başarı oranına ulaştı.',
    role: 'Kurucu, mobil uygulama ve yapay zekâ geliştiricisi',
    status: 'Geliştirmeye devam ediyorum',
    period: '2025’ten beri',
    score: 'Geçmiş sınav sorularında %99,503',
    palette: 'civit',
    scene: 'anchovision',
    visual: 'shadow',
    visualNote: 'Şekiller temsilî gölgeler, uygulamanın gerçek ekranları değil.',
    intro:
      'Anchovision, 2025’te kurduğum girişim. Ana ürünü Sınav Asistanım: çözemediğin soruyu gönderiyorsun, uygulama sana yalnız cevabı değil, çözüm yolunu da anlatıyor.',
    need: [
      'Sınava çalışan biri bir soruda takıldığında iki şeye ihtiyaç duyuyor: çözümün nasıl kurulduğunu görmeye ve aynı yerde bir daha takılmamaya. Cevap anahtarı ilkini de ikincisini de vermiyor.',
    ],
    approach: [
      'Öğrenci soruyu yazıyor, fotoğrafını çekiyor ya da galeriden seçiyor. Uygulama kısa bir açıklamayla çözüm yolunu gösteriyor; soru karmaşıksa adım adım ilerliyor.',
      'Sorulan sorular derslere ve konulara göre toplanıyor. Bir süre sonra hangi konunun tekrar istediği analiz ekranında görünüyor.',
    ],
    contribution: [
      'Girişimi kurdum, ürünün kapsamını ve ekranlarını belirledim.',
      'Mobil uygulamayı geliştiriyorum.',
      'Soru çözen yapay zekâ akışını kuruyor ve gerçek sınav sorularıyla deniyorum.',
    ],
    tech: ['React Native', 'Expo', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL'],
    steps: [
      { scene: 'soru', caption: 'Takıldığın soruyu yaz ya da fotoğrafını çek.' },
      { scene: 'cozum', caption: 'Cevabı değil, çözüm yolunu gör.' },
      { scene: 'analiz', caption: 'Hangi konunun tekrar istediğini fark et.' },
    ],
    links: [{ label: 'anchovision.com', href: 'https://anchovision.com' }],
  },
  {
    // Doğrula: işletmenin izni. Ad, bağlantı ve ekranlar permissions.json açılınca gelir.
    slug: 'kahve-dukkani-sitesi',
    name: 'Bir kahve dükkânının sitesi',
    shortName: 'Kahve dükkânı',
    kind: 'İşletme web sitesi',
    summary: 'Menüsünü, kahvelerini ve dükkânını anlatan üç dilli site. Masadaki QR kod da aynı yere açılıyor.',
    role: 'Tasarım ve geliştirme',
    status: 'Bitmek üzere',
    period: '2026',
    palette: 'kehribar',
    scene: 'kahve',
    visual: 'shadow',
    visualNote: 'Site henüz yayında değil. Dükkânın onayı tamamlanana kadar burada ekranları değil, gölgeleri duruyor.',
    intro:
      'Bir kahve dükkânı için sıfırdan tasarlayıp geliştirdiğim site. Ziyaretçi menüye tek dokunuşla ulaşıyor, merak ederse kahvesinin nasıl demlendiğini de izleyebiliyor.',
    need: [
      'Kafeye gelmeden önce insanlar menüye, konuma ve çalışma saatlerine bakıyor; çoğu bunu telefonda, ayaküstü yapıyor. Bu üç bilgi birkaç saniyede bulunmuyorsa sitenin geri kalanının önemi kalmıyor.',
      'Bir de kahvenin kendisi var: nereden geldiği ve nasıl hazırlandığı merak edilen bir hikâye.',
    ],
    approach: [
      'Menü, konum ve iletişim her ekranda en fazla bir dokunuş uzakta. Hikâye kısmı ise isteyene açılıyor: demleme yöntemlerini gösteren etkileşimli bir tezgâh ve küçük bir kahve rehberi var.',
      'Masadaki QR kod için ayrı, sade bir karşılama sayfası hazırladım. Site Türkçe, İngilizce ve Arapça çalışıyor; Arapça sayfalar sağdan sola diziliyor.',
    ],
    contribution: [
      'Sayfa yapısını, görsel dili ve hareketleri tasarladım.',
      'Siteyi mobil öncelikli geliştirdim.',
      'Teknik SEO temelini, yapılandırılmış işletme bilgilerini ve erişilebilirlik kontrollerini kurdum.',
    ],
    tech: ['Astro', 'TypeScript', 'Tailwind CSS', 'Statik yayın'],
  },
  {
    // Doğrula: katkının kapsamı ve ekranların paylaşım izni.
    slug: 'otreka',
    name: 'Otreka – Business OS',
    shortName: 'Otreka',
    kind: 'Restoran ve kafe yönetim platformu',
    summary: 'Otel, restoran ve kafelerin günlük işini yürüttüğü platformun masaüstü, mobil ve web uygulamalarında çalıştım.',
    role: 'Yazılım ve ürün geliştirici',
    status: 'Ekip çalışması',
    period: 'Nisan – Kasım 2026',
    palette: 'cam',
    scene: 'otreka',
    visual: 'shadow',
    visualNote: 'Gördüğün şekiller temsilî gölgeler, ürünün gerçek ekranları değil.',
    intro:
      'Otreka; restoran, kafe ve otellerin sipariş, masa ve kasa işlerini tek yerden yürüttüğü bir platform. Nisan ve Kasım 2026 arasında ekipte yazılım ve ürün geliştirici olarak yer aldım.',
    need: [
      'Yoğun bir serviste salon, mutfak ve kasa aynı anda çalışır. Aynı bilgi kasadaki bilgisayarda, garsonun telefonunda ve yöneticinin tarayıcısında tutarlı görünmek zorundadır.',
    ],
    contribution: [
      'Platformun masaüstü, mobil ve web uygulamalarının geliştirilmesinde yer aldım.',
      'Ürün tasarımına katkı verdim.',
      'Dağıtım ve müşteri kurulum süreçlerinde çalıştım.',
    ],
    links: [{ label: 'otreka.com', href: 'https://otreka.com' }],
  },
  {
    // Doğrula: Anchovision ile ilişkisi. Netleşene kadar iki proje birbirine bağlanmadı.
    slug: 'lgs-smart-learning-ai',
    name: 'LGS Smart Learning AI',
    shortName: 'LGS Smart Learning',
    kind: 'Mobil öğrenme uygulaması',
    summary: 'LGS’ye hazırlanan öğrencinin seviyesine uyum sağlayan, yapay zekâ destekli mobil öğrenme uygulaması.',
    role: 'Geliştirici',
    status: 'Bitirme projesi',
    palette: 'buz',
    scene: 'lgs',
    visual: 'shadow',
    visualNote: 'Şekiller temsilî gölgeler, uygulamanın gerçek ekranları değil.',
    intro:
      'Yazılım mühendisliği bitirme projem. Soru şuydu: LGS’ye hazırlanan iki öğrenci aynı sırayla mı çalışmalı, yoksa çalışma planı öğrencinin kendisine göre mi değişmeli?',
    approach: [
      'Uygulamayı adaptif öğrenme üzerine kurdum: çalışma sırası herkes için aynı değil, öğrencinin seviyesine göre değişiyor.',
      'Yapay zekâ tarafında RAG yaklaşımını kullandım. Bu yöntemde model yanıt vermeden önce ilgili kaynağı bulur ve cevabını ona dayandırır.',
    ],
    tech: ['Mobil uygulama', 'RAG', 'Adaptif öğrenme', 'Yapay zekâ'],
  },
  {
    // Doğrula: CV "sıfırdan", depo "ince ayarlı GPT-2" diyor. Sitede ikisi de yazmıyor.
    slug: 'fikra-ureticisi',
    name: 'Yapay zekâ destekli fıkra üretici',
    shortName: 'Fıkra üretici',
    kind: 'Web sitesi, yapay zekâ',
    summary: 'Türkçe fıkralarla eğitilen bir dil modelinin yeni fıkralar yazdığı web sitesi.',
    role: 'Scrum Master, model ve backend geliştirme',
    status: 'Dönem projesi, ekip çalışması',
    palette: 'nar',
    scene: 'fikra',
    visual: 'shadow',
    visualNote: 'Şekiller temsilî gölgeler, sitenin gerçek ekranları değil.',
    intro:
      'Altı kişilik bir ekiple yaptığımız dönem projesi. Türkçe fıkra verilerini hazırladık, bir dil modelini bu metinlerle eğittik ve sonucu bir web sitesine bağladık.',
    need: [
      'Bir modele bilgi sormak kolay, onu güldürmeye çalışmak zor. Fıkra kısa olmalı, kahramanı tanıdık gelmeli ve son cümle beklenmeyen yerden vurmalı.',
    ],
    contribution: [
      'Scrum Master olarak ekibin işleyişini ve veri ön işleme sürecini yönettim.',
      'Dil modelini Türkçe fıkralarla eğittim.',
      'Backend’i geliştirdim, web arayüzünde ekip arkadaşlarımla çalıştım.',
    ],
    sample: {
      lines: [
        { who: 'soru', text: 'Temel sınavda hiçbir şey yazmamış. Öğretmen: “Bu ne?”' },
        { who: 'cevap', text: 'Temel: “Sessiz protesto.”' },
      ],
      note: 'Projenin herkese açık deposundaki örnek çıktılardan.',
    },
    tech: ['Python', 'PyTorch', 'FastAPI', 'HTML, CSS, JavaScript'],
    links: [{ label: 'Kaynak kod', href: 'https://github.com/Maltepe-University-SWEng/term-project-team-8' }],
  },
  {
    // Doğrula: mauteknofest.com şu an açılmıyor, bu yüzden bağlantı yok.
    slug: 'mau-teknofest',
    name: 'MAU Teknofest Kulübü sitesi',
    shortName: 'MAU Teknofest',
    kind: 'Kulüp web sitesi',
    summary: 'Maltepe Üniversitesi Teknofest Kulübü’nün resmî sitesini geliştirip kendi sunucumuzda yayına aldım.',
    role: 'Geliştirme ve yayına alma',
    palette: 'kor',
    scene: 'teknofest',
    visual: 'shadow',
    visualNote: 'Şekiller temsilî gölgeler, sitenin gerçek ekranları değil.',
    intro:
      'Başkan yardımcılığını yaptığım kulübün resmî web sitesi. Geliştirmesinden sunucuya kurulmasına kadar bütün adımlarıyla ilgilendim.',
    approach: [
      'Siteyi hazır bir platforma koymak yerine kendi sunucumuzda yayına aldım.',
    ],
    contribution: [
      'Resmî siteyi geliştirdim.',
      'Sunucu kurulumunu yapıp siteyi yayına aldım.',
      'Ağustos 2025 – Mart 2026 arasında başkan yardımcısı olarak teknik ve organizasyonel işleri koordine ettim.',
    ],
  },
];
