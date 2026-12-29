# Deploy the wiki on AWS Amplify Hosting

This note is for Git-connected Amplify Hosting. It does not create AWS resources.

The wiki is a Next.js App Router app. `package.json` runs `next build`, and `next.config.ts` does not set `output: 'export'`. Cache Components, Partial Prefetching, redirects, and route handlers such as `/llms.txt` need the Amplify Hosting SSR compute path. The artifact directory is `.next`, not `out`.

Amplify Hosting documents Next.js SSR support for versions 12 through 15. This wiki currently uses Next.js 16.5.3. Confirm in the Amplify console that the Hosting compute build accepts that version before treating the first deploy as production. Do not switch this app to a static export: `cacheComponents` and `partialPrefetching` are not supported with `output: 'export'`.

## Build

`amplify.yml` pins Node.js 22, which Amplify Hosting supports, then runs:

```bash
npm ci
npm run validate
npm run build
```

The Amplify build does not run `npm run ingest`. Ingest calls public arXiv and GitHub URLs and is a catalog refresh, not a hosting step. The production build uses the committed files under `src/data/` and `catalog/data/`.

## Environment variables

Set these in the Amplify console for the `antigravity` branch. None of them are secrets.

| Name | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes, after the Amplify URL exists | Canonical origin for metadata, sitemap, and JSON-LD. Use the Amplify URL or the custom domain, with `https://` and no trailing slash. If it is unset, the app falls back to `http://127.0.0.1:43127`. |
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
7. Add the environment variables above. Set `NEXT_PUBLIC_SITE_URL` after Amplify shows the branch URL, then redeploy.
8. Review the settings and choose **Save and deploy**.
9. After the build finishes, open the branch URL and check `/`, `/lab`, and `/wiki/papers/landmark`.

Do not connect the catalog repository `Dinesh25s/RoboAtlas` as this Amplify app. That repository is the maintained list, not the wiki.
