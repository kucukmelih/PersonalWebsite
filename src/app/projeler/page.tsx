import type { Metadata } from 'next';
import Link from 'next/link';
import { getContent, getProjects } from '@content/index';
import { Page } from '@/components/Page';
import { Screen } from '@/components/Screen';
import { Ink } from '@/components/Title';
import { ProjectScene } from '@/scenes';

const { projectsPage, lab } = getContent();

export const metadata: Metadata = {
  title: projectsPage.title,
  description: projectsPage.metaDescription,
  alternates: { canonical: '/projeler/' },
};

export default function ProjectsPage() {
  return (
    <Page className="wall-page">
      <header className="page-head">
        <h1>{projectsPage.title}</h1>
        <p>{projectsPage.lead}</p>
      </header>
      <div className="wall">
        {getProjects().map((project) => (
          <article key={project.slug} className={`tile tile-${project.scene}`} data-act="">
            <Screen palette={project.palette} className="tile-screen" lamp={[0.46, 0.5]} reach={0.86} rest={0.5}>
              <ProjectScene project={project} />
            </Screen>
            <Ink className="tile-title" shared={project.slug}>
              <Link href={`/projeler/${project.slug}/`}>{project.shortName}</Link>
            </Ink>
            <p>{project.summary}</p>
            <p className="tile-kind">{project.kind}</p>
          </article>
        ))}
      </div>
      {lab.items.length > 0 && (
        <section className="lab" id="laboratuvar" aria-labelledby="lab-baslik">
          <div>
            <h2 id="lab-baslik">{lab.title}</h2>
            <p>{lab.lead}</p>
          </div>
          <ul className="lines">
            {lab.items.map((item) => (
              <li key={item.href}>
                <h3>
                  <a href={item.href}>{item.title}</a>
                </h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}
