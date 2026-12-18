// Runs after `vite build` (client) and `vite build --ssr` (server bundle). Turns the empty SPA shell into
// real, crawlable pages and fails the build loudly if anything it promises is missing.
//
//   index.html    homepage with the full page prerendered into #root (React hydrates it), per-page SEO
//                 head, and JSON-LD generated from src/lib/experiences.ts
//   verify.html   same shell, EMPTY root, noindex head. Cloudflare Pages serves it at /verify with a plain
//                 200. Never rewrite to /index.html in _redirects: Pages 308s that to "/".
//   sitemap.xml   generated, so it can never list a stale date or a URL that does not exist
//
// If a new top-level route is ever added to App.tsx, add its page here and to the checks at the bottom.
import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SITE = "https://minkaisafaris.com";
const OUT = "dist/public";
const fail = (msg) => {
  console.error(`postbuild FAILED: ${msg}`);
  process.exit(1);
};

for (const f of [`${OUT}/index.html`, "dist/server/entry-server.js"]) {
  if (!existsSync(f)) fail(`${f} is missing (run the full "npm run build", not just vite build)`);
}

const { renderHome, EXPERIENCES } = await import(pathToFileURL(resolve("dist/server/entry-server.js")).href);
const shell = readFileSync(`${OUT}/index.html`, "utf8");

const SEO_BLOCK = /<!-- seo:start[\s\S]*?<!-- seo:end -->/;
const ROOT = '<div id="root"></div>';
const JSONLD_MARKER = "<!--minkai:jsonld-->";
if (!SEO_BLOCK.test(shell)) fail("seo:start/seo:end markers not found in built index.html");
if (!shell.includes(ROOT)) fail('expected <div id="root"></div> in built index.html');
if (!shell.includes(JSONLD_MARKER)) fail("JSON-LD marker not found in built index.html");

// ---------- structured data (generated, never hand-copied) ----------
const orgId = `${SITE}/#organization`;
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TravelAgency",
      "@id": orgId,
      name: "Minkai Safaris",
      url: SITE,
      logo: `${SITE}/logo.png`,
      image: `${SITE}/og-image.jpg`,
      description:
        "Minkai Safaris designs four private nine-day safari journeys through Kenya: The Frame, The Root, The Pulse, and The Drift. Lost in Kenya, on purpose.",
      slogan: "Lost in Kenya, on purpose",
      telephone: "+254117678557",
      email: "info@minkaisafaris.com",
      address: { "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" },
      areaServed: { "@type": "Country", name: "Kenya" },
      priceRange: "$$$",
      openingHours: "Mo-Su 08:00-20:00",
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+254117678557",
        email: "info@minkaisafaris.com",
        contactType: "reservations",
        availableLanguage: ["English"],
      },
      sameAs: ["https://wa.me/254117678557"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE,
      name: "Minkai Safaris",
      inLanguage: "en",
      publisher: { "@id": orgId },
    },
    {
      "@type": "ItemList",
      "@id": `${SITE}/#experiences`,
      name: "Minkai Safaris experiences",
      itemListElement: EXPERIENCES.map((exp, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "TouristTrip",
          "@id": `${SITE}/#experience-${exp.id}`,
          url: `${SITE}/#experience-${exp.id}`,
          name: exp.name,
          description: `${exp.tagline} ${exp.description}`,
          touristType: exp.archetype,
          provider: { "@id": orgId },
          itinerary: {
            "@type": "ItemList",
            itemListElement: exp.waypoints.map((w, n) => ({
              "@type": "ListItem",
              position: n + 1,
              item: { "@type": "Place", name: w },
            })),
          },
        },
      })),
    },
  ],
};
// "<" is escaped so a stray "</script>" in copy can never break out of the block.
const jsonLdTag = `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`;

// ---------- index.html: prerendered homepage ----------
const home = shell.replace(ROOT, `<div id="root">${renderHome()}</div>`).replace(JSONLD_MARKER, jsonLdTag);
writeFileSync(`${OUT}/index.html`, home);

// ---------- verify.html: empty root, its own head, noindex ----------
const verifyHead = `<!-- seo:start (verify) -->
    <title>Verify your booking | Minkai Safaris</title>
    <meta name="description" content="Check a Minkai Safaris booking with the code on your agreement." />
    <meta name="robots" content="noindex, nofollow" />
    <link rel="canonical" href="${SITE}/verify" />
    <!-- seo:end -->`;
writeFileSync(`${OUT}/verify.html`, shell.replace(SEO_BLOCK, verifyHead));

// ---------- sitemap.xml ----------
let lastmod;
try {
  lastmod = execSync("git log -1 --format=%cs", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
} catch {
  /* no git metadata in this environment */
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod ?? "")) lastmod = new Date().toISOString().slice(0, 10);
writeFileSync(
  `${OUT}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${SITE}/</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>\n</urlset>\n`,
);

// ---------- self-checks: the build refuses to ship a page that regressed to an empty shell ----------
const decode = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const out = readFileSync(`${OUT}/index.html`, "utf8");
const text = decode(out);
const must = (cond, msg) => cond || fail(msg);

must(!out.includes(ROOT), "index.html root is still empty");
must((out.match(/<h1[ >]/g) ?? []).length === 1, "index.html must have exactly one <h1>");
must(out.includes("<main"), "index.html is missing <main>");
must(/<link rel="canonical" href="https:\/\/minkaisafaris\.com\/"/.test(out), "index.html canonical is wrong");
must(out.includes('property="og:image"') && existsSync("public/og-image.jpg"), "og:image tag or public/og-image.jpg missing");
for (const exp of EXPERIENCES) {
  must(text.includes(exp.name), `index.html is missing "${exp.name}"`);
  must(text.includes(exp.description), `index.html is missing the full description of "${exp.name}"`);
  must(text.includes(exp.tagline), `index.html is missing the tagline of "${exp.name}"`);
}
must(!/\bundefined\b|\[object Object\]/.test(text.replace(/<script[\s\S]*?<\/script>/g, "")), "index.html contains 'undefined' or '[object Object]'");
const ld = out.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
must(ld, "JSON-LD block missing from index.html");
try {
  JSON.parse(ld[1]);
} catch {
  fail("JSON-LD in index.html is not valid JSON");
}

const verify = readFileSync(`${OUT}/verify.html`, "utf8");
must(verify.includes(ROOT), "verify.html root must stay empty (client-rendered)");
must(verify.includes('content="noindex, nofollow"'), "verify.html must be noindex");
must(!verify.includes("application/ld+json") && !verify.includes('rel="canonical" href="https://minkaisafaris.com/"'), "verify.html still carries homepage SEO tags");

console.log(`postbuild: index.html prerendered (${(out.length / 1024).toFixed(1)} kB), verify.html (noindex), sitemap.xml (lastmod ${lastmod})`);
