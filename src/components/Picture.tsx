import { IMAGES } from '@/generated/images';
import { cx } from './cx';

interface PictureProps {
  image: string;
  alt: string;
  sizes: string;
  className?: string;
  eager?: boolean;
}

/** AVIF ve WebP sürümleriyle sıradan görsel. */
export function Picture({ image, alt, sizes, className, eager }: PictureProps) {
  const asset = IMAGES[image];
  const last = asset?.webp.at(-1);
  if (!asset || !last) return null;
  const set = (list: [number, string][]) => list.map(([w, src]) => `${src} ${w}w`).join(', ');
  return (
    <picture className={cx('picture', className)}>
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
  );
}
