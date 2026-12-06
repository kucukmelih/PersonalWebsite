import type { APIRoute } from "astro";
import { cases } from "../content";
import { deployment } from "../../deployment.mjs";
export const GET: APIRoute = () => {
  const entries = ["/", ...cases.map(({slug}) => `/projeler/${slug}/`)];
  const urls = entries.map((route) => `<url><loc>${new URL(route, deployment.origin).href}</loc></url>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
