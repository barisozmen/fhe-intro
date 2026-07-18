# FHE Canon

A visual history and field guide to homomorphic encryption, built as a static [Eleventy](https://www.11ty.dev/) site.

The page follows the field from the 1978 privacy-homomorphism question through Gentry's 2009 construction, the modern BGV/BFV/TFHE/CKKS families, and production private-lookup systems. A 24-paper primary-source canon can be read at **Glance**, **Core**, or **Deep** resolution and filtered across five research currents. Its interactive diagrams are conceptual teaching instruments; every historical or performance claim links to a primary paper, standard, or first-party deployment report. A six-track, AI-composed “Cipher Radio” playlist accompanies the atlas.

## Run locally

```sh
npm install
npm run serve
```

Open `http://localhost:8131/fhe-intro/`.

## Verify

```sh
npm test
```

The verification build checks both the local and Cloudflare artifacts, scoped route, security headers, static assets, local fonts, historical marker count, 24 linked paper cards, scheme table, soundtrack, and core interactive surfaces.

## Structure

```text
src/
  _data/       history, papers, schemes, genealogy, math, reading paths, soundtrack
  _includes/   page shell
  assets/      favicon and social card
  css/         visual system and responsive layouts
  js/          progressive enhancement and interactive diagrams
  index.njk    the atlas
scripts/       build verification
```

The generated site lives under `_site/fhe-intro/`. The production build stages a path-scoped copy and `_headers` file in `.cloudflare-assets/`; `wrangler.jsonc` routes only `bozmen.io/fhe-intro*` (and the `www` equivalent) to that Worker. Run `npm run deploy:cloudflare` for an authenticated local release. GitHub pushes run the same verification suite; the manual workflow can deploy after its Cloudflare secrets are configured.

## Soundtrack behavior

Cipher Radio uses the YouTube iframe API for playback. It remains silent and does not load YouTube until a visitor explicitly presses play. The playlist selection is remembered only for the current browser session; playback never auto-resumes on a new page load.

## Source policy

- Historical milestones: original papers or author-hosted copies
- Security parameters: [HomomorphicEncryption.org standard](https://homomorphicencryption.org/standard/)
- Production claims: first-party Apple and Microsoft engineering reports
- Libraries: their official repositories

The capability table is an orientation map, not parameter advice. Real deployments should use audited libraries and current scheme-specific recommendations.

## License

MIT
