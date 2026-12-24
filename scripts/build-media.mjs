/**
 * Görsel hattı: assets/ klasöründeki ham dosyalardan sitenin kullandığı
 * optimize görselleri üretir.
 *
 *   assets/figures/*.svg    → tasvir atlası (WebGL) + tek tek yedek görseller
 *   assets/projects/**      → AVIF ve WebP, birkaç genişlikte
 *
 * Çıktılar public/media/ ve src/generated/ altındadır ve depoya girmez.
 * public/favicon.svg      → favicon.ico ve apple-touch-icon.png
 *
 * İzni olmayan görseller (content/permissions.json) hiç üretilmez; böylece
 * yayın paketine yanlışlıkla karışamazlar.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
const out = path.join(root, 'public', 'media');
const generated = path.join(root, 'src', 'generated');

/** Tasvir atlası: her katman CELL×CELL, içinde PAD kadar boşluk (yarı gölge payı). */
const CELL = 512;
const PAD = 72;
/** Hücreler en çok 8 satıra dizilir: 4096 piksel, telefonların ekran kartının da kaldırdığı boydur */
const ROWS = 8;

/**
 * Tasvir çizimindeki dört renk, ışığa ne olduğunu söyler:
 *   siyah    ışığı keser
 *   macenta  birinci renkli deri (paletteki `tint`)
 *   camgöbeği ikinci renkli deri (paletteki `accent`)
 *   beyaz    delik, ışık olduğu gibi geçer
 */
function channels(data, i) {
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  const alpha = data[i + 3] / 255;
  return [alpha * (1 - Math.max(r, g, b) / 255), (alpha * Math.max(0, r - g)) / 255, (alpha * Math.max(0, g - r)) / 255];
}

const hash = (buffer) => createHash('sha256').update(buffer).digest('hex').slice(0, 8);

async function buildFigures() {
  const dir = path.join(assets, 'figures');
  const names = (await readdir(dir)).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort();
  const columns = Math.ceil(names.length / ROWS);
  const width = CELL * columns;
  const height = CELL * Math.ceil(names.length / columns);
  const atlas = Buffer.alloc(width * height * 3);
  const figures = {};

  await mkdir(path.join(out, 'figures'), { recursive: true });

  await Promise.all(
    names.map(async (name, layer) => {
      const svg = await readFile(path.join(dir, `${name}.svg`));
      const viewBox = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg.toString());
      if (!viewBox) throw new Error(`${name}.svg: viewBox="0 0 G Y" bekleniyor`);
      const aspect = Number(viewBox[1]) / Number(viewBox[2]);
      const inner = CELL - PAD * 2;
      const w = Math.round(aspect >= 1 ? inner : inner * aspect);
      const h = Math.round(aspect >= 1 ? inner / aspect : inner);

      const { data } = await sharp(svg, { density: 300 })
        .resize(w, h, { fit: 'fill' })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const ox = (layer % columns) * CELL + Math.floor((CELL - w) / 2);
      const oy = Math.floor(layer / columns) * CELL + Math.floor((CELL - h) / 2);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const s = (y * w + x) * 4;
          const [solid, first, second] = channels(data, s);
          const d = ((oy + y) * width + ox + x) * 3;
          // 16 seviye kenar yumuşatmaya yeter, dosyayı yarıya indirir
          atlas[d] = Math.round(solid * 15) * 17;
          atlas[d + 1] = Math.round(first * 15) * 17;
          atlas[d + 2] = Math.round(second * 15) * 17;
        }
      }

      figures[name] = { layer, aspect: Number(aspect.toFixed(4)), scale: [w / CELL, h / CELL] };

      // WebGL yoksa kullanılan yedek: aynı tasvirin saydam zeminli hâli
      const fw = Math.round(aspect >= 1 ? 640 : 640 * aspect);
      const fh = Math.round(aspect >= 1 ? 640 / aspect : 640);
      const big = await sharp(svg, { density: 300 }).resize(fw, fh, { fit: 'fill' }).ensureAlpha().raw().toBuffer();
      for (let i = 0; i < big.length; i += 4) {
        const [solid, first, second] = channels(big, i);
        big[i] = Math.round(36 * first);
        big[i + 1] = Math.round(48 * second);
        big[i + 2] = Math.round(84 * first + 90 * second);
        big[i + 3] = Math.round(255 * Math.min(1, solid * 0.97 + first * 0.55 + second * 0.26));
      }
      await sharp(big, { raw: { width: fw, height: fh, channels: 4 } })
        .webp({ quality: 80, alphaQuality: 80 })
        .toFile(path.join(out, 'figures', `${name}.webp`));
    }),
  );

  // Kurulan sitenin fotoğrafı: aynı fincanın renkli, düz hâli
  const cup = (await readFile(path.join(dir, 'fincan.svg'), 'utf8')).replaceAll('#f0f', '#e4432d').replaceAll('#0ff', '#ffffff');
  await writeFile(path.join(out, 'figures', 'fincan-renkli.svg'), cup);

  const image = await sharp(atlas, { raw: { width, height, channels: 3 } })
    .webp({ lossless: true, effort: 6 })
    .toBuffer();
  const file = `figures-${hash(image)}.webp`;
  await writeFile(path.join(out, file), image);

  const sorted = Object.fromEntries(names.map((n) => [n, figures[n]]));
  await writeFile(
    path.join(generated, 'figures.ts'),
    `// Bu dosya scripts/build-media.mjs tarafından üretilir, elle düzenlemeyin.\n` +
      `export const FIGURE_ATLAS = ${JSON.stringify({ src: `/media/${file}`, cell: CELL, columns, layers: names.length })} as const;\n\n` +
      `export const FIGURES = ${JSON.stringify(sorted, null, 2)} as const;\n\n` +
      `export type FigureName = keyof typeof FIGURES;\n`,
  );
  return { count: names.length, bytes: image.length };
}

