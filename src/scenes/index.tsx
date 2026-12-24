import type { Project, SampleSite as SampleSiteContent, StepName } from '@content/types';
import { Fig, Shape, Shot } from './parts';

/**
 * Sahne kompozisyonları. Yerleşimler src/styles/scenes.css içinde, perdenin
 * kendi oranına göre (container query) durur; aynı sahne geniş, kare ya da
 * dikey perdede farklı dizilir.
 */

export function HeroScene() {
  return (
    <>
      <Fig name="kod" className="h-kod" z={0.26} rot={-8} />
      <Fig name="fincan" className="h-fincan" z={0.17} rot={4} tint="#ff5a36" />
      <Fig name="pencere" className="h-pencere" z={0.035} rot={-2} />
      <Fig name="balon" className="h-balon" z={0.12} rot={-5} tint="#ff5fa8" />
      <Fig name="telefon" className="h-telefon" z={0.02} rot={5} />
      <Fig name="imlec" className="h-imlec" z={0.015} sway={3} />
    </>
  );
}

/** Hizmet sayfasının açılışı: perdenin kendisi telefon biçimindedir. */
export function PhoneScene() {
  return (
    <>
      <Fig name="pin" className="s-pin" z={0.14} rot={-8} tint="#ff5fa8" />
      <Fig name="fincan" className="s-fincan" z={0.02} rot={-3} tint="#ff5a36" />
      <Fig name="imlec" className="s-imlec" z={0.05} sway={2.4} />
    </>
  );
}

const PHONES = [
  { name: 'telefon-soru', z: 0.03, rot: -3 },
  { name: 'telefon-cozum', z: 0.012, rot: 2 },
  { name: 'telefon-analiz', z: 0.04, rot: -2 },
] as const;

/** Soru, çözüm, tekrar: üç telefon aynı sorunun yolculuğunu anlatır. */
function AnchovisionScene({ focus }: { focus: boolean }) {
  return (
    <>
      {/* Ana sayfada ışığın bu yanında metin durur */}
      {!focus && <Fig name="soru-kagidi" className="a-kagit" z={0.2} rot={-9} />}
      {PHONES.map((phone, i) => (
        <Fig key={phone.name} {...phone} className={`a-tel a-tel-${i + 1}`} sway={0.7} focus={focus ? `${i}/${PHONES.length}` : undefined} />
      ))}
    </>
  );
}

/** Yakın planda lambanın yeri: her sahnede ışık anlatılan şeyin arkasındadır */
export const STEP_LAMP: Record<StepName, [number, number]> = { soru: [0.44, 0.7], cozum: [0.5, 0.84], analiz: [0.5, 0.74] };

/** Aynı üç adımın yakın planı. Uzaktaki satır bulanıktır, sonuç nettir. */
export function StepScene({ name }: { name: StepName }) {
  switch (name) {
    case 'soru':
      return (
        <>
          <Fig name="soru-kagidi" className="g-kagit" z={0.02} rot={-5} />
          <Fig name="kadraj" className="g-kadraj" z={0.05} sway={1.4} />
          <Fig name="kalem" className="g-kalem" z={0.09} rot={62} sway={1.8} />
        </>
      );
    case 'cozum':
      return (
        <>
          <Fig name="adim-1" className="g-adim1" z={0.13} rot={-4} />
          <Fig name="adim-2" className="g-adim2" z={0.06} rot={3} />
          <Fig name="adim-3" className="g-adim3" z={0.005} rot={-2} />
        </>
      );
    case 'analiz':
      return (
        <>
          <Fig name="tekrar" className="g-tekrar" z={0.05} sway={3} />
          <Fig name="konu-cicegi" className="g-cicek" z={0.012} />
        </>
      );
  }
}

function KahveScene({ project }: { project: Project }) {
  const [desktop, mobile] = project.shots ?? [];
  if (project.visual === 'real' && desktop && mobile) {
    return (
      <>
        <Fig name="fincan" className="k-fincan" z={0.3} rot={-6} />
        <Shot image={desktop.image} alt={desktop.alt} className="k-pencere" frame="window" aspect={1.62} sizes="(max-width: 60rem) 86vw, 46vw" sway={0} />
        <Shot image={mobile.image} alt={mobile.alt} className="k-mobil" sizes="(max-width: 60rem) 28vw, 12vw" sway={0} />
      </>
    );
  }
  return (
    <>
      <Fig name="menu" className="k-menu" z={0.16} rot={-7} />
      <Fig name="kahve-site" className="k-pencere" z={0.008} />
      <Fig name="mobil-site" className="k-mobil" z={0.05} rot={4} />
      <Fig name="fincan" className="k-fincan" z={0.1} rot={-3} />
    </>
  );
}

function OtrekaScene() {
  return (
    <>
      <Fig name="fis" className="o-fis" z={0.16} rot={5} />
      <Fig name="kasa" className="o-kasa" z={0.01} />
      <Fig name="tablet" className="o-tablet" z={0.05} rot={-3} />
      <Fig name="telefon" className="o-telefon" z={0.03} rot={4} />
    </>
  );
}

