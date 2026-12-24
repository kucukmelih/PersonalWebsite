import { ViewTransition, type ReactNode } from 'react';
import { cx } from './cx';

interface InkProps {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  id?: string;
  /** İki sayfada aynı adı taşıyan başlık, geçişte birinden ötekine süzülür */
  shared?: string;
  children: ReactNode;
}

/** Işığın sınırında duran yazı: perdenin üstünde siyah, dışında açık renk. */
export function Ink({ as: Tag = 'h2', className, id, shared, children }: InkProps) {
  const title = (
    <Tag id={id} className={cx('ink', className)}>
      {children}
    </Tag>
  );
  if (!shared) return title;
  return (
    <ViewTransition name={`baslik-${shared}`} share="baslik" default="none">
      {title}
    </ViewTransition>
  );
}
