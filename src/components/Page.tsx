import { ViewTransition, type ReactNode } from 'react';

/**
 * Her sayfanın dış kabı. Sayfa değişirken eski içerik bulanıklaşıp çekilir,
 * yenisi netleşerek gelir; perde ve üst menü bu geçişin dışında kalır.
 */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ViewTransition default="none" enter="page" exit="page">
      <div className={className}>{children}</div>
    </ViewTransition>
  );
}
