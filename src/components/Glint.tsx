'use client';

import { useEffect } from 'react';

/** Düğmelerin arkasındaki lamba imleci izler. Fare yoksa hiçbir şey yapmaz. */
export function Glint() {
  useEffect(() => {
    let lit: HTMLElement | null = null;
    const rest = () => {
      lit?.style.removeProperty('--bx');
      lit?.style.removeProperty('--by');
      lit = null;
    };
    const onMove = (e: PointerEvent) => {
      const target = e.pointerType === 'mouse' && e.target instanceof Element ? e.target.closest<HTMLElement>('.btn, .cell') : null;
      if (target !== lit) rest();
      if (!target) return;
      lit = target;
      const r = target.getBoundingClientRect();
      target.style.setProperty('--bx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      target.style.setProperty('--by', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => {
      removeEventListener('pointermove', onMove);
      rest();
    };
  }, []);
  return null;
}
