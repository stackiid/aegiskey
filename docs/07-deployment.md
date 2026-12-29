# Deployment and maintenance

[README](../README.md) · [Testing](06-testing.md) · [Privacy and support](05-privacy-and-support.md)

## Choose the correct output

| Output                          | Intended use                                                       |
| ------------------------------- | ------------------------------------------------------------------ |
| Source tree                     | Repository contents for development and repeatable builds          |
| `dist/`                         | Static website for a web server                                    |
| `release/AegisKey-Preview.html` | Self-contained local demonstration with external services disabled |

The archive includes a portable build with relative links. GitHub Actions generates the final public URLs when it rebuilds the project. A portable build without `SITE_URL` deliberately omits the sitemap. Do not upload the entire source archive as a public web root.

## Preview a project URL locally

With Node.js 24.x installed and a populated `dist/` directory, run the included local server.

```sh
node tests/serve-build.mjs
```

Open [the local project site](http://127.0.0.1:4187/project/). Reload [the PIN generator](http://127.0.0.1:4187/project/generator/pin/) directly. Confirm that the icons, fonts and controls load. Stop this server before running Playwright or the speed check. If `dist/` is missing, run `npm ci` and `npm run preview:export` first.

## Publish the project repository

1. Put the contents of the extracted `AegisKey` directory at the root of the `project` repository. Keep the [workflow](../.github/workflows/pages.yml), lockfile, configuration, source, public assets, scripts and tests. Leave generated directories and installed dependencies out of the commit.
2. In the repository's **Settings > Pages**, choose **GitHub Actions** as the build and deployment source. Check that the default branch contains the workflow.
3. Leave `AEGIS_ANALYTICS` unset unless you have configured Plausible and reviewed the [privacy settings](05-privacy-and-support.md). Confirm the public contact destination, recipient and spam filtering.
4. Open **Actions > Verify and publish AegisKey**. Select **Run workflow** and choose the default branch.
5. Inspect the verification job and its release checks. The workflow uploads only `dist/` after verification passes on a manual default-branch run. Review any environment approval required by the repository. Use the published address shown by the deployment job.

Pull requests and pushes to `main` trigger verification. The separate deployment job receives Pages write and identity-token permissions. A verification-only run leaves the current deployment unchanged.

## Public URL and indexing

The workflow derives the HTTPS base from the repository owner and name. With `project` as the repository name, the site path is `/project/`. For a custom domain or another mount path, update `SITE_URL` in the build step to the exact public HTTPS root. It must contain no credentials, query or fragment. Make the same change in the analytics configuration if enabled.

The static builder generates directory documents for all twelve public routes. Each has its own title, description, canonical link and social metadata. The hosted build uses absolute addresses for the sitemap and social image. A shared host can serve the project's `robots.txt` under the project path, but site-wide crawler rules belong at the origin root. Coordinate that file with the owner of the root site if needed.

## Launch checklist

- [ ] Confirm the deployed commit and open the site in a clean browser profile.
- [ ] Enable **Enforce HTTPS** in Pages settings when available. Verify the certificate and HTTP redirect at the host. The in-page upgrade runs only after a document reaches the browser.
- [ ] Reload a generator and the checker directly. Request a missing page and confirm HTTP 404 plus a working return link.
- [ ] Inspect the source for canonical links, titles, social text and absolute image URLs. Open the 1200 by 630 image and check the new wording. Refresh cached link previews where supported.
- [ ] Fetch the sitemap, verify all twelve entries and check the favicon and manifest.
- [ ] Test both themes, the menu, long dropdowns, result scrolling, keyboard access and reduced motion on a phone and desktop.
- [ ] Review public support details, policy text and third-party notices. With permission, submit one clearly marked, non-sensitive test message. Confirm receipt in the intended inbox and check the reply path.
- [ ] If analytics are enabled, verify consent and revocation before relying on the counts. Measure actual public loading time on a mobile connection.

## Rollback and routine updates

Record the last known working commit and deployment URL. If a release fails, revert the offending change through the normal review process, verify the restored default branch and run the publication workflow again. Check deep links, startup and the affected feature after rollback.

Review dependency advisories, action revisions, provider settings and public links regularly. When rotating a form destination, rebuild so the content security policy matches. Keep the bundled notices with every public build and record user-visible changes in the [changelog](../CHANGELOG.md).
