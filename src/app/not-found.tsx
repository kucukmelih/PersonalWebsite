import type { Metadata } from 'next';
import Link from 'next/link';
import { getContent } from '@content/index';
import { Page } from '@/components/Page';
import { Screen } from '@/components/Screen';
import { Ink } from '@/components/Title';

const { notFound: t } = getContent();

export const metadata: Metadata = { title: t.title, robots: { index: false }, openGraph: null };

export default function NotFound() {
  return (
    <Page className="lost">
      <section className="a-hero" data-act="">
        <Screen chain="bos" className="a-screen" lamp={[0.5, 0.4]} reach={0.8} power={0.9} floor={0.8} rays={0.4} />
        <Ink as="h1" className="a-title">
          {t.title}
        </Ink>
        <div className="a-lead">
          <p>{t.lead}</p>
          <div className="btns">
            <Link className="btn btn-lit" href="/">
              {t.home}
            </Link>
            <Link className="btn" href="/projeler/">
              {t.projects}
            </Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
