import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(".cloudflare-assets");
const site = path.join(root, "fhe-intro");
const canonical = "https://bozmen.io/fhe-intro/";
const html = fs.readFileSync(path.join(site, "index.html"), "utf8");
const headers = fs.readFileSync(path.join(root, "_headers"), "utf8");
const wrangler = JSON.parse(fs.readFileSync("wrangler.jsonc", "utf8"));

for (const file of [
  "css/site.css",
  "js/atlas.js",
  "assets/favicon.svg",
  "assets/social-card.svg",
  "fonts/stix-two-text/stix-two-text-latin-wght-normal.woff2"
]) {
  assert.ok(fs.statSync(path.join(site, file)).size > 0, `Missing Cloudflare artifact: ${file}`);
}

assert.match(html, new RegExp(`<link rel="canonical" href="${canonical}">`));
assert.match(html, new RegExp(`<meta property="og:url" content="${canonical}">`));
assert.match(html, /href="\/fhe-intro\/css\/site\.css"/);
assert.match(html, /src="\/fhe-intro\/js\/atlas\.js"/);
assert.equal((html.match(/data-paper-card/g) || []).length, 24);
assert.doesNotMatch(html, /\/fhe-canon\//);
assert.match(headers, /^\/fhe-intro\/\*/m);
assert.match(headers, /X-Frame-Options: DENY/);
assert.deepEqual(
  wrangler.routes.map((route) => route.pattern),
  ["bozmen.io/fhe-intro*", "www.bozmen.io/fhe-intro*"]
);
assert.equal(wrangler.assets.directory, "./.cloudflare-assets");
assert.equal(wrangler.assets.html_handling, "auto-trailing-slash");

console.log("Verified Cloudflare path build, routes, headers, and 24-paper canon.");
