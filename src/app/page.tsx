import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { getContent, getProjects } from '@content/index';
import { SITE } from '@content/site';
import { Acts } from '@/components/Acts';
import { Composer } from '@/components/Composer';
import { MotionToggle } from '@/components/MotionToggle';
import { Page } from '@/components/Page';
import { Screen } from '@/components/Screen';
import { Ink } from '@/components/Title';
import { BuildScene, HeroScene, ProjectScene, SampleSite } from '@/scenes';

export const metadata: Metadata = { alternates: { canonical: '/' } };

/** Işığın her sahnedeki yeri. `at`: önceki sahneden ne zaman geçtiği (bkz. Screen). */
const ACT_LIGHT: Record<string, { lamp: [number, number]; reach: number; at: [number, number]; floor: number }> = {
  anchovision: { lamp: [0.4, 0.58], reach: 0.98, at: [0.9, 0], floor: 0.3 },
  kahve: { lamp: [0.52, 0.46], reach: 0.94, at: [0, -0.7], floor: 0.5 },
  otreka: { lamp: [0.42, 0.46], reach: 0.94, at: [0, -0.7], floor: 0.7 },
};

/** Arama motorlarına yalnız kim olduğu ve profilleri söylenir; puan, yorum, işletme bilgisi yoktur. */
const SCHEMA = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE.url}/#site`, url: `${SITE.url}/`, name: SITE.name, inLanguage: SITE.lang, publisher: { '@id': `${SITE.url}/#kisi` } },
    { '@type': 'Person', '@id': `${SITE.url}/#kisi`, name: SITE.name, url: `${SITE.url}/`, sameAs: [SITE.linkedin, SITE.github] },
  ],
}).replaceAll('<', '\\u003c');

export default function HomePage() {
  const content = getContent();
  const { home, contactPage } = content;
  const projects = getProjects();
  const featured = projects.slice(0, 3);
  const school = projects.slice(3);
  const [one, two, three] = home.hero.title;

  return (
    <Page className="home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SCHEMA }} />
      <section className="hero" data-act="" data-anchor="">
        <Screen chain="ana" className="hero-screen" lamp={[0.42, 0.52]} reach={0.94} floor={0.95} rays={0.34}>
          <HeroScene />
        </Screen>
        <Ink as="h1" className="hero-title">
          <span>{one} </span>
          <span>{two} </span>
          <span>{three}</span>
        </Ink>
        <div className="hero-text">
          <Ink as="p" className="hero-lead">
            {home.hero.lead}
          </Ink>
          <div className="btns">
            <Link className="btn btn-lit" href={home.hero.primary.href}>
              {home.hero.primary.label}
            </Link>
            <Link className="btn" href={home.hero.secondary.href}>
              {home.hero.secondary.label}
            </Link>
          </div>
        </div>
        <MotionToggle on={content.common.motionOn} off={content.common.motionOff} className="hero-motion" />
      </section>

      <Acts label={home.acts.label}>
        {featured.map((project) => {
          const light = ACT_LIGHT[project.scene]!;
          const captions = project.scene === 'anchovision' ? home.acts.captions.anchovision : [];
          return (
            <article
              key={project.slug}
              className={`act act-${project.scene}`}
              style={{ '--lap': `${Math.max(0, -light.at[1] * 100)}svh` } as CSSProperties}
              data-act=""
              data-anchor=""
            >
              <div className="act-pin">
                <Screen chain="ana" palette={project.palette} className="act-screen" {...light}>
                  <ProjectScene project={project} focus={captions.length > 0} />
                </Screen>
                <Ink className="act-title" shared={project.slug}>
                  {project.shortName}
                </Ink>
                <div className="act-lead">
                  <p className="act-summary">{project.summary}</p>
                  {captions.length > 0 && (
                    <ol className="captions">
                      {captions.map((text, i) => (
                        <li key={text} data-focus-text={`${i}/${captions.length}`} style={{ '--i': i } as CSSProperties}>
                          {text}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
                <div className="act-side">
                  <dl className="facts">
                    <div>
                      <dt>{content.projectPage.role}</dt>
                      <dd>{project.role}</dd>
                    </div>
                    <div>
                      <dt>{content.projectPage.status}</dt>
                      <dd>{project.status}</dd>
                    </div>
                  </dl>
                  <Link className="btn btn-lit" href={`/projeler/${project.slug}/`}>
                    {home.acts.open}
                    <span className="sr">: {project.name}</span>
                  </Link>
                  <p className="note">{project.visualNote}</p>
                </div>
              </div>
            </article>
          );
        })}
      </Acts>

      <section className="school" data-anchor="" aria-labelledby="okul">
        <div className="school-head">
          <h2 id="okul">{home.school.title}</h2>
          <p>{home.school.lead}</p>
        </div>
        <div className="school-wall">
          {school.map((project) => (
            <article key={project.slug} className="tile" data-act="">
              <Screen palette={project.palette} className="tile-screen" lamp={[0.46, 0.6]} reach={0.95} rest={0.5}>
                <ProjectScene project={project} />
              </Screen>
              <Ink as="h3" className="tile-title" shared={project.slug}>
                <Link href={`/projeler/${project.slug}/`}>{project.shortName}</Link>
              </Ink>
              <p>{project.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="act build" data-act="" data-anchor="" aria-labelledby="hizmet">
        <div className="act-pin">
          <Screen chain="kurulum" className="build-screen" lamp={[0.6, 0.4]} reach={0.72} floor={0.6} rays={0.3}>
            <BuildScene />
            <SampleSite content={content.common.sample} step={`${home.services.steps.length - 1}/${home.services.steps.length}`} />
          </Screen>
          <div className="build-text">
            <Ink id="hizmet" className="build-title">
              {home.services.title}
            </Ink>
            <Ink as="p">{home.services.lead}</Ink>
            <ol className="build-steps">
              {home.services.steps.map((step, i) => (
                <li key={step.title} data-focus-text={`${i}/${home.services.steps.length}`}>
                  <Ink as="h3">{step.title}</Ink>
                  <Ink as="p">{step.text}</Ink>
                </li>
              ))}
            </ol>
            <Link className="btn btn-lit" href={home.services.cta.href}>
              {home.services.cta.label}
            </Link>
            <Ink as="p" className="note">
              {content.common.sample.note}
            </Ink>
          </div>
        </div>
      </section>

      <section className="hello" data-act="" data-anchor="" aria-labelledby="ben">
        <Screen chain="kurulum" at={[0.85, 0.12]} className="hello-screen" lamp={[0.5, 0.5]} reach={0.95} floor={0.5} rays={0.4} />
        <Ink id="ben" className="hello-title">
          {home.about.title}
        </Ink>
        <div className="hello-text">
          {home.about.body.map((text) => (
            <Ink as="p" key={text}>
              {text}
            </Ink>
          ))}
          <Link className="btn" href={home.about.cta.href}>
            {home.about.cta.label}
          </Link>
        </div>
      </section>

      <section className="finale" data-anchor="" aria-labelledby="son">
        <Composer page={contactPage} email={SITE.email} heading="h2" headingId="son" chain="kurulum" />
      </section>
    </Page>
  );
}
