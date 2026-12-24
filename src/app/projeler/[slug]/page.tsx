import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { getContent, getProject, getProjects } from '@content/index';
import type { Shot } from '@content/types';
import { Gallery } from '@/components/Gallery';
import { Page } from '@/components/Page';
import { Picture } from '@/components/Picture';
import { Screen } from '@/components/Screen';
import { Ink } from '@/components/Title';
import { cx } from '@/components/cx';
import { IMAGES } from '@/generated/images';
import { ProjectScene, STEP_LAMP, StepScene } from '@/scenes';
import { OG } from '../../paylasim';

interface Params {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const image = { url: `/og/${project.slug}.jpg`, width: 1200, height: 630, alt: `${project.shortName}, Melih Küçük` };
  return {
    title: project.name,
    description: project.summary,
    alternates: { canonical: `/projeler/${project.slug}/` },
    openGraph: { ...OG, title: project.name, description: project.summary, images: [image] },
  };
}

function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

/** Uzun adlar daha küçük puntoyla dizilir ki ışığın dışına taşmasın */
const isLong = (name: string) => (name.length > 14 ? '' : undefined);

const isWide = ({ image }: Shot) => IMAGES[image]!.width > IMAGES[image]!.height;

const Paragraphs = ({ list }: { list: string[] }) => list.map((text) => <p key={text}>{text}</p>);

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { projectPage: t, common } = getContent();
  const all = getProjects();
  const next = all[(all.findIndex((p) => p.slug === slug) + 1) % all.length]!;

  const shots = (project.shots ?? []).filter(({ image }) => IMAGES[image]);

  const facts: [string, string | undefined][] = [
    [t.kind, project.kind],
    [t.role, project.role],
    [t.status, project.status],
    [t.period, project.period],
    [t.score, project.score],
  ];

  return (
    <Page className={`project project-${project.scene}`}>
      <article>
        <header className="p-hero" data-act="" data-long={isLong(project.shortName)}>
          <Screen chain="proje" palette={project.palette} className="p-screen" lamp={[0.42, 0.5]} reach={0.82} floor={0.8} rays={0.3}>
            <ProjectScene project={project} />
          </Screen>
          <Ink as="h1" className="p-title" shared={project.slug}>
            {project.shortName}
          </Ink>
          <div className="p-lead">
            <p>{project.intro ?? project.summary}</p>
            <p className="note">{project.visualNote}</p>
          </div>
        </header>

        <dl className="facts p-facts">
          {facts.map(([label, value]) =>
            value ? (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ) : null,
          )}
        </dl>

        <div className="p-body">
          {project.need && (
            <Section title={t.need}>
              <Paragraphs list={project.need} />
            </Section>
          )}
          {project.approach && (
            <Section title={t.approach}>
              <Paragraphs list={project.approach} />
            </Section>
          )}
        </div>

        {shots.length > 0 && (
          <Gallery className={cx('gallery', shots.some(isWide) && 'gallery-wide')} label={t.gallery}>
            {shots.map((shot) => (
              <li key={shot.image} data-wide={isWide(shot) || undefined}>
                <figure>
                  <Picture
                    image={shot.image}
                    alt={shot.alt}
                    sizes={isWide(shot) ? '(max-width: 60rem) min(86vw, 40rem), 60vw' : '(max-width: 60rem) min(70vw, 20rem), 26vw'}
                  />
                  {shot.caption && <figcaption>{shot.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </Gallery>
        )}

        {project.steps && (
          <div role="group" aria-label={t.steps}>
            <ol className="p-steps">
              {project.steps.map((step) => (
                <li key={step.scene} data-act="">
                  <figure>
                    <Screen palette={project.palette} className="p-step-screen" lamp={STEP_LAMP[step.scene]} reach={1.1} rest={0.8}>
                      <StepScene name={step.scene} />
                    </Screen>
                    <figcaption>{step.caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ol>
          </div>
        )}

        {project.sample && (
          <section className="sample" aria-labelledby="ornek">
            <h2 id="ornek">{t.sample}</h2>
            <blockquote>
              {project.sample.lines.map((line) => (
                <p key={line.text} data-who={line.who}>
                  {line.text}
                </p>
              ))}
            </blockquote>
            <p className="note">{project.sample.note}</p>
          </section>
        )}

        <div className="p-body">
          {project.contribution && (
            <Section title={t.contribution}>
              <ul className="lines">
                {project.contribution.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </Section>
          )}
          {project.process && (
            <Section title={t.process}>
              {project.process.map((step) => (
                <div key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              ))}
            </Section>
          )}
          {project.results && (
            <Section title={t.results}>
              <Paragraphs list={project.results} />
            </Section>
          )}
          {project.tech && (
            <Section title={t.tech}>
              <ul className="words">
                {project.tech.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>
          )}
          {project.links && (
            <Section title={t.links}>
              <ul className="lines">
                {project.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} rel="noopener">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </article>

      <nav className="next" aria-label={t.next} data-act="" data-long={isLong(next.shortName)}>
        <Screen chain="siradaki" palette={next.palette} className="next-screen" lamp={[0.36, 0.5]} reach={0.95} floor={0.6} rays={0.3}>
          <div className="scene-box">
            <ProjectScene project={next} />
          </div>
        </Screen>
        <Ink as="p" className="next-label">
          {t.next}
        </Ink>
        <Ink as="p" className="next-title" shared={next.slug}>
          <Link href={`/projeler/${next.slug}/`}>{next.shortName}</Link>
        </Ink>
        <Link href="/projeler/" className="next-all">
          {common.backToProjects}
        </Link>
      </nav>
    </Page>
  );
}
