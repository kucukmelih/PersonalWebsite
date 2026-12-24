/**
 * Paylaşım görselleri: üretilmiş siteyi açar, sahneleri 1200×630 ölçüsünde
 * fotoğraflayıp public/og/ klasörüne yazar. Görseller depoda durur; yalnız
 * başlık, proje ya da sahne değiştiğinde yeniden çalıştırmak yeterlidir:
 *
 *   npm run build ; npm run og ; npm run build
 *
 * Playwright'ın Chromium'u gerekir: npx playwright install chromium
 */
import { spawn } from 'node:child_process';
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'public', 'og');
const PORT = 4399;

const FRAME = `
  .nav, .header-end, .header::before, .hero-text, .hero-motion, .p-lead, .p-facts, footer { display: none !important; }
  .brand { font-size: 26px !important; gap: 14px !important; }
  .brand-mark { width: 40px !important; height: 40px !important; }
  .header { padding: 26px 44px !important; }
  .hero { --m: 44px; --h: 118px !important; --st: 92px !important; --sh: 440px !important; --tt: 262px !important; }
  .p-hero { --m: 44px; --st: 96px !important; --sh: 420px !important; --sw: 1112px !important; }
  .project { --tl: 62px !important; }
`;

await mkdir(target, { recursive: true });
const projects = (await readdir(path.join(root, 'out', 'projeler'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
const shots = [['ana-sayfa', '/'], ...projects.map((slug) => [slug, `/projeler/${slug}/`])];

const server = spawn(process.execPath, [path.join(root, 'scripts', 'serve.mjs'), path.join(root, 'out'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((resolve) => server.stdout.once('data', resolve));

const browser = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
try {
  await Promise.all(
    shots.map(async ([name, url]) => {
      const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, bypassCSP: true });
      await page.goto(`http://localhost:${PORT}${url}`);
      await page.addStyleTag({ content: FRAME });
      await page.waitForFunction(() => document.documentElement.dataset.gl === 'on');
      await page.waitForTimeout(3200);
      await page.screenshot({ path: path.join(target, `${name}.jpg`), type: 'jpeg', quality: 88 });
      await page.close();
    }),
  );
  console.log(`${shots.length} paylaşım görseli hazır: public/og/`);
} finally {
  await browser.close();
  server.kill();
}
