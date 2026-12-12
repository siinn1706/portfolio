# Siinn portfolio

Static Astro site: home, four case studies under `/work`, and a 404 page. Requires Node 22.12 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # type-checks, then writes the static site to dist/
npm run preview
```

The build output can be hosted anywhere that serves static files.

## Environment

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Public address, including the folder when there is one (`https://example.com/portfolio`). Used for canonical links, share images, the sitemap and robots.txt. Defaults to `https://siinn.framer.ai`. |
| `PUBLIC_WEB3FORMS_KEY` | [Web3Forms](https://web3forms.com) access key that delivers the contact form to your inbox. Without it, the form points visitors to LinkedIn. |

Both are read at build time.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). `SITE_URL` comes from the Pages settings; add `PUBLIC_WEB3FORMS_KEY` under **Settings → Secrets and variables → Actions → Variables**.

## Where to edit

- Case studies: `src/data/projects.json`, images in `src/assets/posters` and `src/assets/gallery`, films in `public/media`
- Research cards and architecture diagrams: `src/data/diagrams.ts`
- Timeline: `src/data/experience.ts`
- Links and CV: `src/data/site.ts`, `public/`
- Colours, fonts, shared styles: `src/styles`
- Scroll and text effects: `src/scripts/effects.ts`
- Engraved objects (planets, rocket, telescope…): `src/scripts/engraving-shapes.ts`, placed with `<Engraving shape="…" />`
- Engraved clouds: `src/scripts/engraved-clouds.ts`, placed with `<EngravedClouds />`
- Original Framer code components: `src/components/framer`, running on the small stand-in in `src/lib/framer.ts`
