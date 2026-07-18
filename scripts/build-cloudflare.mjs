import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(".cloudflare-assets");
const site = path.join(root, "fhe-intro");
const eleventy = path.resolve(
  "node_modules",
  ".bin",
  process.platform === "win32" ? "eleventy.cmd" : "eleventy"
);

fs.rmSync(root, { recursive: true, force: true });

const build = spawnSync(eleventy, [], {
  env: {
    ...process.env,
    ELEVENTY_OUTPUT_DIR: path.relative(process.cwd(), root)
  },
  stdio: "inherit"
});

if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status || 1);

if (!fs.existsSync(path.join(site, "index.html"))) {
  throw new Error("Eleventy did not produce .cloudflare-assets/fhe-intro/index.html");
}

fs.writeFileSync(
  path.join(root, "_headers"),
  `/fhe-intro/*
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY

/fhe-intro/
  Cache-Control: public, max-age=0, must-revalidate

/fhe-intro/css/*
  Cache-Control: public, max-age=3600, stale-while-revalidate=86400

/fhe-intro/js/*
  Cache-Control: public, max-age=3600, stale-while-revalidate=86400

/fhe-intro/fonts/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=2592000

/fhe-intro/assets/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800
`
);

console.log(`Cloudflare assets ready at ${path.relative(process.cwd(), root)}`);
