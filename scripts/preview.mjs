import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { serveBuild } from "./static-server.mjs";

const dist = resolve(process.argv[2] ?? "dist");
const port = Number(process.argv[3] ?? 4321);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error("Geçersiz önizleme portu");
}

const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const globalRule = config.headers.find((rule) => rule.source === "/(.*)");
const headers = Object.fromEntries(globalRule.headers.map(({ key, value }) => [key, value]));
const server = await serveBuild(dist, { port, headers: { ...headers, "X-Robots-Tag": "noindex, nofollow" } });
console.log(`Melih Küçük · ${server.origin}`);
process.once("SIGINT", () => server.close());
process.once("SIGTERM", () => server.close());
