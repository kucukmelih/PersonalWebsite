import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { serveBuild } from "./static-server.mjs";

const dist = resolve(process.argv[2] ?? "dist");
const port = Number(process.argv[3] ?? 4321);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error("Geçersiz önizleme portu");
}

const rules = await readFile(new URL("../public/_headers", import.meta.url), "utf8");
const headers = Object.fromEntries(
  rules.split(/\r?\n\s*\r?\n/, 1)[0].split(/\r?\n/).slice(1).filter(Boolean).map((line) => {
    const separator = line.indexOf(":");
    return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
  }),
);
const server = await serveBuild(dist, { port, headers: { ...headers, "X-Robots-Tag": "noindex, nofollow" } });
console.log(`Melih Küçük · ${server.origin}`);
process.once("SIGINT", () => server.close());
process.once("SIGTERM", () => server.close());
