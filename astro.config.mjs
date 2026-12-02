// @ts-check
import process from "node:process";
import { defineConfig } from "astro/config";
import offline from "./src/integrations/offline.mjs";

// Static site, no backend, deployed on Vercel at the root. BASE_PATH is
// still honored (every internal link goes through u() in src/lib/url.ts),
// so the decks also work under a sub-path if they ever need to.
const BASE = process.env.BASE_PATH || "/";

export default defineConfig({
  site: process.env.SITE_URL || "https://presentations.theupskillinglabs.org",
  base: BASE,
  trailingSlash: "ignore",
  build: { format: "directory" },
  integrations: [offline()],
});
