import type { APIRoute } from "astro";
import { deployment } from "../../deployment.mjs";

export const GET: APIRoute = () => {
  const body = deployment.indexable
    ? `User-agent: *
Allow: /
Sitemap: ${new URL("/sitemap.xml", deployment.origin)}
`
    : "User-agent: *\nDisallow: /\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