async function buildImages() {
  const permissions = JSON.parse(await readFile(path.join(root, 'content', 'permissions.json'), 'utf8'));
  const list = JSON.parse(await readFile(path.join(assets, 'projects', 'images.json'), 'utf8'));
  const manifest = {};
  const skipped = [];
  const wanted = new Set();

  await Promise.all(
    Object.entries(list).map(async ([key, item]) => {
      if (item.permission && !permissions[item.permission]?.granted) {
        skipped.push(key);
        return;
      }
      const source = path.join(assets, 'projects', item.file);
      if (!existsSync(source)) {
        console.warn(`Uyarı: ${item.file} bulunamadı, ${key} atlandı.`);
        return;
      }
      const raw = await readFile(source);
      const meta = await sharp(raw).metadata();
      const id = `${key.replaceAll('/', '-')}-${hash(raw)}`;
      const widths = item.widths.filter((w) => w <= meta.width);
      const sources = { avif: [], webp: [] };
      await mkdir(path.join(out, 'images'), { recursive: true });
      await Promise.all(
        widths.flatMap((width) =>
          ['avif', 'webp'].map(async (format) => {
            const name = `${id}-${width}.${format}`;
            const target = path.join(out, 'images', name);
            wanted.add(name);
            sources[format].push([width, `/media/images/${name}`]);
            if (existsSync(target) && (await stat(target)).size > 0) return;
            const pipe = sharp(raw).resize({ width });
            await (format === 'avif' ? pipe.avif({ quality: 58, effort: 5 }) : pipe.webp({ quality: 82 })).toFile(target);
          }),
        ),
      );
      for (const f of ['avif', 'webp']) sources[f].sort((a, b) => a[0] - b[0]);
      manifest[key] = { width: meta.width, height: meta.height, ...sources };
    }),
  );

  // Artık kullanılmayan ya da izni kaldırılan dosyaları temizle
  const dir = path.join(out, 'images');
  if (existsSync(dir)) {
    for (const f of await readdir(dir)) if (!wanted.has(f)) await rm(path.join(dir, f));
  }

  const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
  await writeFile(
    path.join(generated, 'images.ts'),
    `// Bu dosya scripts/build-media.mjs tarafından üretilir, elle düzenlemeyin.\n` +
      `export interface ImageAsset {\n  width: number;\n  height: number;\n  avif: [number, string][];\n  webp: [number, string][];\n}\n\n` +
      `export const IMAGES: Record<string, ImageAsset | undefined> = ${JSON.stringify(sorted, null, 2)};\n`,
  );
  return { count: Object.keys(manifest).length, skipped };
}

/** CV dosyası yalnız izin verilmişse kopyalanır; izin kalkınca çıktıdan da silinir. */
async function buildCv() {
  const permissions = JSON.parse(await readFile(path.join(root, 'content', 'permissions.json'), 'utf8'));
  const source = path.join(assets, 'cv', 'cv.pdf');
  const dir = path.join(out, 'cv');
  await rm(dir, { recursive: true, force: true });
  if (!permissions['cv-download']?.granted) return false;
  if (!existsSync(source)) {
    console.warn('Uyarı: CV izni açık ama assets/cv/cv.pdf bulunamadı; düğme gösterilmeyecek.');
    return false;
  }
  await mkdir(dir, { recursive: true });
  await copyFile(source, path.join(dir, 'Melih-Kucuk-CV.pdf'));
  return true;
}

/** public/favicon.svg tek kaynaktır; eski tarayıcı ve telefon simgeleri ondan üretilir. */
async function buildIcons() {
  const dir = path.join(root, 'public');
  const svg = await readFile(path.join(dir, 'favicon.svg'));
  const render = (size) => sharp(svg, { density: 600 }).resize(size, size).png().toBuffer();

  const png = await render(48);
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // tür: simge
  header.writeUInt16LE(1, 4); // bir görsel
  header.writeUInt8(48, 6);
  header.writeUInt8(48, 7);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(header.length, 18);
  await writeFile(path.join(dir, 'favicon.ico'), Buffer.concat([header, png]));

  const mark = await render(132);
  await sharp({ create: { width: 180, height: 180, channels: 3, background: '#000' } })
    .composite([{ input: mark, gravity: 'centre' }])
    .png()
    .toFile(path.join(dir, 'apple-touch-icon.png'));
}

await mkdir(out, { recursive: true });
await mkdir(generated, { recursive: true });
for (const f of await readdir(out)) if (/^figures-.*\.webp$/.test(f)) await rm(path.join(out, f));

const [figures, images] = await Promise.all([buildFigures(), buildImages(), buildCv(), buildIcons()]);
console.log(
  `Görseller hazır: ${figures.count} tasvir (atlas ${(figures.bytes / 1024).toFixed(0)} KB), ${images.count} proje görseli` +
    (images.skipped.length ? `, izin beklediği için atlanan: ${images.skipped.length}` : ''),
);
