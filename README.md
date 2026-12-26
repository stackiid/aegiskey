# AegisKey

A local-first password toolkit in development. This checkpoint includes a local strength checker and an educational planner for character passwords, passphrases, numeric PINs and custom alphabets. Adjust length and eligible choices to see how the theoretical search space changes. The interface deliberately keeps real credentials out of these models.

## Open the preview

Open **release/AegisKey-Preview.html** directly in a modern browser. It contains the built app, font, icons and license notices in one file. To regenerate it from source, run `npm run preview:export`. The standalone copy keeps the production restriction on network connections.

## Try the strength checker

Open **Strength checker** in the navigation. On a phone, open the menu first. Enter a made-up sample and try repeating a short group of letters. Compare the estimate with a longer set of unrelated words. **Show** reveals the entry. **Clear** discards the entry and report, hides the field contents again and returns focus to it. Use samples throughout this development preview.

The six levels describe estimated guessability. The checker can miss patterns in other languages and cannot detect reuse or an account breach. It never reports an exact crack time or a measured entropy for human input. Both the app and the single-file preview run the estimator on your device. The hosted build loads its static dictionary bundle when the checker opens.

## Try the animated planner

Choose **Passphrase**. Five words from the offline list model 64.6 bits. Select **Digit** and **Symbol** to model 71.5 bits with both additions at the end. Set **Placement** to **Between every pair of words** and compare the new estimate of 92.2 bits. Changing case or the separator keeps the estimate unchanged. The colored example illustrates positions and never contains a generated secret.

Move the password length slider on the overview, then choose **Character password**. Toggle **Exclude similar characters** to see the available choices drop from 62 to 56. Add **Symbols** to bring the total to 68. At 16 positions, the estimate moves from 95.3 to 92.9 to 97.4 bits. Every number updates immediately. The dial, option controls, menu, theme and dialogs follow the device's reduced-motion preference.

## Open the included build

Extract the archive. From inside the AegisKey directory:

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173/. On Windows, use `py` if that is your Python launcher. The built site includes its font and icons and can be served without installing npm packages.

## Develop

Use Node 24 and npm 11. From the project directory:

```sh
npm ci
npm run dev
```

Use the local URL printed by Vite. The app uses hash routes with a relative base for GitHub Pages project paths. No account, service credentials or environment variables are needed for this build.

## Verify

```sh
npm run typecheck
npm run lint
npm run format:check
npm test
npm run test:coverage
npm run audit
npm run build
npx playwright install chromium
npm run test:e2e
```

For an existing compatible Chromium binary, set `CHROMIUM_PATH` instead of downloading a Playwright-managed browser. The E2E harness mounts dist under /aegiskey/ on loopback. Run the build before the browser tests.

## Source map

- **src/app** handles routes, titles, focus and theme changes.
- **src/pages** implements the overview, four format routes, comparison, security, privacy, terms, support, strength checker and 404.
- **src/core** contains the shared alphabet and the independently tested sampling, PIN, character, custom and passphrase modules. **src/core/wordlist** contains the offline vocabulary and refresh service. **src/core/strength** holds the estimator adapter, worker and display thresholds.
- **src/features** contains the checker session, planner model and preference API.
- **src/components** and **src/styles** contain shared presentation and native-control styling.
- **public/notices** carries acknowledgements for the bundled local assets and code.
- **tests** contains unit, integration, privacy and built-site browser tests.
- **docs** contains the seven project specifications. Start with **01-PRODUCT-REQUIREMENTS.md** for milestone boundaries, or **06-TESTING-AND-QUALITY-ASSURANCE.md** for verification.
- **CHANGELOG.md** records what was implemented, checked and deferred.

## Release status

The project owner has not supplied a GitHub repository URL, license decision or Formspree recipient. The contact page explains current availability. No public deployment or production approval has taken place.

Version 0.4.0 is a Phase 2 development checkpoint. The checker is available for testing. Generator engines remain separate from the planner. Independent engine review is still pending before broader integration. The preview blocks application connections and form submission.

## Running the strength checks

Run these after installing dependencies. The browser suite uses the production build. The standalone preview also supports offline testing by opening the HTML file directly.

```sh
npm test -- tests/unit/strength.test.ts tests/integration/strength.test.tsx tests/unit/source-policy.test.ts
npm run preview:export
npm run test:e2e -- strength.spec.ts
```

See **docs/02-TECHNICAL-ARCHITECTURE.md** for the display bands and **docs/04-SECURITY-AND-THREAT-MODEL.md** for the review and limitations. Code and dictionary notices are in **public/notices/strength.txt**.

## Running the passphrase checks

The passphrase functions are source modules. Use the normal test commands above, or run these focused checks after a build. The browser tests intercept provider requests and check the engine separately from the public planner. They never need service credentials.

```sh
npm test -- tests/unit/passphrase.test.ts tests/unit/wordlist.test.ts tests/unit/refresh.test.ts tests/integration/planner.test.tsx
npm run test:e2e -- wordlist.spec.ts
```

**docs/02-TECHNICAL-ARCHITECTURE.md** describes the in-memory service and the offline-only path. See **docs/04-SECURITY-AND-THREAT-MODEL.md** for the probability model and trust boundaries. The filtered wordlist is committed as source data. Its attribution and license link are in **public/notices/wordlist.txt**.
