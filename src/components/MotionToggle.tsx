'use client';

import { useSyncExternalStore } from 'react';
import { motionStore } from '@/stage/motion';
import { cx } from './cx';

const subscribe = (notify: () => void) => motionStore.subscribe(notify);

export function MotionToggle({ on, off, className }: { on: string; off: string; className?: string }) {
  const active = useSyncExternalStore(subscribe, motionStore.get, () => true);
  return (
    <button type="button" className={cx('motion-toggle', className)} onClick={() => motionStore.set(!active)}>
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
        {active ? <path d="M5 3h3.4v14H5zM11.6 3H15v14h-3.4z" fill="currentColor" /> : <path d="M5 2.6 17 10 5 17.4z" fill="currentColor" />}
      </svg>
      <span>{active ? off : on}</span>
    </button>
  );
}
