import type { Metadata } from 'next';
import Link from 'next/link';
import { getContent, getCv } from '@content/index';
import { SITE } from '@content/site';
import { Distance } from '@/components/Distance';
import { Page } from '@/components/Page';
import { Screen } from '@/components/Screen';
import { Timeline } from '@/components/Timeline';
import { Ink } from '@/components/Title';
import { Fig } from '@/scenes/parts';

const { aboutPage: t, common } = getContent();

export const metadata: Metadata = {
  title: 'Hakkımda',
  description: t.metaDescription,
  alternates: { canonical: '/hakkimda/' },
};

export default function AboutPage() {
  const cv = getCv();
  return (
    <Page className="about">
      <section className="a-hero" data-act="">
        <Screen chain="ben" className="a-screen" lamp={[0.5, 0.5]} reach={0.8} floor={0.7} rays={0.4} />
        <Ink as="h1" className="a-title">
          {t.title}
        </Ink>
        <p className="a-lead">{t.lead}</p>
      </section>

      <section className="a-time" aria-labelledby="zaman">
        <div className="a-head">
          <h2 id="zaman">{t.timeline.title}</h2>
          <p>{t.timeline.lead}</p>
        </div>
        <Timeline data={t.timeline} />
      </section>

      <section className="a-way" aria-labelledby="yontem">
        <h2 id="yontem">{t.approach.title}</h2>
        <ul>
          {t.approach.items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="a-skills" aria-labelledby="yetkinlik">
        <h2 id="yetkinlik">{t.skills.title}</h2>
        <dl>
          {t.skills.groups.map((group) => (
            <div key={group.title}>
              <dt>{group.title}</dt>
              <dd>
                <p>{group.text}</p>
                <ul className="words">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="a-cert" aria-labelledby="sertifika">
        <h2 id="sertifika">{t.certificates.title}</h2>
        <ul className="lines">
          {t.certificates.items.map((item) => (
            <li key={item.name}>
              {item.name}
              <span>{item.by}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="a-idea" data-act="" aria-labelledby="fikir">
        <Distance label={t.idea.slider} near={t.idea.near} far={t.idea.far}>
          <Screen className="a-idea-screen" lamp={[0.46, 0.44]} reach={0.8}>
            <Fig name="balon" className="i-balon" z={0.03} rot={-6} tint="#ff5fa8" />
            <Fig name="pencere" className="i-pencere" z={0} rot={-2} />
            <Fig name="telefon" className="i-telefon" z={0.01} rot={5} />
          </Screen>
        </Distance>
        <div className="a-idea-text">
          <h2 id="fikir">{t.idea.title}</h2>
          {t.idea.body.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </section>

      <section className="a-links" aria-labelledby="baglanti">
        <h2 id="baglanti">{t.links.title}</h2>
        <ul>
          <li>
            <a href={SITE.linkedin} rel="me noopener">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={SITE.github} rel="me noopener">
              GitHub
            </a>
          </li>
          <li>
            <Link href="/iletisim/">{common.contactCta}</Link>
          </li>
          {cv && (
            <li>
              <a href={cv} download>
                {common.cv}
              </a>
            </li>
          )}
        </ul>
      </section>
    </Page>
  );
}
