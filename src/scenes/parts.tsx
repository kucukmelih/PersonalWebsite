import type { CSSProperties } from 'react';
import { cx } from '@/components/cx';
import { FIGURES, type FigureName } from '@/generated/figures';
import { IMAGES } from '@/generated/images';

interface Motion {
  /** Perdeye uzaklık: 0 perdede (net), 1 lambada */
  z?: number;
  rot?: number;
  sway?: number;
  /** "i/n": n parçalık odak sırasındaki yeri */
  focus?: string;
  /** Başlangıç yeri: "x y g y açı z" (perdeye oranla) */
  from?: string;
  /** Başlangıçtan son yerine geçtiği ilerleme aralığı: "a b" */
  range?: string;
  enter?: string;
  leave?: string;
}

const motionData = (m: Motion) => ({
  'data-z': m.z,
  'data-rot': m.rot,
  'data-sway': m.sway,
  'data-focus': m.focus,
  'data-from': m.from,
  'data-range': m.range,
  'data-enter': m.enter,
  'data-leave': m.leave,
});

interface FigProps extends Motion {
  name: FigureName;
  className?: string;
  tint?: string;
}

/** Tasvir: atlasta duran delikli silüet. Süs olduğu için ekran okuyucudan gizlidir. */
export function Fig({ name, className, tint, ...motion }: FigProps) {
  const style = {
    '--a': FIGURES[name].aspect,
    '--r': `${motion.rot ?? 0}deg`,
    '--src': `url(/media/figures/${name}.webp)`,
  } as CSSProperties;
  return <span aria-hidden="true" className={cx('fig', className)} style={style} data-fig={name} data-tint={tint} {...motionData(motion)} />;
}

interface ShapeProps extends Motion {
  className?: string;
  /** 0: gölge, 1: renkli saydam */
  skin?: number;
  tint?: string;
}

/** Düz dikdörtgen gölge: yerleşim parçaları için. */
export function Shape({ className, skin, tint, ...motion }: ShapeProps) {
  return <span aria-hidden="true" className={cx('shape', className)} data-shape="" data-skin={skin} data-tint={tint} {...motionData(motion)} />;
}

interface ShotProps extends Motion {
  image: string;
  alt: string;
  className?: string;
  frame?: 'phone' | 'window';
  /** Çerçevenin en/boy oranı */
  aspect?: number;
  sizes: string;
  eager?: boolean;
}

/** Gerçek ekran görüntüsü. Net hâli her zaman gerçek bir <img> öğesidir. */
export function Shot({ image, alt, className, frame = 'phone', aspect, sizes, eager, ...motion }: ShotProps) {
  const asset = IMAGES[image];
  if (!asset) return null;
  const set = (list: [number, string][]) => list.map(([w, src]) => `${src} ${w}w`).join(', ');
  const last = asset.webp.at(-1);
  if (!last) return null;
  const style = { '--a': aspect ?? (frame === 'phone' ? 0.478 : 1.58), '--r': `${motion.rot ?? 0}deg` } as CSSProperties;
  return (
    <span className={cx('shot', className)} style={style} data-shot="" data-frame={frame} data-bezel="auto" {...motionData(motion)}>
      <span className="shot-face">
        <picture>
          <source type="image/avif" srcSet={set(asset.avif)} sizes={sizes} />
          <img
            src={last[1]}
            srcSet={set(asset.webp)}
            sizes={sizes}
            width={asset.width}
            height={asset.height}
            alt={alt}
            loading={eager ? undefined : 'lazy'}
            decoding="async"
          />
        </picture>
      </span>
    </span>
  );
}
