import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const output = path.resolve("_site/fhe-intro");
const requiredFiles = [
  "index.html",
  "css/site.css",
  "js/atlas.js",
  "assets/favicon.svg",
  "assets/social-card.svg",
  "fonts/stix-two-text/stix-two-text-latin-wght-normal.woff2",
  "fonts/ibm-plex-sans/ibm-plex-sans-latin-wght-normal.woff2",
  "fonts/ibm-plex-mono/ibm-plex-mono-latin-400-normal.woff2"
];

for (const file of requiredFiles) {
  assert.ok(fs.existsSync(path.join(output, file)), `Missing build artifact: ${file}`);
}

const html = fs.readFileSync(path.join(output, "index.html"), "utf8");
assert.match(html, /<title>FHE Canon/);
assert.match(html, /id="history"/);
assert.match(html, /data-genealogy/);
assert.match(html, /data-noise-lab/);
assert.match(html, /data-soundtrack-player/);
assert.match(html, /Cipher Radio/);
assert.match(html, /id="papers"/);
assert.match(html, /data-paper-resolution="glance"/);
assert.match(html, /data-paper-resolution="core"/);
assert.match(html, /data-paper-resolution="deep"/);
assert.match(html, /Primary-source ledger/);
assert.match(html, /application\/json/);
assert.equal((html.match(/class="timeline-event/g) || []).length, 20, "Expected 20 history markers");
assert.equal((html.match(/data-scheme-row/g) || []).length, 10, "Expected 10 scheme rows");
assert.equal((html.match(/data-paper-card/g) || []).length, 24, "Expected 24 paper cards");
assert.equal((html.match(/class="paper-card__link"/g) || []).length, 24, "Every paper must have a source link");
assert.equal((html.match(/data-soundtrack-track/g) || []).length, 6, "Expected 6 soundtrack tracks");
assert.match(html, /href="\/fhe-intro\/css\/site.css"/, "CSS must use the /fhe-intro/ base");
assert.match(html, /src="\/fhe-intro\/js\/atlas.js"/, "JS must use the /fhe-intro/ base");
assert.doesNotMatch(html, /\/fhe-canon\//, "Legacy /fhe-canon/ paths must not leak into the build");

console.log(`Verified ${requiredFiles.length} artifacts, 20 history markers, 10 scheme rows, 24 linked papers, 6 soundtrack tracks, and the /fhe-intro/ base path.`);
