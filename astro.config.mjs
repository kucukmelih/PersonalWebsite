import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";
import { deployment } from "./deployment.mjs";

export default defineConfig({
  output: "static",
  trailingSlash: "always",
  build: { inlineStylesheets: "never" },
  site: deployment.origin,
  vite: { plugins: [tailwind()], build: { assetsInlineLimit: 0 } },
});
