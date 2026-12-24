import type { Metadata } from 'next';
import { getContent } from '@content/index';
import { SITE } from '@content/site';
import { Composer } from '@/components/Composer';
import { Page } from '@/components/Page';

const { contactPage: t } = getContent();

export const metadata: Metadata = {
  title: 'İletişim',
  description: t.metaDescription,
  alternates: { canonical: '/iletisim/' },
};

export default function ContactPage() {
  return (
    <Page className="contact">
      <Composer page={t} email={SITE.email} heading="h1" />
      <section className="direct" aria-labelledby="dogrudan">
        <h2 id="dogrudan">{t.direct.title}</h2>
        <dl>
          <div>
            <dt>{t.direct.email}</dt>
            <dd>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </dd>
          </div>
          <div>
            <dt>{t.direct.linkedin}</dt>
            <dd>
              <a href={SITE.linkedin} rel="me noopener">
                kucukmelih
              </a>
            </dd>
          </div>
          <div>
            <dt>{t.direct.github}</dt>
            <dd>
              <a href={SITE.github} rel="me noopener">
                kucukmelih
              </a>
            </dd>
          </div>
        </dl>
      </section>
    </Page>
  );
}
