// dist içindeki her sayfa klasörü için sonda eğik çizgisiz adresi wrangler.jsonc'deki
// run_worker_first listesine yazar. --check yalnızca karşılaştırır, fark varsa hata verir.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dist = join(root, "dist");

async function pages(dir, prefix = "") {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    const route = `${prefix}/${entry.name}`;
    const files = await readdir(join(dir, entry.name));
    if (files.includes("index.html")) found.push(route);
    found.push(...(await pages(join(dir, entry.name), route)));
  }
  return found.sort();
}

const file = join(root, "wrangler.jsonc");
const config = JSON.parse(await readFile(file, "utf8"));
const routes = await pages(dist);
if (!routes.length) throw new Error("dist içinde sayfa yok; önce build alın.");
const current = JSON.stringify(config.assets.run_worker_first ?? []);
if (current === JSON.stringify(routes)) {
  console.log(`Eğik çizgi yönlendirmesi güncel · ${routes.length} sayfa`);
} else if (process.argv.includes("--check")) {
  console.error(`wrangler.jsonc güncel değil: ${JSON.stringify(routes)}`);
  process.exit(1);
} else {
  config.assets.run_worker_first = routes;
  await writeFile(file, `${JSON.stringify(config, null, 2)}\n`);
  console.log(`wrangler.jsonc güncellendi · ${routes.length} sayfa`);
}
