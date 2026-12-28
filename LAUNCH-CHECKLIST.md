# AegisKey 5.3 | Launch checklist

**13 December 2026** · GitHub Pages repository **project** · Package **5.3.0**

The release passed local checks. The public deployment, host settings, provider accounts and operator policies are still yours to confirm. No website was published and no real support message or analytics event was sent during testing.

## Publish from the project repository

1. Extract **AegisKey-5.3.zip**. Put the **contents** of the AegisKey folder at the root of the repository named **project**. Include the workflow under **.github/workflows/pages.yml**. The workflow builds **dist** from source.
2. The hosted contact form is already configured for `https://formspree.io/f/mnpvdnvd`. Confirm the destination inbox and provider-side spam filtering in Formspree. The public email link is `iubaidahmad303@gmail.com`. The [developer portfolio](https://stackiid.github.io/portfolio/) appears on Contact and in the footer. See **FORMSPREE.md** in the project.
3. Review the Privacy policy and Terms and conditions pages. Confirm the operator identity, rights contact, support retention periods, applicable law, provider terms and brand rights for your use. The supplied logo reference was watermarked. The package includes a newly drawn vector based on its shield and keyhole motif. No stock license is included.
4. Optional page counts are off by default. To offer them, add your Pages hostname to Plausible. In the repository, go to **Settings → Secrets and variables → Actions → Variables**. Create the public variable `AEGIS_ANALYTICS` with value `plausible`. Do not add an API key. To disable the option, remove the variable and rebuild.
5. Push the source to the default branch. Under **Settings → Pages**, select **GitHub Actions** as the source. Open **Actions → Verify and publish AegisKey → Run workflow** and choose the default branch. The manual run publishes after successful checks. Pull requests and pushes to main run verification only.
6. Open the URL from the deployment job. Check **Settings → Pages → Enforce HTTPS**. Verify the public HTTP address redirects to HTTPS, including a nested generator page. The startup upgrade in the app is a secondary safeguard. A static ZIP cannot change GitHub’s server settings.

GitHub supplies the account name and repository name. The workflow builds the site URL as `https://<owner>.github.io/project/`. The angle brackets indicate the real account name that GitHub fills in automatically. Do not paste a placeholder URL into the app.

## What was checked

| Item                         | Result                       | Evidence or remaining work                                                                                                                                                                                                    |
| ---------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Privacy policy               | Included                     | Covers local processing, cookies and preferences, hosting, optional vocabulary, support, counts and withdrawal. Confirm the operator details.                                                                                 |
| Terms and conditions         | Included                     | Covers intended use, estimates, limits, third parties and support. Review for your jurisdiction.                                                                                                                              |
| Frontend secrets             | Checked                      | No common credential signatures found in current source, built text or available Git history. The form accepts a public endpoint. A signature scan can miss unknown formats and binary data.                                  |
| HTTPS                        | Host check pending           | Browser upgrade tested at an intercepted public origin. Confirm GitHub’s enforcement and live TLS after deployment.                                                                                                           |
| Cookie consent banner        | Tested                       | AegisKey sets no cookies. The first visit offers Essential only or Remember theme. Footer Privacy choices lets visitors change their selection. Optional counts require separate permission.                                  |
| Meta titles and descriptions | Passed                       | Twelve unique pairs in the delivered HTML, including all four generator pages.                                                                                                                                                |
| Open Graph tags              | Passed                       | Titles, descriptions, page URL, site name, type, image URL, dimensions and image descriptions. Large-image social card tags included.                                                                                         |
| Social preview               | Passed locally               | **public/social-preview.jpg**, 1200 × 630, 71,137 bytes. Verify the live card after the hostname resolves.                                                                                                                    |
| Favicon                      | Passed                       | SVG, five PNGs at 16, 32, 180, 192 and 512 pixels, Apple touch icon link and web manifest.                                                                                                                                    |
| Sitemap and robots.txt       | Hosted build tested          | Twelve absolute HTTPS URLs in the deployment build. See crawler setup below.                                                                                                                                                  |
| Image alt text               | Checked                      | Labeled home links use a decorative logo. The standalone error-page logo and shared image have accessible text.                                                                                                               |
| Compression                  | Checked                      | Optimized PNGs and JPEG, compact SVG and local WOFF2 font. Check HTTP transfer compression on the host.                                                                                                                       |
| Page load speed              | Measured locally             | See the cold-load results below. Measure the deployed site separately.                                                                                                                                                        |
| Contrast                     | Automated checks passed      | Light and dark palettes, alerts, masked results and consent dialog checked with axe-core. Check real displays and assistive technology before claiming conformance.                                                           |
| Mobile responsiveness        | Passed                       | Automated overflow checks at 320, 360, 390, 430, 768, 1024, 1280 and 1440 px. Reviewed phone, intermediate and desktop layouts.                                                                                               |
| Custom 404                   | Passed locally               | A deep missing path returns HTTP 404 and a branded recovery page. Unknown old hash links also have a recovery screen.                                                                                                         |
| Broken links                 | Passed locally               | Rendered internal links resolve to the 12 public pages. Direct loads, refresh, browser history, legacy links, icon paths and return-home actions were checked. Review external resources periodically.                        |
| Form validation              | Passed                       | Name, email, topic, subject and message checks, focus on errors, draft review and simulated delivery tested. Formspree inbox receipt is unverified.                                                                           |
| Spam protection              | Browser checks passed        | A filled hidden `_gotcha` field blocks delivery. Duplicate submissions, validation failures and provider errors are handled. Enable and test filtering at Formspree.                                                          |
| Analytics                    | Optional, tested with a mock | Page counts only on the configured HTTPS site after explicit permission. No query, fragment, referrer, form text, settings or generated values in events. Withdrawal, Do Not Track and Global Privacy Control were exercised. |
| Single clear CTA             | Passed                       | Generate password is the primary home action. Customization and format comparison use text links.                                                                                                                             |
| Theme transition             | Passed                       | A 760 ms soft diagonal transition, 460 ms fallback and immediate reduced-motion behavior. The chosen theme loads before the interface paints when permission is saved.                                                        |

## Motion checks

The startup loader uses an inline SVG of the project shield. It stays centered during simulated slow CSS and JavaScript downloads. The rings stop on failure, and the retry button recovered both failed requests. The loader clears after the first page is ready. Subsequent support or checker downloads show it only when still pending after 160 ms. On a stalled download, a retry button appears after 12 seconds without cancelling the request.

The mobile panel opens and closes with transitions. Toggling mid-transition, keyboard dismissal, selecting a route and resizing to desktop were exercised. Version labels are absent from all public pages.

## Performance and regression checks

Five fresh Chromium 158 browser contexts per viewport on a local server, with no network or CPU throttling. Values are medians for the home page. The phone result is an emulated viewport. The short observation window measures initial layout shift only.

| Viewport   | Load event | First contentful paint | Largest contentful paint | Initial layout shift |
| ---------- | ---------: | ---------------------: | -----------------------: | -------------------: |
| 1440 × 900 |   136.7 ms |                 124 ms |                   428 ms |               0.0003 |
| 390 × 844  |    95.1 ms |                  76 ms |                   228 ms |                    0 |

The initial script measured 100,218 bytes gzip, CSS 12,105 bytes gzip and the font 24,532 bytes. The strength checker loads a separate dictionary worker of about 834 KiB gzip only when opened. The offline HTML embeds these resources. Its generator and checker smoke test recorded zero HTTP requests and zero page errors.

The release checks include 145 unit and integration tests and 69 Chromium tests. A separately configured build passed the simulated provider checks. The dependency audit reported zero known vulnerabilities at the time of testing. These checks do not constitute a penetration test, legal review, full accessibility certification or field performance report. Firefox, Safari, physical devices and live provider behavior remain separate checks.

To repeat the checks with Node 24 and npm 11, use the following commands in the extracted project.

```sh
npm ci
npm run lint
npm run format:check
npm run test:coverage
npm audit
npm run preview:export
npm run check:secrets
npm run check:release
npx playwright install chromium
npm run test:e2e
npm run check:speed
```

## Crawler and live checks

The local package uses relative metadata and includes **dist/robots.txt**. The workflow provides **SITE_URL** to generate the absolute canonical and share URLs, the sitemap directive and **dist/sitemap.xml**. The local build deliberately omits an absolute sitemap when no hostname has been configured.

- Open `/project/sitemap.xml`, `/project/robots.txt`, `/project/favicon.svg` and `/project/social-preview.jpg` at your Pages origin.
- Crawlers read the rules at `https://<owner>.github.io/robots.txt`. A file inside `/project/` cannot set rules for that entire host. If you control the root site, merge a `Sitemap: https://<owner>.github.io/project/sitemap.xml` line with its existing rules, using the actual account name. Keep existing restrictions for any other projects. You can also submit the absolute sitemap URL through Search Console.
- Refresh `/project/generator/passphrase/` directly and test a missing nested path. Confirm the main button, theme and footer controls on a phone.
- Submit one harmless support test to your own configured recipient. Check both the Formspree dashboard and inbox. Keep real credentials out of the form.
- If page counts are enabled, verify that declining produces no reports and that opting in produces only public page counts in your account.

## Reference documentation

[GitHub Pages HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) · [Robots file placement](https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt) · [Sitemap submission](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Plausible events](https://plausible.io/docs/events-api) · [Formspree honeypot](https://help.formspree.io/articles/building-your-form/honeypot-spam-filtering)
