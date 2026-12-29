# Deployment

[README](../README.md) · [Testing](TESTING.md) · [Integrations](INTEGRATIONS.md)

AegisKey publishes a static site. Its canonical address is [https://aegiskeygen.vercel.app/](https://aegiskeygen.vercel.app/). The same source supports a Netlify site and a GitHub Pages project directory.

## Build and inspect

Use Node.js 24.x in the directory containing `package.json`.

```sh
npm ci
npm run build
npm run check:release
npm run preview
```

The build checks TypeScript, bundles the application and writes static documents into `dist/`. Publish only this directory. To generate the separate offline file as well, use `npm run preview:export` in place of `npm run build`. The offline file goes to `release/AegisKey-Preview.html`.

## Vercel

Use the project root as the build root. Set the install command to `npm ci`, the build command to `npm run build` and the output directory to `dist`. Assign `aegiskeygen.vercel.app` to the production deployment. The default build needs no environment variables.

[vercel.json](../vercel.json) enables trailing slashes to match the directory URLs emitted by [the page builder](../scripts/pages.mjs). Keep the generated route directories intact. A catch-all rewrite to the home page would return the wrong metadata for direct requests.

## Search and sharing

[The page catalog](../src/app/pages.ts) defines the canonical root and social image details. Each public route has its own title, description, canonical link and Open Graph URL. The static document includes these tags before JavaScript runs. Browser navigation updates the active page's metadata.

| Resource                                                         | Expected result                                                   |
| ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| [PIN generator](https://aegiskeygen.vercel.app/generator/pin/)   | A route-specific title and matching canonical and Open Graph URLs |
| [Sitemap](https://aegiskeygen.vercel.app/sitemap.xml)            | Twelve public HTTPS URLs under the canonical root                 |
| [Robots policy](https://aegiskeygen.vercel.app/robots.txt)       | The absolute address of the canonical sitemap                     |
| [Social card](https://aegiskeygen.vercel.app/social-preview.jpg) | A 2400 by 1260 JPEG shared by Open Graph and Twitter cards        |
| `404.html`                                                       | A noindex directive and a return link to the current deployment   |

## Hosting settings

| Setting           | Purpose                                                                                                                                            |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`        | HTTPS deployment root for the 404 link and optional analytics. Defaults to the canonical root. Include the directory when serving under a subpath. |
| `AEGIS_ANALYTICS` | Set to `plausible` only if page counts are configured. The visitor must still opt in.                                                              |

Set variables in the build process. The deployment URL must omit credentials, query parameters and fragments. It does not override canonical links, social URLs or the sitemap. Keep credentials out of build variables used by the client.

### GitHub Pages

The [Pages workflow](../.github/workflows/pages.yml) runs verification on pull requests, pushes to `main` and manual runs. It sets `SITE_URL` from the repository owner and name for the Pages mount.

To publish to Pages, select **GitHub Actions** in the repository's Pages settings. Run **Verify and publish AegisKey** manually from the default branch. Only a successful manual run on that branch uploads `dist/` and starts the Pages deployment job. A push to `main` alone runs verification.

### Netlify

Use `npm run build` and publish `dist`. For a root deployment, the default return path is `/`. Set `SITE_URL` to the Netlify site's HTTPS root if that deployment needs its own analytics origin. Keep directory indexes and the generated 404 page available.

## Check a deployment

1. Open the overview, then load a nested generator directly in a new tab. Refresh and confirm that the stylesheet, icons and controls load.
2. Inspect the original page source and compare it with the document after client-side navigation. Confirm the public links listed above.
3. Request a missing URL. Check the HTTP 404 status and follow **Return to AegisKey**.
4. Check theme selection, masked results and a checker sample. Use intercepted requests when testing contact or analytics behavior.

If a deployment breaks a direct link, inspect the published directory tree, trailing slash behavior and any host rewrites first. To roll back, redeploy the last verified source revision or restore its static output. Repeat the direct-link and metadata checks.
