'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { registry } from '@/stage/registry';

interface DistanceProps {
  label: string;
  near: string;
  far: string;
  /** İçinde tek bir perde bulunan sahne */
  children: ReactNode;
}

/** Şekli perdeye yaklaştırıp uzaklaştıran sürgü: gölge gözünün önünde netleşir. */
export function Distance({ label, near, far, children }: DistanceProps) {
  const box = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(55);

  useEffect(() => {
    const screen = box.current?.querySelector<HTMLElement>('[data-screen]');
    if (!screen) return;
    registry.setDistance(screen, value / 100);
    screen.style.setProperty('--uzak', String(value / 100));
  }, [value]);

  return (
    <div ref={box} className="distance">
      {children}
      <label className="distance-control">
        <span className="distance-label">{label}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          aria-valuetext={value < 8 ? near : value > 92 ? far : `%${value}`}
          onChange={(e) => setValue(Number(e.target.value))}
        />
        <span className="distance-ends" aria-hidden="true">
          <span>{near}</span>
          <span>{far}</span>
        </span>
      </label>
    </div>
  );
}
