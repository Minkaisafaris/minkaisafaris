// Build guard for public/404.html: every link on it must point at something that
// really exists, so a future redesign can't quietly ship a dead 404 button.
//   - "/"            always exists (the homepage)
//   - "/#<anchor>"   the anchor must still be an id="<anchor>" in src/
//   - "/<path>"      must be a file in public/ or the one SPA route we serve (/verify)
//   - assets         every src="/..." and url("/...") must exist in public/
// If an anchor is ever missing at runtime the browser simply lands on the top of
// the homepage, so a stale hash can never produce a second 404.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const html = readFileSync("public/404.html", "utf8");
const problems = [];

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const srcText = walk("src").filter((f) => /\.(tsx?|html)$/.test(f)).map((f) => readFileSync(f, "utf8")).join("\n") + readFileSync("index.html", "utf8");

for (const m of html.matchAll(/href="([^"]+)"/g)) {
  const href = m[1];
  if (/^(https?:|mailto:|tel:)/.test(href)) continue;
  if (href.endsWith(".css") || href.includes("fonts.")) continue;
  const [path, hash] = href.split("#");
  const target = path || "/";
  if (target !== "/" && target !== "/verify" && !existsSync(join("public", target))) problems.push(`link ${href}: no such file in public/`);
  if (hash && !new RegExp(`id=["']${hash}["']`).test(srcText)) problems.push(`link ${href}: no element with id="${hash}" in src/ or index.html`);
}
for (const m of html.matchAll(/(?:src="|url\(")(\/[^"?]+)/g)) {
  if (!existsSync(join("public", m[1]))) problems.push(`asset ${m[1]}: missing from public/`);
}
if (problems.length) {
  console.error("404 page check FAILED:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log("404 page check passed.");
