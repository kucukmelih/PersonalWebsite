import type { Metadata } from 'next';
import Link from 'next/link';
import { getContent, getProject } from '@content/index';
import { Page } from '@/components/Page';
import { Screen } from '@/components/Screen';
import { Ink } from '@/components/Title';
import { BuildScene, PhoneScene, ProjectScene, SampleSite } from '@/scenes';
import { Fig } from '@/scenes/parts';

const { servicesPage: t, common } = getContent();

export const metadata: Metadata = {
  title: 'Web hizmetleri',
  description: t.metaDescription,
  alternates: { canonical: '/web-hizmetleri/' },
};

export default function ServicesPage() {
  const work = getProject('kahve-dukkani-sitesi');
  return (
    <Page className="services">
      <section className="s-hero" data-act="" data-anchor="">
        <Screen chain="hizmet" className="s-screen" lamp={[0.5, 0.5]} reach={0.86} floor={0.8} rays={0.36}>
          <PhoneScene />
        </Screen>
        <Ink as="h1" className="s-title">
          {t.title.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </Ink>
        <div className="s-lead">
          <Ink as="p">{t.lead}</Ink>
          <Link className="btn btn-lit" href={t.cta.href}>
            {t.cta.label}
          </Link>
        </div>
      </section>

      <section className="act build build-long" data-act="" data-anchor="" aria-labelledby="nasil">
        <div className="act-pin">
          <Screen chain="hizmet" at={[0.9, 0]} className="build-screen" lamp={[0.6, 0.4]} reach={0.74} floor={0.7} rays={0.3}>
            <BuildScene />
            <SampleSite content={common.sample} step={`${t.scene.steps.length - 1}/${t.scene.steps.length}`} />
          </Screen>
          <div className="build-text">
            <h2 id="nasil" className="build-title">
              {t.scene.title}
            </h2>
            <ol className="build-steps">
              {t.scene.steps.map((step, i) => (
                <li key={step.title} data-focus-text={`${i}/${t.scene.steps.length}`}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
            <p className="note">{common.sample.note}</p>
          </div>
        </div>
      </section>

      <section className="scope" data-anchor="" aria-labelledby="kapsam">
        <div className="scope-head">
          <h2 id="kapsam">{t.scope.title}</h2>
          <p>{t.scope.lead}</p>
        </div>
        <ul className="scope-list">
          {t.scope.items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {work && (
        <section className="s-work" data-act="" data-anchor="" aria-labelledby="is">
          <Screen palette={work.palette} className="s-work-screen" lamp={[0.5, 0.46]} reach={0.88} rest={0.5}>
            <ProjectScene project={work} />
          </Screen>
          <Ink id="is" className="s-work-title">
            {t.work.title}
          </Ink>
          <div className="s-work-text">
            <p>{t.work.text}</p>
            <Link className="btn" href={`/projeler/${work.slug}/`}>
              {t.work.cta}
            </Link>
            <p className="note">{work.visualNote}</p>
          </div>
        </section>
      )}

      <section className="honest" data-anchor="" aria-labelledby="bastan">
        <h2 id="bastan">{t.honest.title}</h2>
        <ul className="lines">
          {t.honest.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="closing" data-act="" data-anchor="" aria-labelledby="basla">
        <div className="closing-line">
          <Screen chain="cumle" className="closing-screen" lamp={[0.4, 0.5]} reach={1.35} floor={0.6} rays={0.3}>
            <Fig name="imlec" className="c-imlec" z={0.02} sway={2.6} />
          </Screen>
          <Ink id="basla" className="closing-title">
            {t.closing.title}
          </Ink>
        </div>
        <p>{t.closing.text}</p>
        <Link className="btn btn-lit" href={t.closing.cta.href}>
          {t.closing.cta.label}
        </Link>
      </section>
    </Page>
  );
}
