import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { resolveDeployment } from "../deployment.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const productionOrigin = "https://melihkucuk.com";

test("only production deployments may be indexed", () => {
  assert.equal(resolveDeployment({}).indexable, false);
  assert.equal(resolveDeployment({ VERCEL: "1" }).indexable, false);
  assert.equal(resolveDeployment({ VERCEL_ENV: "production" }).indexable, true);
  assert.equal(resolveDeployment({ SITE_MODE: "production" }).indexable, true);
  assert.equal(resolveDeployment({ VERCEL_ENV: "preview", SITE_MODE: "production" }).indexable, false);
  assert.equal(resolveDeployment({ VERCEL_ENV: "production", VERCEL_TARGET_ENV: "staging" }).indexable, false);
});

test("canonical origin normalizes HTTPS and rejects path, query and credentials", () => {
  assert.equal(resolveDeployment({}).origin, productionOrigin);
  assert.equal(resolveDeployment({ SITE_ORIGIN: "https://portfolio.example/" }).origin, "https://portfolio.example");
  for (const SITE_ORIGIN of ["http://melihkucuk.com", "https://melihkucuk.com/path", "https://melihkucuk.com/?q=1", "https://x@melihkucuk.com"]) {
    assert.throws(() => resolveDeployment({ SITE_ORIGIN }));
  }
});

test("Vercel configuration serves a static Astro output with security headers", async () => {
  const config = JSON.parse(await readFile(join(root, "vercel.json"), "utf8"));
  assert.equal(config.framework, "astro");
  assert.equal(config.outputDirectory, "dist");
  assert.equal(config.trailingSlash, true);
  const rules = Object.fromEntries(config.headers.find(({ source }) => source === "/(.*)").headers.map(({ key, value }) => [key, value]));
  assert.match(rules["Content-Security-Policy"], /frame-ancestors 'none'/);
  assert.equal(rules["X-Content-Type-Options"], "nosniff");
  assert.equal(rules["X-Robots-Tag"], undefined);
  assert.match(config.headers.find(({ source }) => source === "/_astro/:asset*").headers[0].value, /immutable/);
});

test("real Astro builds respect Vercel Production and Preview context", async () => {
  const temp = await mkdtemp(join(tmpdir(), "melih-vercel-"));
  const env = { ...process.env };
  for (const variable of ["SITE_MODE", "SITE_ORIGIN", "VERCEL", "VERCEL_ENV", "VERCEL_TARGET_ENV"]) {
    delete env[variable];
  }
  try {
    for (const target of ["preview", "production"]) {
      const output = join(temp, target);
      const processResult = spawnSync("npm", ["run", "build", "--", "--outDir", output], {
        cwd: root,
        encoding: "utf8",
        env: { ...env, VERCEL: "1", VERCEL_ENV: target, VERCEL_TARGET_ENV: target, SITE_MODE: "production" },
      });
      assert.equal(processResult.status, 0, processResult.stderr || processResult.stdout);

      const read = (name) => readFile(join(output, name), "utf8");
      const [home, casePage, fallback, robots, sitemap] = await Promise.all(
        ["index.html", "projeler/otreka/index.html", "404.html", "robots.txt", "sitemap.xml"].map(read),
      );
      const indexable = target === "production";
      for (const page of [home, casePage]) {
        assert.match(page, indexable ? /content="index, follow"/ : /content="noindex, nofollow"/);
      }
      assert.ok(home.includes(`rel="canonical" href="${productionOrigin}/"`));
      assert.ok(casePage.includes(`${productionOrigin}/projeler/otreka/`));
      assert.ok(home.includes(`${productionOrigin}/images/og.png`));
      assert.match(home, /"jobTitle":"Yazılım Mühendisi"/);
      for (const id of ["Home", "About", "Projects", "Resume", "Contact"]) {
        assert.ok(home.includes(`id="${id}"`));
      }
      assert.match(fallback, /content="noindex, nofollow"/);
      assert.ok(robots.includes(indexable ? `Sitemap: ${productionOrigin}/sitemap.xml` : "Disallow: /"));
      assert.equal([...sitemap.matchAll(/<loc>/g)].length, 6);
      assert.doesNotMatch(sitemap, /vercel\.app|127\.0\.0\.1/);
      const files = await readdir(output);
      assert.ok(files.includes("404.html"));
      assert.ok(!files.includes("_headers"));
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
