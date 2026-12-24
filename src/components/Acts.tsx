'use client';

import type { FocusEvent, ReactNode } from 'react';

/**
 * Üst üste duran sahnelerin kabı. Klavyeyle henüz açılmamış bir sahnenin
 * bağlantısına gelinirse sayfayı o sahneye kaydırır.
 */
export function Acts({ label, children }: { label: string; children: ReactNode }) {
  const onFocus = (e: FocusEvent<HTMLElement>) => {
    const act = e.target.closest<HTMLElement>('[data-act]');
    if (!act?.hasAttribute('data-hidden')) return;
    const arrival = Number(act.querySelector<HTMLElement>('[data-at]')?.dataset.at?.split(' ')[1] ?? 0);
    scrollTo({ top: act.getBoundingClientRect().top + scrollY + innerHeight * (0.04 - Math.min(0, arrival)), behavior: 'instant' });
  };
  return (
    <section className="acts" aria-label={label} onFocus={onFocus}>
      {children}
    </section>
  );
}
