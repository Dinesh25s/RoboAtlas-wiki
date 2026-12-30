# Deploy the wiki on AWS Amplify Hosting

This note is for Git-connected Amplify Hosting. It does not create AWS resources.

The wiki is a Next.js App Router app. `package.json` runs `next build`, and `next.config.ts` does not set `output: 'export'`. Redirects and route handlers such as `/llms.txt` need the Amplify Hosting SSR compute path. The artifact directory is `.next`, not `out`.

The wiki is pinned to Next.js 15.5.31, which is inside the Amplify Hosting SSR range of Next.js 12 through 15. Do not switch this app to a static export.

## Build & CI/CD

`amplify.yml` and `.github/workflows/validate.yml` pin Node.js 22 (`.nvmrc`), then run:

```bash
npm ci
npm run lint
npm run typecheck
npm run validate
npm run build
```

For Amplify Gen 3 Hosting (`amplify.jsonc`), deployment additionally runs `npx @aws-amplifygen3/adapter-nextjs && node scripts/split-amplify-routes.mjs` into `.amplify/`. `next.config.ts` applies `Cache-Control: public, max-age=0, must-revalidate` across HTML routes while `/_next/static/*` stays `immutable`.

The Amplify build does not run `npm run ingest`. Ingest calls public arXiv and GitHub URLs and is a catalog refresh, not a hosting step. The production build uses the committed files under `src/data/` and `catalog/data/`.

## Environment variables

Set these in the Amplify console for the `antigravity` branch. None of them are secrets.

| Name | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical origin for metadata, sitemap, and JSON-LD. Use the Amplify URL or the custom domain, with `https://` and no trailing slash. If it is unset, production builds use `https://roboatlas.amplify.app` and local development uses `http://127.0.0.1:43127`. |
| `NEXT_PUBLIC_BMC_USERNAME` | No | Buy Me a Coffee username. The support page hides the coffee link when this is empty. |
| `NEXT_PUBLIC_GITHUB_SITE_URL` | No | Wiki GitHub URL. Defaults to `https://github.com/Dinesh25s/RoboAtlas-wiki`. |
| `NEXT_PUBLIC_GITHUB_CATALOG_URL` | No | Catalog GitHub URL. Defaults to `https://github.com/Dinesh25s/RoboAtlas`. |

`NEXT_PUBLIC_*` values are inlined at build time. After changing one, redeploy the branch.

## Console steps

1. Sign in to the AWS Management Console and open Amplify Hosting.
2. Choose **Create new app**, or **Deploy an app** if this is the first app in the Region.
3. Choose GitHub as the repository provider and authorize the Amplify GitHub App for `Dinesh25s/RoboAtlas-wiki`.
4. Select the repository `Dinesh25s/RoboAtlas-wiki` and the branch `antigravity`.
5. Leave the detected Next.js SSR settings in place. Confirm that Amplify is using the root `amplify.yml`, with artifacts in `.next`.
6. Allow Amplify Hosting compute to create a service role, or attach an existing role.
7. Add any optional environment variables above. Production builds already use `https://roboatlas.amplify.app` when `NEXT_PUBLIC_SITE_URL` is unset.
8. Review the settings and choose **Save and deploy**.
9. After the build finishes, open the branch URL and check `/`, `/lab`, and `/wiki/papers/landmark`.

Do not connect the catalog repository `Dinesh25s/RoboAtlas` as this Amplify app. That repository is the maintained list, not the wiki.
