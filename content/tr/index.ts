import type { Content } from '../types';

/**
 * Sitenin Türkçe metinleri. Sayfalarda gördüğün her cümle burada ya da
 * projects.ts içinde durur; bileşenlerin içinde metin yoktur.
 */
export const tr: Content = {
  meta: {
    title: 'Melih Küçük | Yazılım, yapay zekâ ve web siteleri',
    titleTemplate: '%s | Melih Küçük',
    description:
      'Melih Küçük’ün kişisel sitesi. Yapay zekâ destekli kendi ürünlerini geliştiriyor, kafe, restoran ve küçük işletmelere web sitesi yapıyor.',
    ogAlt: 'Karanlıkta mor ışıkla aydınlanan bir perde ve üzerinde “Fikirleri ekrana çıkarıyorum.” yazısı',
  },

  common: {
    skip: 'İçeriğe geç',
    menuOpen: 'Menü',
    menuClose: 'Kapat',
    menuTitle: 'Site menüsü',
    menuNote: 'Web sitesi, iş birliği ya da kısa bir merhaba için bana yazabilirsin.',
    navLabel: 'Ana menü',
    nav: [
      { label: 'Projeler', href: '/projeler/' },
      { label: 'Web hizmetleri', href: '/web-hizmetleri/' },
      { label: 'Hakkımda', href: '/hakkimda/' },
    ],
    contactCta: 'Bana yaz',
    cv: 'CV’yi indir',
    motionOff: 'Hareketi durdur',
    motionOn: 'Hareketi başlat',
    backToProjects: 'Bütün projeler',
    /** Kurulan sitenin son hâli. Temsilîdir; gerçek bir işletme adı yazılmaz. */
    sample: {
      note: 'Temsilî örnek, gerçek bir müşteri sitesi değil.',
      address: 'senin adresin',
      brand: 'Senin markan',
      nav: ['Menü', 'Konum'],
      title: 'Kapından girmeden tanısınlar.',
      text: 'Menün, konumun ve hikâyen ilk bakışta görünsün.',
      button: 'Yol tarifi al',
      cards: [
        { title: 'Menü', text: 'Tek dokunuşla' },
        { title: 'Konum', text: 'Haritada bir adım' },
        { title: 'İletişim', text: 'Aramak kolay olsun' },
      ],
    },
  },

  footer: {
    privacy: 'Bu site çerez kullanmaz ve seni izlemez.',
    navLabel: 'Alt menü',
    socialLabel: 'Bağlantılar',
    rights: 'Tüm hakları saklıdır.',
    credit: { label: 'Developed by Anchovision', href: 'https://anchovision.com/' },
  },

  home: {
    hero: {
      title: ['Fikirleri', 'ekrana', 'çıkarıyorum.'],
      lead: 'Ben Melih Küçük. Yapay zekâ destekli kendi ürünlerimi geliştiriyor, işletmelere web sitesi yapıyorum.',
      primary: { label: 'Projelerime bak', href: '/projeler/' },
      secondary: { label: 'İşletmem için site istiyorum', href: '/web-hizmetleri/' },
    },
    acts: {
      label: 'Öne çıkan projeler',
      open: 'Projeyi incele',
      captions: {
        anchovision: [
          'Takıldığın soruyu yaz ya da fotoğrafını çek.',
          'Cevabı değil, çözüm yolunu gör.',
          'Hangi konunun tekrar istediğini fark et.',
        ],
      },
    },
    school: {
      title: 'Üniversitede yakılan ışıklar',
      lead: 'Bitirme projem, bir dönem projesi ve başkan yardımcılığını yaptığım kulübün sitesi.',
    },
    services: {
      title: 'Aynı ışık, senin işletmen için.',
      lead: 'Kafe, restoran, kişisel marka: siteni çizip geliştiriyor, yayına hazırlıyorum.',
      steps: [
        { title: 'Önce dinliyorum', text: 'Ne yaptığını, kime ulaşmak istediğini ve neyin şart olduğunu konuşuyoruz.' },
        { title: 'Parçalar yerini buluyor', text: 'Menü, konum, fotoğraf, iletişim: hepsi ziyaretçinin aradığı sıraya giriyor.' },
        { title: 'Site ortaya çıkıyor', text: 'Telefonda da bilgisayarda da rahat okunan, hızlı açılan bir site oluyor.' },
      ],
      cta: { label: 'Web hizmetlerini gör', href: '/web-hizmetleri/' },
    },
    about: {
      title: 'Yazılım mühendisliği okudum. En çok da ürün yaparken öğrendim.',
      body: [
        'Restoranlar için bir yönetim platformunda, telekom verisi işleyen hatlarda ve kendi girişimim Anchovision’da çalıştım. Bir işe başlarken önce onu kimin kullanacağına ve neye ihtiyacı olduğuna bakıyorum. Tasarım da kod da bunun üzerine kuruluyor.',
      ],
      cta: { label: 'Daha yakından tanı', href: '/hakkimda/' },
    },
  },

  projectsPage: {
    title: 'Projeler',
    lead: 'Her proje kendi ışığıyla yanıyor. Oyma şekiller temsilî gölgeler, ürünlerin gerçek ekranları değil.',
    metaDescription:
      'Melih Küçük’ün projeleri: Anchovision, bir kahve dükkânının web sitesi, Otreka, LGS Smart Learning AI, fıkra üretici ve MAU Teknofest Kulübü sitesi.',
  },

  projectPage: {
    need: 'İhtiyaç',
    approach: 'Yaklaşım',
    contribution: 'Benim payım',
    process: 'Süreç',
    results: 'Sonuç',
    tech: 'Kullandıklarım',
    role: 'Rolüm',
    status: 'Durum',
    kind: 'Tür',
    period: 'Zaman',
    score: 'Başarı oranı',
    links: 'Bağlantılar',
    gallery: 'Ekran görüntüleri',
    steps: 'Nasıl çalışıyor',
    sample: 'Modelden bir fıkra',
    next: 'Sıradaki proje',
  },

  servicesPage: {
    title: ['İşletmene, telefonda da', 'rahat gezilen', 'bir web sitesi.'],
    lead: 'Kafe, restoran, küçük işletme ya da kişisel marka için siteyi baştan sona ben tasarlıyor ve geliştiriyorum. Teknik kısmı bilmen gerekmiyor.',
    metaDescription:
      'Kafe, restoran, küçük işletme ve kişisel markalar için web sitesi tasarımı ve geliştirme. Mobil uyum, temel teknik SEO ve yayına alma desteği.',
    cta: { label: 'Siteni konuşalım', href: '/iletisim/?konu=site' },
    scene: {
      title: 'Bir site nasıl ortaya çıkar?',
      steps: [
        { title: 'Konuşuyoruz', text: 'İşletmeni, müşterilerini ve sitenden ne beklediğini anlatıyorsun. Elindeki fotoğraf, menü ve metinlere birlikte bakıyoruz.' },
        { title: 'Yerleşimi kuruyorum', text: 'Ziyaretçinin en çok aradığı bilgi en üste geliyor. Tasarımı görüyorsun, birlikte düzeltiyoruz.' },
        { title: 'Geliştiriyorum', text: 'Onayladığın tasarımı çalışan bir siteye dönüştürüyor, telefon, tablet ve bilgisayarda deniyorum.' },
        { title: 'Yayına hazırlıyorum', text: 'Alan adı ve barındırma kurulumunda yanında oluyor, siteyi çalışır hâlde teslim ediyorum.' },
      ],
    },
    // Doğrula: kapsam taslaktır. Vermediğin hizmeti sil, fiyat ve süre ekleme kararı sende.
    scope: {
      title: 'Neleri yapıyorum?',
      lead: 'Kapsamı işin belirliyor. Çoğu işletme sitesinde bunlar bulunuyor.',
      items: [
        { title: 'İşine özel tasarım', text: 'Hazır tema giydirmiyorum. Renkler, yazılar ve düzen senin işletmene göre çiziliyor.' },
        { title: 'Her ekrana uyum', text: 'Telefon, tablet ve bilgisayar için ayrı ayrı düşünülmüş yerleşim.' },
        { title: 'Kolay iletişim', text: 'Arama, yol tarifi, mesaj ve sosyal medya bağlantıları ziyaretçinin elinin altında.' },
        { title: 'Doğru işletme bilgisi', text: 'Adres, çalışma saatleri ve hizmetler hem insanların hem arama motorlarının okuyabileceği düzende.' },
        { title: 'Teknik SEO temeli', text: 'Başlıklar, açıklamalar, hız ve site haritası. Sıralama sözü vermem, sağlam bir temel kurarım.' },
        { title: 'Yayına alma', text: 'Alan adı, barındırma ve güvenli bağlantı kurulumunda destek.' },
        { title: 'Sonrası', text: 'Bakım ve küçük güncellemeler, konuşup anlaşırsak.' },
      ],
    },
    work: {
      title: 'Son yaptığım işletme sitesi',
      text: 'Bir kahve dükkânı için hazırladığım üç dilli site. Bitmek üzere.',
      cta: 'Nasıl yaptığımı oku',
    },
    honest: {
      title: 'Baştan söyleyeyim',
      items: [
        'Google’da birinci sıra ya da belirli bir satış artışı sözü vermem.',
        'Fiyat ve süreyi, ihtiyacını dinlemeden söylemem.',
        'Olmayan yorum, müşteri ya da başarı rakamı yazmam; senin sitende de yazmam.',
      ],
    },
    closing: {
      title: 'Bir cümleyle başlayabilirsin.',
      text: 'İşletmenin adını ve ne istediğini yazman yeterli, gerisini konuşurken netleştiririz.',
      cta: { label: 'Bana yaz', href: '/iletisim/?konu=site' },
    },
  },

  aboutPage: {
    title: 'Fikirle ekran arasındaki mesafede çalışıyorum.',
    lead: 'Ben Melih. Yazılım mühendisliği okudum; yapay zekâ, mobil ve web tarafında ürün geliştiriyorum. İstanbul’da yaşıyorum.',
    metaDescription:
      'Melih Küçük kimdir? Eğitim, deneyim ve çalışma biçimi: yazılım mühendisliği, yapay zekâ, veri, mobil ve web geliştirme.',
    // Doğrula: CV'de ayı yazmayan dönemlerde (lisans, Anchovision) from/to ayları varsayımdır.
    // Sayfada yalnız "when" metni görünür; aylar çizginin uzunluğunu belirler.
    timeline: {
      title: 'Yanan ışıklar',
      lead: 'Her çizgi bir dönem. Uzunluğu ne kadar sürdüğünü gösteriyor.',
      kinds: { egitim: 'Eğitim', is: 'İş ve staj', girisim: 'Girişim', gonullu: 'Kulüp' },
      items: [
        {
          title: 'Yazılım Mühendisliği, lisans (İngilizce)',
          place: 'Maltepe Üniversitesi',
          from: '2021-09',
          to: '2026-06',
          when: '2021 – 2026',
          text: 'Yapay zekâ, veri bilimi, büyük veri, makine öğrenmesi ve mobil geliştirme dersleri aldım. Öncesinde Amasya Kutlubey Fen Lisesi’nde okudum.',
          kind: 'egitim',
        },
        {
          title: 'Kurucu, mobil uygulama ve yapay zekâ geliştiricisi',
          place: 'Anchovision',
          from: '2025-01',
          when: '2025’ten beri',
          text: 'YKS, LGS ve KPSS öğrencileri için yapay zekâ destekli mobil öğrenme platformunu geliştiriyorum.',
          kind: 'girisim',
        },
        {
          title: 'Veri bilimi ve veri yönetimi stajyeri',
          place: 'İnnova Bilişim, Türk Telekom',
          from: '2025-06',
          to: '2025-07',
          when: 'Haziran – Temmuz 2025',
          text: 'Telekom verisi için Python ve SQL ile veri hatları (ETL) kurdum; canlı akışlarda dönüştürme ve doğrulama üzerinde çalıştım.',
          kind: 'is',
        },
        {
          title: 'Başkan yardımcısı',
          place: 'Maltepe Üniversitesi Teknofest Kulübü',
          from: '2025-08',
          to: '2026-03',
          when: 'Ağustos 2025 – Mart 2026',
          text: 'Teknik ve organizasyonel işleri koordine ettim, kulübün sitesini geliştirip yayına aldım.',
          kind: 'gonullu',
        },
        {
          title: 'Yazılım geliştirme stajyeri',
          place: 'Software Persona, TNC Group',
          from: '2026-02',
          to: '2026-03',
          when: 'Şubat – Mart 2026',
          text: 'Arayüz tasarımı, web, mobil ve veritabanı üzerine eğitim alıp mentorluk eşliğinde projeler geliştirdim.',
          kind: 'is',
        },
        {
          title: 'Yazılım ve ürün geliştirici',
          place: 'Otreka – Business OS',
          from: '2026-04',
          to: '2026-11',
          when: 'Nisan – Kasım 2026',
          text: 'Restoran, kafe ve oteller için geliştirilen platformun masaüstü, mobil ve web uygulamalarında çalıştım.',
          kind: 'is',
        },
      ],
    },
    approach: {
      title: 'Nasıl çalışırım?',
      items: [
        { title: 'Önce kullanacak kişiyi düşünürüm', text: 'Ekranı kim, nerede, hangi aceleyle açacak? Tasarım bu sorunun cevabıyla başlar.' },
        { title: 'Erken gösteririm', text: 'Yarım bir taslak, uzun bir anlatımdan daha çok şey söyler. Fikri çabucak ekrana çıkarır, üzerinde konuşurum.' },
        { title: 'Bilmediğimi söylerim', text: 'Emin olmadığım bir sayıyı, sözü ya da süreyi kesinmiş gibi yazmam.' },
      ],
    },
    skills: {
      title: 'Elimdeki aletler',
      groups: [
        { title: 'Ürün geliştirmek', text: 'Mobil uygulama ve web sitesi, arayüzünden yayına kadar.', items: ['JavaScript', 'HTML', 'CSS', 'Figma', 'Git', 'Docker'] },
        { title: 'Yapay zekâ', text: 'Dil modellerini gerçek bir işe bağlamak.', items: ['Python', 'RAG', 'LangChain', 'LangGraph', 'Makine öğrenmesi'] },
        { title: 'Veri', text: 'Veriyi toplamak, temizlemek ve doğru yere taşımak.', items: ['SQL', 'PostgreSQL', 'MySQL', 'MSSQL', 'Cassandra', 'Spark', 'Hadoop', 'Kafka', 'Airflow'] },
        { title: 'Görsel üretim', text: 'Bir fikri anlatacak görseli kendim hazırlamak.', items: ['Blender', 'Figma'] },
        { title: 'Diller', text: 'Lisans programım İngilizceydi.', items: ['Türkçe (ana dil)', 'İngilizce (B2)'] },
      ],
    },
    certificates: {
      title: 'Seçtiğim sertifikalar',
      items: [
        { name: 'Machine Learning Specialization', by: 'DeepLearning.AI ve Stanford' },
        { name: 'CS50’s Introduction to Programming with Python', by: 'Harvard' },
        { name: 'LangChain, LangGraph, RAG ve LLM Orchestration', by: 'Udemy' },
        { name: 'Yapay Zekâ Modülleri 1 ve 2', by: 'YÖK Veri Analizi Okulu' },
        { name: 'İleri Seviye Python', by: 'Turkcell Geleceği Yazanlar' },
      ],
    },
    idea: {
      title: 'Bu sitenin fikri',
      body: [
        'Karagöz’ün oynatıldığı beyaz perdeye hayal perdesi de denir. Arkasında bir ışık, önünde seyirci vardır. Bir şekil perdeden uzaktayken gölgesi büyük ve bulanıktır; yaklaştıkça küçülür, keskinleşir, tanınır. Şekillerin kenarındaki delik sıraları da Karagöz tasvirlerinin deri oymasından geliyor.',
        'Yazılım geliştirmek de buna benziyor. Bu yüzden sitede fikirler gölge olarak başlıyor ve ekrana yaklaştıkça netleşiyor. Işık ile gölge gerçek zamanlı hesaplanıyor, lambayı imlecin ya da parmağın taşıyor.',
      ],
      slider: 'Şekilleri perdeye yaklaştır',
      near: 'Perdede',
      far: 'Lambanın yanında',
    },
    links: { title: 'Beni bulabileceğin yerler' },
  },

  contactPage: {
    title: 'Perde senin.',
    lead: 'Bir site, bir iş teklifi ya da yarım bir fikir. Birkaç seçim yap, mesajın kendiliğinden yazılsın. İstersen doğrudan yaz.',
    metaDescription: 'Web sitesi, iş teklifi ya da iş birliği için Melih Küçük’e yaz. E-posta, LinkedIn ve GitHub bağlantıları.',
    composer: {
      title: 'Mesajını birlikte yazalım',
      noScript: 'Seçerek mesaj hazırlamak için tarayıcında JavaScript açık olmalı. Doğrudan e-posta da yazabilirsin.',
      topicLegend: 'Ne hakkında yazıyorsun?',
      topics: [
        {
          id: 'site',
          label: 'İşletmem için web sitesi',
          subject: 'Web sitesi hakkında',
          sentence: 'İşletmem için bir web sitesi yaptırmak istiyorum.',
          stageLegend: 'Şu an ne durumda?',
          stages: [
            { id: 'yok', label: 'Hiç sitem yok', sentence: 'Şu an bir sitem yok, sıfırdan başlayacağız.' },
            { id: 'yenile', label: 'Var, yenilensin', sentence: 'Bir sitem var ama yenilenmesini istiyorum.' },
            { id: 'fikir', label: 'Sadece fikir alıyorum', sentence: 'Henüz karar vermedim, önce nasıl ilerlediğini öğrenmek istiyorum.' },
          ],
        },
        {
          id: 'is',
          label: 'İş teklifi',
          subject: 'Bir iş teklifi',
          sentence: 'Seninle bir iş fırsatını konuşmak istiyorum.',
          stageLegend: 'Nasıl bir çalışma?',
          stages: [
            { id: 'tam', label: 'Tam zamanlı', sentence: 'Tam zamanlı bir pozisyon düşünüyoruz.' },
            { id: 'proje', label: 'Proje bazlı', sentence: 'Belirli bir proje için çalışacak birini arıyoruz.' },
            { id: 'acik', label: 'Konuşmaya açık', sentence: 'Çalışma biçimini konuşarak netleştirebiliriz.' },
          ],
        },
        {
          id: 'urun',
          label: 'Birlikte ürün geliştirmek',
          subject: 'Birlikte bir ürün',
          sentence: 'Birlikte geliştirebileceğimiz bir ürün fikrim var.',
          stageLegend: 'Fikir ne aşamada?',
          stages: [
            { id: 'taslak', label: 'Aklımda', sentence: 'Fikir şimdilik aklımda, henüz başlamadım.' },
            { id: 'basladi', label: 'Başladım', sentence: 'Üzerinde çalışmaya başladım, birlikte ilerletmek istiyorum.' },
            { id: 'yayinda', label: 'Kullanılıyor', sentence: 'Ürün şu an kullanılıyor, geliştirmek istiyorum.' },
          ],
        },
        {
          id: 'merhaba',
          label: 'Sadece merhaba',
          subject: 'Merhaba',
          sentence: 'Siteni gördüm, tanışmak istedim.',
          stageLegend: 'Beni nereden buldun?',
          stages: [
            { id: 'linkedin', label: 'LinkedIn', sentence: 'Seni LinkedIn’de gördüm.' },
            { id: 'github', label: 'GitHub', sentence: 'Seni GitHub’da gördüm.' },
            { id: 'tanidik', label: 'Bir tanıdıktan', sentence: 'Seni bir tanıdığım önerdi.' },
          ],
        },
      ],
      noteLabel: 'Eklemek istediğin bir şey',
      notePlaceholder: 'Örneğin işletmenin adı ya da merak ettiğin bir şey',
      nameLabel: 'Adın',
      greeting: 'Merhaba Melih,',
      closing: 'Görüşmek üzere,',
      previewLabel: 'Mesajın',
      empty: 'Bir konu seç, mesajın burada belirsin.',
      send: 'E-posta uygulamamda aç',
      copy: 'Metni kopyala',
      copied: 'Kopyalandı',
      copyFailed: 'Kopyalanamadı, metni elle seçebilirsin',
      honesty: 'Bu sayfa hiçbir şey göndermez ve kaydetmez. Mesaj senin e-posta uygulamanda açılır, göndermeden önce değiştirebilirsin.',
    },
    direct: { title: 'Doğrudan ulaş', email: 'E-posta', linkedin: 'LinkedIn', github: 'GitHub' },
  },

  /**
   * Laboratuvar: items boşken bölüm sitede hiç görünmez ve menüye girmez.
   * Hazır bir deney olduğunda buraya eklemek yeterli.
   */
  lab: {
    title: 'Laboratuvar',
    lead: 'Küçük deneyler, yarım araçlar, denemeler.',
    items: [],
  },

  notFound: {
    title: 'Bu perdede bir şey yok.',
    lead: 'Aradığın sayfa taşınmış ya da hiç açılmamış olabilir.',
    home: 'Ana sayfaya dön',
    projects: 'Projelere bak',
  },
};
