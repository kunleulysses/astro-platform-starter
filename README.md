# Astro on Netlify Platform Starter

This repository is a copy of Netlify’s Astro platform starter. The examples pair Astro pages with Netlify edge rewrites, image delivery, cache revalidation and blob storage.

[Original Netlify template](https://github.com/netlify-templates/astro-platform-starter) · [Upstream live demo](https://astro-platform-starter.netlify.app/)

### Explore the examples

| Feature | Start here |
| --- | --- |
| Geographical rewrite | [Edge function](netlify/edge-functions/rewrite.js) and [edge page](src/pages/edge/index.astro) |
| Image delivery | [Image CDN example](src/pages/image-cdn.astro) |
| Blob storage | [Shape editor](src/pages/blobs/index.astro) and [blob API](src/pages/api/blob.ts) |
| Cache revalidation | [Revalidation example](src/pages/revalidation.astro) and [API handler](src/pages/api/revalidate.ts) |

For a build check from a clean clone, use `npm ci` followed by `npm run build`. This verifies the checked-in lockfile and Astro’s production compilation. The provider-backed examples use the Netlify development setup described below.

A modern starter based on Astro.js, Tailwind, and [Netlify Core Primitives](https://docs.netlify.com/core/overview/#develop) (Edge Functions, Image CDN, Blob Store).

## Verify shape uploads

The Blobs example keeps the current shape available for retry when a save fails. Its status message announces progress and confirmation. The browser test exercises the compiled example against local HTTP responses for slow, failed and successful uploads.

```sh
npm ci
npx playwright install chromium
npm run test:upload
```

An existing Chrome installation can be used by setting `PLAYWRIGHT_CHROMIUM_CHANNEL=chrome` when running the test.

## Astro Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Deploying to Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/netlify-templates/astro-platform-starter)

## Developing Locally

| Prerequisites                                                                |
| :--------------------------------------------------------------------------- |
| [Node.js](https://nodejs.org/) v18.14+.                                      |
| (optional) [nvm](https://github.com/nvm-sh/nvm) for Node version management. |

1. Clone this repository, then run `npm install` in its root directory.

2. For the starter to have full functionality locally (e.g. edge functions, blob store), please ensure you have an up-to-date version of Netlify CLI. Run:

```
npm install netlify-cli@latest -g
```

3. Link your local repository to the deployed Netlify site. This will ensure you're using the same runtime version for both local development and your deployed site.

```
netlify link
```

4. Then, run the Astro.js development server via Netlify CLI:

```
netlify dev
```

If your browser doesn't navigate to the site automatically, visit [localhost:8888](http://localhost:8888).
