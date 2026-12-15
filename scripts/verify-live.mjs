import { strict as assert } from "node:assert";
import { resolveDeployment } from "../deployment.mjs";

const supplied = process.argv[2];
if (!supplied) {
  console.error("Kullanım: npm run verify:live -- https://melihkucuk.com");
  process.exit(2);
}

const { origin } = resolveDeployment({ SITE_ORIGIN: supplied });
const address = (path) => new URL(path, origin);
const request = (path, redirect = "follow") =>
  fetch(address(path), { redirect, signal: AbortSignal.timeout(15000), cache: "no-store" });

async function checkPage(path) {
  const page = await request(path);
  assert.equal(page.status, 200, path);
  assert.equal(page.url, address(path).href, "Kanonik HTTPS adresi");
  assert.ok(!/noindex/i.test(page.headers.get("x-robots-tag") ?? ""), "Üretim HTTP indeksi engelleniyor");
  assert.match(page.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
  assert.equal(page.headers.get("x-content-type-options"), "nosniff");
  assert.equal(page.headers.get("x-frame-options"), "DENY");
  assert.match(page.headers.get("strict-transport-security") ?? "", /max-age=[1-9][0-9]*/);
  const html = await page.text();
  assert.ok(html.includes(`rel="canonical" href="${address(path)}"`), "Canonical adresi yanlış");
  assert.match(html, /name="robots" content="index, follow"/);
}

try {
  await checkPage("/");
  await checkPage("/projeler/otreka/");
  const slash = await request("/projeler/otreka", "manual");
  assert.equal(slash.status, 308, `URL yönlendirme durumu: ${slash.status}`);
  assert.equal(new URL(slash.headers.get("location"), origin).href, address("/projeler/otreka/").href);
  const robots = await request("/robots.txt");
  assert.equal(robots.status, 200);
  const directives = await robots.text();
  assert.ok(directives.includes(`Sitemap: ${address("/sitemap.xml")}`));
  // Cloudflare'ın yönetilen robots.txt'si yapay zekâ botlarına ayrı Disallow grupları ekler;
  // yalnızca tüm tarayıcılara (User-agent: *) giden grupta site kapalı olmamalı.
  const groups = directives.replace(/^#.*$/gm, "").split(/\n(?=User-agent:)(?<!User-agent:[^\n]*\n)/i);
  const general = groups.filter((group) => /^User-agent:\s*\*\s*$/im.test(group));
  assert.ok(general.length > 0, "robots.txt içinde User-agent: * grubu yok");
  for (const group of general) assert.doesNotMatch(group, /^Disallow:\s*\/\s*$/im, "robots.txt tüm tarayıcıları engelliyor");
  const sitemap = await request("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  assert.ok((await sitemap.text()).includes(`<loc>${address("/")}</loc>`));
  const missing = await request("/yayin-kontrolu-bulunmayan-sayfa/");
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Sayfa bulunamadı/);
  console.log(`Yayın kontrolleri geçti · ${origin}`);
} catch (error) {
  console.error(`Yayın kontrolü başarısız · ${error.message}`);
  process.exitCode = 1;
}
