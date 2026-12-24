'use client';

import { useEffect, useRef } from 'react';
import { keepPlace, motionStore, watchPin } from '@/stage/motion';
import type { Stage } from '@/stage/stage';

/** Sayfalar arasında hiç sökülmeyen tuval: ışık sayfa değişirken de yanar. */
export function StageCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const root = document.documentElement;
    if (!canvas || root.dataset.gl === 'off') return;

    const abort = new AbortController();
    let stage: Stage | null = null;
    const fail = () => {
      if (abort.signal.aborted) return;
      stage?.destroy();
      abort.abort();
      stage = null;
      keepPlace(() => {
        root.dataset.gl = 'off';
      });
    };

    import('@/stage/stage')
      .then((module) => module.Stage.create(canvas, motionStore.get, fail, abort))
      .then((ready) => {
        stage = ready;
        root.dataset.gl = 'on';
      })
      .catch(fail);

    watchPin(abort.signal);
    const unsubscribe = motionStore.subscribe((on) => stage?.setMotion(on));
    return () => {
      unsubscribe();
      stage?.destroy();
      abort.abort();
      if (root.dataset.gl === 'on') root.dataset.gl = 'wait';
    };
  }, []);

  return <canvas ref={ref} className="stage-canvas" aria-hidden="true" />;
}