function LgsScene() {
  return (
    <>
      <Fig name="yol" className="l-yol" z={0.14} rot={-3} />
      <Fig name="optik" className="l-optik" z={0.02} rot={-5} />
      <Fig name="telefon" className="l-telefon" z={0.07} rot={6} />
    </>
  );
}

function FikraScene() {
  return (
    <>
      <Fig name="balon-soru" className="f-soru" z={0.02} rot={-3} />
      <Fig name="balon-cevap" className="f-cevap" z={0.06} rot={3} />
      <Fig name="balon" className="f-balon" z={0.3} rot={-8} />
    </>
  );
}

function TeknofestScene() {
  return (
    <>
      <Fig name="kod" className="t-kod" z={0.18} rot={-8} />
      <Fig name="sunucu" className="t-sunucu" z={0.015} />
      <Fig name="ucak" className="t-ucak" z={0.05} rot={-6} sway={2.4} />
    </>
  );
}

/** Bir projenin sahnesi. `focus`: telefonlar kaydırdıkça sırayla netleşsin. */
export function ProjectScene({ project, focus = false }: { project: Project; focus?: boolean }) {
  switch (project.scene) {
    case 'anchovision':
      return <AnchovisionScene focus={focus} />;
    case 'kahve':
      return <KahveScene project={project} />;
    case 'otreka':
      return <OtrekaScene />;
    case 'lgs':
      return <LgsScene />;
    case 'fikra':
      return <FikraScene />;
    case 'teknofest':
      return <TeknofestScene />;
  }
}

/**
 * Dağınık parçaların bir web sayfasına dönüşmesi. Her parça `from` ile
 * lambanın yanında, bulanık başlar; ilerledikçe yerleşimdeki yerine oturur.
 */
export function BuildScene() {
  return (
    <>
      <Shape className="b-page" skin={0.78} enter="0.22 0.48" sway={0} />
      <Shape className="b-bar" from="0.5 0.1 0.5 0.05 -14 0.3" range="0.06 0.42" sway={0.6} />
      <Shape className="b-logo" from="0.16 0.2 0.12 0.12 30 0.26" range="0.02 0.4" sway={0.6} />
      <Shape className="b-link1" from="0.84 0.16 0.1 0.03 40 0.32" range="0.08 0.44" sway={0.6} />
      <Shape className="b-link2" from="0.7 0.3 0.1 0.03 -30 0.32" range="0.1 0.46" sway={0.6} />
      <Shape className="b-title1" from="0.24 0.62 0.36 0.05 18 0.22" range="0.06 0.48" sway={0.6} />
      <Shape className="b-title2" from="0.6 0.78 0.28 0.05 -22 0.24" range="0.1 0.5" sway={0.6} />
      <Shape className="b-text1" from="0.4 0.36 0.24 0.02 12 0.2" range="0.14 0.52" sway={0.6} />
      <Shape className="b-text2" from="0.12 0.84 0.2 0.02 -16 0.2" range="0.16 0.54" sway={0.6} />
      <Shape className="b-button" from="0.9 0.6 0.13 0.06 24 0.22" range="0.14 0.55" sway={0.6} />
      <Fig name="fincan" className="b-photo" from="0.62 0.5 0.26 0.24 16 0.16" range="0.1 0.54" z={0} sway={0.6} />
      <Shape className="b-card1" from="0.08 0.5 0.16 0.12 -20 0.26" range="0.18 0.58" sway={0.6} />
      <Fig name="pin" className="b-card2" from="0.9 0.86 0.1 0.13 20 0.22" range="0.2 0.6" z={0} sway={0.6} />
      <Shape className="b-card3" from="0.44 0.92 0.16 0.12 10 0.26" range="0.22 0.62" sway={0.6} />
    </>
  );
}

/**
 * Kurulumun son hâli: gölgelerin yerine geçen, gerçek yazıyla dizilmiş örnek
 * sayfa. Bir müşteri sitesi değildir ve görünürken öyle olduğu yazar.
 */
export function SampleSite({ content, step }: { content: SampleSiteContent; step: string }) {
  return (
    <div className="sample-site b-page" data-focus-text={step} aria-hidden="true">
      <div className="ss-bar">
        <i />
        <i />
        <i />
        <span>{content.address}</span>
      </div>
      <p className="ss-brand">{content.brand}</p>
      <p className="ss-nav">
        {content.nav.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </p>
      <p className="ss-title">{content.title}</p>
      <p className="ss-text">{content.text}</p>
      <p className="ss-button">{content.button}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ss-photo" src="/media/figures/fincan-renkli.svg" alt="" width={360} height={330} loading="lazy" />
      <div className="ss-cards">
        {content.cards.map((card) => (
          <p key={card.title}>
            <b>{card.title}</b>
            <span>{card.text}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
