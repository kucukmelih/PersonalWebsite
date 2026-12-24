import type { PaletteName } from '@/stage/palettes';

export interface LinkItem {
  label: string;
  href: string;
}

export interface Shot {
  /** src/generated/images.ts içindeki anahtar */
  image: string;
  alt: string;
  caption?: string;
}

/** Sahnesi src/scenes/index.tsx içindeki StepScene */
export type StepName = 'soru' | 'cozum' | 'analiz';

export interface Step {
  scene: StepName;
  caption: string;
}

export type SceneName = 'anchovision' | 'kahve' | 'otreka' | 'lgs' | 'fikra' | 'teknofest';

export interface Project {
  slug: string;
  name: string;
  /** Çok büyük punto için kısa ad */
  shortName: string;
  kind: string;
  /** Tek cümlelik tanım */
  summary: string;
  role: string;
  /** Dürüst durum etiketi. Bilinmiyorsa boş bırak, sayfada görünmez. */
  status?: string;
  period?: string;
  /** Ölçülmüş başarı; neyin üzerinde ölçüldüğü hep aynı cümlede yazar */
  score?: string;
  palette: PaletteName;
  scene: SceneName;
  /** real: gerçek ekran görüntüsü · shadow: temsilî gölge */
  visual: 'real' | 'shadow';
  visualNote: string;
  /** Boş bırakılan alanlar sayfada hiç görünmez */
  intro?: string;
  need?: string[];
  approach?: string[];
  contribution?: string[];
  process?: { title: string; text: string }[];
  results?: string[];
  tech?: string[];
  sample?: { lines: { who: 'soru' | 'cevap'; text: string }[]; note: string };
  /** Gerçek ekran görüntüleri */
  shots?: Shot[];
  /** Ürünün ne yaptığını anlatan temsilî sahneler */
  steps?: Step[];
  links?: LinkItem[];
}

/** Kurulum sahnesinin sonunda beliren temsilî sayfa */
export interface SampleSite {
  note: string;
  address: string;
  brand: string;
  nav: string[];
  title: string;
  text: string;
  button: string;
  cards: { title: string; text: string }[];
}

export interface Content {
  meta: {
    title: string;
    titleTemplate: string;
    description: string;
    ogAlt: string;
  };
  common: {
    skip: string;
    menuOpen: string;
    menuClose: string;
    menuTitle: string;
    menuNote: string;
    navLabel: string;
    nav: LinkItem[];
    contactCta: string;
    /** Yalnız CV paylaşımına izin verildiğinde görünür */
    cv: string;
    motionOff: string;
    motionOn: string;
    backToProjects: string;
    sample: SampleSite;
  };
  footer: {
    privacy: string;
    navLabel: string;
    socialLabel: string;
    /** Telif satırında yıl ve adın ardından gelir */
    rights: string;
    /** Siteyi yapanın imzası */
    credit: LinkItem;
  };
  home: {
    hero: { title: string[]; lead: string; primary: LinkItem; secondary: LinkItem };
    acts: { label: string; open: string; captions: { anchovision: string[] } };
    school: { title: string; lead: string };
    services: { title: string; lead: string; steps: { title: string; text: string }[]; cta: LinkItem };
    about: { title: string; body: string[]; cta: LinkItem };
  };
  projectsPage: { title: string; lead: string; metaDescription: string };
  projectPage: {
    need: string;
    approach: string;
    contribution: string;
    process: string;
    results: string;
    tech: string;
    role: string;
    status: string;
    kind: string;
    period: string;
    score: string;
    links: string;
    gallery: string;
    steps: string;
    sample: string;
    next: string;
  };
  servicesPage: {
    /** Büyük başlık, satır satır */
    title: string[];
    lead: string;
    metaDescription: string;
    cta: LinkItem;
    scene: { title: string; steps: { title: string; text: string }[] };
    scope: { title: string; lead: string; items: { title: string; text: string }[] };
    work: { title: string; text: string; cta: string };
    honest: { title: string; items: string[] };
    closing: { title: string; text: string; cta: LinkItem };
  };
  aboutPage: {
    title: string;
    lead: string;
    metaDescription: string;
    timeline: {
      title: string;
      lead: string;
      items: {
        title: string;
        place: string;
        /** YYYY-MM. Bitişi yoksa sürüyor demektir. */
        from: string;
        to?: string;
        when: string;
        text: string;
        kind: 'egitim' | 'is' | 'girisim' | 'gonullu';
      }[];
      kinds: Record<'egitim' | 'is' | 'girisim' | 'gonullu', string>;
    };
    approach: { title: string; items: { title: string; text: string }[] };
    skills: { title: string; groups: { title: string; text: string; items: string[] }[] };
    certificates: { title: string; items: { name: string; by: string }[] };
    idea: { title: string; body: string[]; slider: string; near: string; far: string };
    links: { title: string };
  };
  contactPage: {
    title: string;
    lead: string;
    metaDescription: string;
    composer: Composer;
    direct: { title: string; email: string; linkedin: string; github: string };
  };
  lab: { title: string; lead: string; items: { title: string; text: string; href: string }[] };
  notFound: { title: string; lead: string; home: string; projects: string };
}

export interface Composer {
  /** Bölümün ekran okuyucudaki adı */
  title: string;
  /** JavaScript kapalıysa seçimlerin yerine görünür */
  noScript: string;
  topicLegend: string;
  topics: {
    id: string;
    label: string;
    subject: string;
    sentence: string;
    stageLegend: string;
    stages: { id: string; label: string; sentence: string }[];
  }[];
  noteLabel: string;
  notePlaceholder: string;
  nameLabel: string;
  greeting: string;
  closing: string;
  previewLabel: string;
  empty: string;
  send: string;
  copy: string;
  copied: string;
  copyFailed: string;
  honesty: string;
}
