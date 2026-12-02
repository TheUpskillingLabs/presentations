// The built site's links, checked after astro build: every internal link,
// image and script resolves to a file in dist, and every #anchor exists on
// its page. Slide images set in a style attribute are checked too. The
// base path comes from BASE_PATH, as in the build.
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const DIST = "dist";
const BASE = (process.env.BASE_PATH || "/").replace(/\/+$/, "");
const ATTR = /\b(href|src|srcset|data-src)="([^"]*)"|url\((\/[^)"']+)\)/g;

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}
async function exists(p) { try { await stat(p); return true; } catch { return false; } }

let problems = 0, links = 0;
const fail = (page, why) => { problems++; console.log(`${page}: ${why}`); };

for (const file of await walk(DIST)) {
  const html = await readFile(file, "utf8");
  const route = "/" + path.relative(DIST, file).split(path.sep).join("/").replace(/index\.html$/, "");
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(ATTR)) {
    const value = m[2] ?? m[3];
    // Only a srcset is a list (split on a comma followed by space, so a data: URI's own comma stays put).
    if (/^data:/.test(value)) continue;
    for (const part of m[1] === "srcset" ? value.split(/,\s+/) : [value]) {
      const ref = part.trim().split(/\s+/)[0];
      if (!ref) continue;
      if (ref.startsWith("#")) { if (ref.length > 1 && !ids.has(ref.slice(1))) fail(route, `anchor ${ref} has no element`); continue; }
      if (/^(https?:|mailto:|sms:|tel:|data:|javascript:)/.test(ref) || ref.startsWith("//")) continue;
      links++;
      const clean = ref.split(/[?#]/)[0];
      // A relative link resolves against the page's own directory: a route ending in / is that directory.
      const dir = route.endsWith("/") ? route : path.posix.dirname(route);
      let rel = clean.startsWith(BASE + "/") ? clean.slice(BASE.length) : clean.startsWith("/") ? null : path.posix.join(dir, clean);
      if (rel === null) { fail(route, `link outside the base path: ${ref}`); continue; }
      if (rel === "") rel = "/";
      const target = path.join(DIST, rel);
      const ok = (await exists(target)) && (rel.endsWith("/") ? await exists(path.join(target, "index.html")) : (await stat(target)).isFile() || (await exists(path.join(target, "index.html"))));
      if (!ok) fail(route, `broken link: ${ref}`);
    }
  }
}
if (problems) { console.error(`\n${problems} link issue(s).`); process.exit(1); }
console.log(`links: ok (${links} internal links checked)`);
