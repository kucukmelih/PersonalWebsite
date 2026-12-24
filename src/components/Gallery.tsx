'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

interface GalleryProps {
  className: string;
  label: string;
  children: ReactNode;
}

/**
 * Görsel listesi. Dar ekranda yana kayar; yalnız gerçekten kaydığında klavyeyle
 * odaklanılabilir, geniş ekranda boş bir durak oluşturmaz.
 */
export function Gallery({ className, label, children }: GalleryProps) {
  const list = useRef<HTMLUListElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const observer = new ResizeObserver(() => setScrolls(ul.scrollWidth > ul.clientWidth + 1));
    observer.observe(ul);
    return () => observer.disconnect();
  }, []);

  return (
    <div role="group" aria-label={label}>
      <ul ref={list} className={className} tabIndex={scrolls ? 0 : undefined}>
        {children}
      </ul>
    </div>
  );
}
