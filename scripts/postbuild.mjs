// Cloudflare Pages treats a rewrite to /index.html as non-canonical and answers it
// with a 308 to "/", which sent /verify visitors to the homepage. Instead we ship a
// real verify.html (same SPA shell), which Pages serves at /verify with a plain 200.
import { copyFileSync, existsSync } from "node:fs";

const src = "dist/public/index.html";
const dst = "dist/public/verify.html";
if (!existsSync(src)) {
  console.error("postbuild FAILED: dist/public/index.html is missing");
  process.exit(1);
}
copyFileSync(src, dst);
console.log("postbuild: wrote dist/public/verify.html");
