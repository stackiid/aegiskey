# AegisKey

A local-first password toolkit in development. This checkpoint includes a working educational planner for character passwords, passphrases, numeric PINs and custom alphabets. Adjust length and eligible choices to see how the theoretical search space changes. The interface deliberately keeps real credentials out of these models.

## Open the preview

Open **release/AegisKey-Preview.html** directly in a modern browser. It contains the built app, font, icons and license notices in one file. To regenerate it from source, run `npm run preview:export`. The standalone copy keeps the production restriction on network connections.

## Try the animated planner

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
- **src/pages** implements the overview, four format routes, comparison, security, privacy, terms, support, checker introduction and 404.
- **src/core** contains the shared alphabet and the independently tested sampling, PIN, character and custom generator modules.
- **src/features** contains the model and the narrow preference API.
- **src/components** and **src/styles** contain shared presentation and native-control styling.
- **public/notices** carries acknowledgements for the bundled local assets and code.
- **tests** contains unit, integration, privacy and built-site browser tests.
- **docs** contains the seven project specifications. Start with **01-PRODUCT-REQUIREMENTS.md** for milestone boundaries, or **06-TESTING-AND-QUALITY-ASSURANCE.md** for verification.
- **CHANGELOG.md** records what was implemented, checked and deferred.

## Release status

The project owner has not supplied a GitHub repository URL, license decision or Formspree recipient. The in-app checker and contact routes explain current availability. No public deployment or production approval has taken place.

Version 0.2.0 is a Phase 2 checkpoint. The planner shares the alphabet definitions and filtering rules with the character engine. The browser interface does not generate or check secrets. Passphrase generation, wordlist management, offline strength analysis and engine review remain open. See **docs/04-SECURITY-AND-THREAT-MODEL.md** for the difference between the planner's independent-choice model and constrained generation.
