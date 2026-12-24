import Link from 'next/link';
import type { Content } from '@content/types';
import { SITE } from '@content/site';
import { MotionToggle } from './MotionToggle';

export function Footer({ content }: { content: Content }) {
  const { common, footer } = content;
  return (
    <footer className="footer">
      <div className="footer-in">
        <nav aria-label={footer.navLabel}>
          <ul>
            {[...common.nav, { label: common.contactCta, href: '/iletisim/' }].map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={footer.socialLabel}>
          <ul>
            <li>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </li>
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
          </ul>
        </nav>
        <div className="footer-end">
          <MotionToggle on={common.motionOn} off={common.motionOff} />
          <p>{footer.privacy}</p>
        </div>
        <p className="site-credit" data-site-credit="">
          <span>{`© ${new Date().getFullYear()} ${SITE.name}. ${footer.rights}`}</span>
          <a href={footer.credit.href} rel="nofollow noopener" lang="en">
            {footer.credit.label}
          </a>
        </p>
      </div>
    </footer>
  );
}
