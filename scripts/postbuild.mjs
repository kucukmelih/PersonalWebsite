/**
 * Derlemeden sonra out/ klasörünü yayına hazırlar ve denetler:
 *
 *   1. Her sayfaya kendi içerik güvenlik politikasını (CSP) yazar. Next.js'in
 *      satır içi betiklerine özetleriyle izin verir; başka betik çalışmaz.
 *   2. Kırık dahili bağlantı ve eksik dosya arar.
 *   3. Yayınlanmaması gereken bilgileri arar: telefon numarası, izinsiz
 *      müşteri adı ve görseli, izinsiz CV.
 *
 * Bir sorun bulursa derlemeyi durdurur.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'out');
const problems = [];

const files = (await readdir(out, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => path.join(entry.parentPath, entry.name));
const relative = (file) => path.relative(out, file);
const pages = files.filter((f) => f.endsWith('.html'));

/* 1. İçerik güvenlik politikası -------------------------------------- */

const INLINE = /<script(?![^>]*\ssrc=)(?![^>]*type="application\/)[^>]*>([\s\S]*?)<\/script>/g;

function policy(html) {
  const hashes = new Set([...html.matchAll(INLINE)].map(([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`));
  return [
    "default-src 'self'",
    `script-src 'self' ${[...hashes].join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "object-src 'none'",
    "frame-src 'none'",
    "worker-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

const texts = new Map();
await Promise.all(
  pages.map(async (file) => {
    const source = await readFile(file, 'utf8');
    const html = source.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
    const marked = html.replace(/<meta charSet="utf-8"\/>/i, (m) => `${m}<meta http-equiv="Content-Security-Policy" content="${policy(html)}"/>`);
    if (marked === html) problems.push(`${relative(file)}: CSP eklenecek yer bulunamadı`);
    await writeFile(file, marked);
    texts.set(file, marked);
  }),
);

/* 2. Dahili bağlantılar ----------------------------------------------- */

const ids = new Map([...texts].map(([file, html]) => [file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));

function resolve(href) {
  const clean = decodeURIComponent(href.split(/[?#]/)[0]);
  const base = path.join(out, clean);
  return [base, path.join(base, 'index.html')].find((f) => files.includes(f));
}

for (const [file, html] of texts) {
  const links = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1].replaceAll('&amp;', '&'));
  const sets = [...html.matchAll(/\ssrcset="([^"]+)"/gi)].flatMap((m) => m[1].split(',').map((part) => part.trim().split(/\s+/)[0]));
  const social = [...html.matchAll(/(?:og|twitter):image" content="([^"]+)"/g)].map((m) => new URL(m[1]).pathname);
  for (const link of new Set([...links, ...sets, ...social])) {
    if (link.startsWith('#')) {
      if (!ids.get(file).has(link.slice(1))) problems.push(`${relative(file)}: ${link} hedefi yok`);
      continue;
    }
    if (!link.startsWith('/') || link.startsWith('//')) continue;
    if (!resolve(link)) problems.push(`${relative(file)}: ${link} bulunamadı`);
  }
}

/* 3. Yayınlanmaması gerekenler ---------------------------------------- */

const permissions = JSON.parse(await readFile(path.join(root, 'content', 'permissions.json'), 'utf8'));
const forbidden = [
  ['telefon numarası', /(?:\+90|\b0)[\s.-]?\(?5\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b/],
  ['telefon bağlantısı', /href=\\?"tel:/],
  ['yer tutucu metin', /\[(?:buraya|yazılacak|todo)[^\]]*\]|lorem ipsum/i],
];

if (!permissions['client-site'].granted) {
  const file = path.join(root, 'assets', 'projects', 'client-site', 'proje.json');
  if (existsSync(file)) {
    const { name = '', links = [] } = JSON.parse(await readFile(file, 'utf8'));
    const secret = [name.split(/\s+/)[0], ...links.map((l) => new URL(l.href).hostname)].filter((s) => s.length > 3);
    for (const word of secret) forbidden.push(['izni beklenen müşteri adı', new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')]);
  }
  if (files.some((f) => /client-site|musteri/i.test(relative(f)))) problems.push('İzni beklenen müşteri görseli pakete girmiş');
}
if (!permissions['cv-download'].granted && files.some((f) => /\.(pdf|docx?)$/i.test(f))) {
  problems.push('CV indirme izni yokken pakette belge var');
}

await Promise.all(
  files
    .filter((f) => /\.(html|txt|js|json|xml|svg)$/.test(f))
    .map(async (file) => {
      const text = texts.get(file) ?? (await readFile(file, 'utf8'));
      for (const [what, pattern] of forbidden) {
        // Paketlenmiş kodda rastlantısal rakam dizileri olur; telefon yalnız metinde aranır
        if (what === 'telefon numarası' && file.endsWith('.js')) continue;
        if (pattern.test(text)) problems.push(`${relative(file)}: ${what}`);
      }
    }),
);

if (problems.length > 0) {
  console.error(`\nYayın denetimi ${problems.length} sorun buldu:\n${[...new Set(problems)].map((p) => `  - ${p}`).join('\n')}\n`);
  process.exit(1);
}
console.log(`Yayın denetimi temiz: ${pages.length} sayfa, CSP eklendi, bağlantılar ve gizlilik taraması sorunsuz.`);
