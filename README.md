# AegisKey

AegisKey 5.3 creates character passwords, passphrases, numeric PINs and custom passwords in the browser. A separate checker estimates the strength of a sample. No account or service credentials are needed.

Start with [LAUNCH-CHECKLIST.md](./LAUNCH-CHECKLIST.md) for the release results, GitHub Pages path, privacy settings, deployment and remaining owner decisions.

## Open the preview

Open **release/AegisKey-Preview.html** directly in a modern browser. It contains the built app, font, icons and license notices in one file. To regenerate it from source, run `npm run preview:export`. The standalone copy blocks network connections from the app.

## Contact and GitHub Pages

The hosted contact form is configured for `https://formspree.io/f/mnpvdnvd`. It sends a message only after the visitor submits a valid form. The offline preview keeps draft review and copying local. [FORMSPREE.md](./FORMSPREE.md) covers recipient verification and testing.

The contact page links to [iubaidahmad303@gmail.com](mailto:iubaidahmad303@gmail.com) and the [developer portfolio](https://stackiid.github.io/portfolio/). The portfolio also appears in the footer. Edit these two public links in **src/app/contactDetails.ts**.

The workflow in **.github/workflows/pages.yml** verifies pull requests, pushes to main and manual runs. To publish, enable GitHub Actions in Pages settings and run **Verify and publish AegisKey** manually on the default branch. Only **dist** is deployed. Use the contents of the AegisKey directory as the root of the **project** repository, including the dotfiles. GitHub provides the account name at build time. The workflow assembles the public address as `https://<owner>.github.io/project/`.

## Preview motion

Below 850 px, open the menu and choose a page or tap the menu button again. The panel and menu icon animate both ways. Escape returns focus to the trigger. When the system requests reduced motion, controls go directly to their final state.

On a fresh load, inline artwork can draw before the initial script or stylesheet arrives. The rings rotate around the shield until the first page is ready. Later, slow downloads of the support or checker page can show the same indicator. Loading follows the real requests, so the standalone preview or a warm cache may show it very briefly. To inspect it in development, serve the static build and reload with network throttling in browser developer tools. There is no artificial minimum wait.

## Generate a result

On the overview, adjust **Password length** and click **Generate password** to draw from 62 letters and digits. For more choices, open **Generators** and choose a tool. The four tabs let you switch directly between tools. Each page has a live estimate and a separate result panel.

| Tool               | Set the rules                                                                            | What the engine does                                                                                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Character password | 1 to 74 characters, letter groups, digits, symbols, exclusions and required groups       | By default it draws a capital first, then lowercase letters or digits. Turn off **Capitalize first letter** for mixed case. **Include every selected group** guarantees coverage.                      |
| Passphrase         | 1 to 20 words, case, separator, repeated words, extra digits and symbols                 | Draws from 7,772 built-in words by default. Choose up to four digits and four symbols per addition, at the end, in one random gap or in every gap. The result reports words and characters separately. |
| Numeric PIN        | 1 to 64 digits, optional bans on adjacent repeats or an all-identical result             | Keeps leading zeroes. Generate at least two digits when banning all-identical results.                                                                                                                 |
| Custom password    | 1 to 128 positions, literal allowed and excluded characters, presets and required groups | Normalizes and deduplicates the alphabet before drawing. Exclusions take priority. A pattern such as `[a-z]` supplies five literal characters.                                                         |

Select **Quantity** from 1 to 20 and click **Generate**. **Show** reveals the current output. **Copy** works while masked. **Generate again** replaces the previous batch. Editing a rule or switching tools clears prior output. At zero length or with incompatible settings, the action stays disabled and explains why.

**Clear** removes the app's current results. It cannot undo a clipboard write or delete a downloaded file. **Save .txt** offers a separate confirmation because the file is readable plain text. Keep results private.

The standalone HTML contains everything needed for all four tools. The served build also offers an optional **Refresh online when generating** wordlist. This makes a fixed request to Random Word API for vocabulary only. The service can observe network metadata. The app validates the response, selects words locally, refreshes after seven results and falls back to the built-in list on failure. No generator sends results or settings to the provider.

## Try the strength checker

Open **Strength checker** in the navigation. On a phone, open the menu first. Enter a made-up sample and try repeating a short group of letters. Compare the estimate with a longer set of unrelated words. **Show** reveals the entry. **Clear** discards the entry and report, hides the field contents again and returns focus to it. Use samples throughout this development preview.

The six levels describe estimated guessability. The checker can miss patterns in other languages and cannot detect reuse or an account breach. It never reports an exact crack time or a measured entropy for human input. Both the app and the single-file preview run the estimator on your device. The hosted build loads its static dictionary bundle when the checker opens.

## Open the included build

Extract the archive and run this command inside the AegisKey directory.

```sh
node tests/serve-build.mjs
```

With Node 24 running, open [the local project site](http://127.0.0.1:4187/project/). Stop this server before running the browser or speed tests. The built site includes its font and icons and can be served without installing npm packages.

## Develop

Use Node 24 and npm 11. Run the following commands in the project directory.

```sh
npm ci
npm run dev
```

Use the local URL printed by Vite. Development and single-file builds use hash links. The static site emits 12 page directories with clean paths and still accepts older hash links. The local build needs no environment variables. GitHub supplies `SITE_URL` for absolute metadata and the sitemap. Analytics stay disabled unless the optional public repository variable `AEGIS_ANALYTICS` is set to `plausible` and the visitor opts in.

## Verify

```sh
npm run typecheck
npm run lint
npm run format:check
npm test
npm run test:coverage
npm run audit
npm run preview:export
npm run check:release
npm run check:secrets
npx playwright install chromium
npm run test:e2e
npm run check:speed
```

For an existing compatible Chromium binary, set `CHROMIUM_PATH` instead of downloading a Playwright-managed browser. The E2E harness mounts dist under /project/ on loopback. Run the build before the browser tests.

## Source map

- **src/app** handles routes, titles, focus and theme changes.
- **src/pages** implements the overview, four format routes, comparison, security, privacy, terms, support, strength checker and 404.
- **src/core** contains the shared alphabet and the independently tested sampling, PIN, character, custom and passphrase modules. **src/core/wordlist** contains the offline vocabulary and refresh service. **src/core/strength** holds the estimator adapter, worker and display thresholds.
- **src/features** contains the checker session, generator settings and preference API. **src/features/generators/ResultPanel.tsx** manages masking, batches, cancellation, copying, confirmed downloads and clearing.
- **src/components** and **src/styles** contain the fixed header, footer, custom select menus, notifications, forms and theme styles.
- **public/notices** carries acknowledgements for the bundled local assets and code.
- **tests** contains unit, integration, privacy and built-site browser tests.
- **docs** contains the seven project specifications. Start with **01-PRODUCT-REQUIREMENTS.md** for milestone boundaries, or **06-TESTING-AND-QUALITY-ASSURANCE.md** for verification.
- **CHANGELOG.md** records what was implemented, checked and deferred.

## Release status

Version 5.3 uses package version 5.3.0. It includes a Pages workflow and a tested contact flow. The public form action is configured. Confirm the delivery inbox in Formspree. Review site ownership, data retention and licensing before publishing. No external deployment, live provider receipt or independent security review has been performed.

## Running the strength checks

Run these after installing dependencies. The browser suite uses the production build. The standalone preview also supports offline testing by opening the HTML file directly.

```sh
npm test -- tests/unit/strength.test.ts tests/integration/strength.test.tsx tests/unit/source-policy.test.ts
npm run preview:export
npm run test:e2e -- strength.spec.ts
```

See **docs/02-TECHNICAL-ARCHITECTURE.md** for the display bands and **docs/04-SECURITY-AND-THREAT-MODEL.md** for the review and limitations. Code and dictionary notices are in **public/notices/strength.txt**.

## Running the passphrase checks

The following focused checks exercise the real UI and individual engines. Browser tests use controlled vocabulary responses and require no provider credentials.

```sh
npm test -- tests/unit/passphrase.test.ts tests/unit/wordlist.test.ts tests/unit/refresh.test.ts tests/integration/planner.test.tsx tests/integration/generation.test.tsx
npm run test:e2e -- wordlist.spec.ts generators.spec.ts
```

**docs/02-TECHNICAL-ARCHITECTURE.md** describes the in-memory service and the offline-only path. See **docs/04-SECURITY-AND-THREAT-MODEL.md** for the probability model and trust boundaries. The filtered wordlist is committed as source data. Its attribution and license link are in **public/notices/wordlist.txt**.
