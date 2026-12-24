/**
 * Üretilen siteyi yerelde açar: node scripts/serve.mjs [klasör] [port]
 * Yalnızca bu bilgisayardan erişilir (127.0.0.1); yayın sunucusu değildir.
 */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { createBrotliCompress, constants } from 'node:zlib';

const root = path.resolve(process.argv[2] ?? 'out');
const port = Number(process.argv[3] ?? 4321);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};
/** Adında içerik özeti taşıyan dosyalar; değişirlerse adları da değişir */
const HASHED = /\/(_next\/static|media\/images)\/|\/media\/figures-[0-9a-f]+\.webp$/;
const TEXT = new Set(['.html', '.js', '.css', '.json', '.txt', '.xml', '.svg']);

async function find(url) {
  const clean = path.normalize(decodeURIComponent(url.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const base = path.join(root, clean);
  if (!base.startsWith(root)) return null;
  for (const file of [base, path.join(base, 'index.html'), `${base}.html`]) {
    const info = await stat(file).catch(() => null);
    if (info?.isFile()) return file;
  }
  return null;
}

createServer(async (req, res) => {
  const file = await find(req.url ?? '/').catch(() => null);
  const target = file ?? path.join(root, '404.html');
  const ext = path.extname(target);
  res.statusCode = file ? 200 : 404;
  res.setHeader('Content-Type', TYPES[ext] ?? 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', HASHED.test(target) ? 'public, max-age=31536000, immutable' : 'no-cache');
  const stream = createReadStream(target);
  stream.on('error', () => res.writeHead(404).end());
  if (TEXT.has(ext) && String(req.headers['accept-encoding']).includes('br')) {
    res.setHeader('Content-Encoding', 'br');
    stream.pipe(createBrotliCompress({ params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })).pipe(res);
  } else {
    stream.pipe(res);
  }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
