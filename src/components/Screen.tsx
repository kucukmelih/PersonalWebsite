'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { PALETTES, type PaletteName } from '@/stage/palettes';
import { registry } from '@/stage/registry';
import { cx } from './cx';

interface ScreenProps {
  palette?: PaletteName;
  /** Lambanın dinlenme noktası, perdeye göre 0–1 */
  lamp?: [number, number];
  /** Işığın yayılımı */
  reach?: number;
  power?: number;
  /** Işıktan ışığa geçen zincirin parçası mı? Aynı adı taşıyan perdeler bağlanır. */
  chain?: string;
  /**
   * Zincirde ışığın bu sahneye geçtiği aralık: bölümün üst kenarı ekranın
   * neresindeyken [başlar, biter]. Birim ekran yüksekliğidir; eksi değerler
   * bölüm sabitlendikten sonrasını anlatır.
   */
  at?: [number, number];
  floor?: number;
  rays?: number;
  /** Akıştaki perdenin üzerine gelinmediğindeki parlaklığı */
  rest?: number;
  className?: string;
  children?: ReactNode;
}

export function Screen({
  palette = 'mor',
  lamp = [0.5, 0.5],
  reach,
  power,
  chain,
  at,
  floor,
  rays,
  rest,
  className,
  children,
}: ScreenProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) return registry.add(ref.current);
  }, []);

  const p = PALETTES[palette];
  const style = {
    '--core': p.core,
    '--mid': p.mid,
    '--deep': p.deep,
    '--lx': `${lamp[0] * 100}%`,
    '--ly': `${lamp[1] * 100}%`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={cx('screen', className)}
      style={style}
      data-screen=""
      data-palette={palette}
      data-lamp={lamp.join(' ')}
      data-reach={reach}
      data-power={power}
      data-chain={chain}
      data-at={at?.join(' ')}
      data-floor={floor}
      data-rays={rays}
      data-rest={rest}
    >
      {children}
    </div>
  );
}
