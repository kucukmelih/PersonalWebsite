'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Sayfa değişince klavye ve ekran okuyucu odağını yeni sayfanın başlığına taşır. */
export function RouteFocus() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const target = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('main');
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}
