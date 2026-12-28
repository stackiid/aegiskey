# Development record

## 5.3 | 13 December 2026

- Connected the hosted form to the supplied public Formspree endpoint. Added a direct email link on Contact and Privacy, and linked the developer portfolio from Contact and the footer.
- Kept the header mounted through navigation so mobile links can slide closed. Added a reversible hamburger transition, staggered links, a dimmed background and explicit keyboard handling.
- Added the centered shield loader with rotating rings and a retry action. Its visuals are embedded in the HTML, so the loader can display even when CSS or JavaScript is still downloading. The first page clears it on readiness. Later slow page imports can reuse it.
- Removed release labels and internal preference key names from the interface. Existing choices are still read from the same storage keys.
- Added browser tests for slow and failed startup requests, retry, interrupted navigation, reduced motion, provider submission and public links. The tests intercept all contact submissions.

## 5.2 | 13 December 2026

- Added a shield and keyhole SVG, five PNG icon sizes, a web manifest and a compressed 1200 × 630 social preview.
- Added a 760 ms theme reveal with a fallback, reduced motion and saved preference handling before first paint. The home page emphasizes Generate password.
- Updated privacy and terms pages. Added reversible privacy choices, optional consent-based Plausible counts, a strict provider allowlist and a startup HTTPS upgrade for public hosts.
- Added 12 crawlable directory pages, per-page metadata, social tags, a server 404, robots.txt and hosted sitemap generation. Previous hash bookmarks still work.
- Split the checker UI and styles out of the home bundle. Added release, speed, secret-pattern, direct-link, consent and spam-trap checks. See [LAUNCH-CHECKLIST.md](./LAUNCH-CHECKLIST.md) for the measured release results and the remaining host settings.

## 5.1 | 12 December 2026

### Interface and contact

The requested public version is 5.1. The npm package and lockfile record 5.1.0. This update builds on 0.5.0 and leaves the four generation engines unchanged.

- **src/components/Select.tsx** and **src/styles/choices.css** replace browser menus on every generator, the passphrase options and contact topics. A popup follows its control and adjusts to the viewport. Selection, keyboard focus, long labels, disabled choices and nested scrollbars share both themes.
- **src/components/Layout.tsx**, **Article.tsx**, **Icon.tsx**, **Dial.tsx**, **src/app/router.ts** and **src/styles/polish.css** add a fixed responsive header, a complete footer, section navigation, a padded lock silhouette and reliable same-page navigation. Updated the controls, generators, motion, passphrase and site styles.
- **src/components/Notifications.tsx**, the result panel and the strength checker use fixed messages for success, errors and clear actions. No private text enters notifications. The app clears notices on navigation.
- **src/pages/Contact.tsx**, **src/features/contact.ts** and **src/styles/support.css** add support topics, accessible validation, a reply preference, draft review, an explicit submission, a time limit and recovery from failed requests. The contact action also selects the exact allowed endpoint in **vite.config.ts**. The standalone exporter always blocks delivery. Updated **src/app/App.tsx**, **scripts/standalone.mjs**, **tsconfig.json**, **index.html**, privacy, terms and security copy.
- **.github/workflows/pages.yml** verifies changes and provides an explicit GitHub Pages publish step. **FORMSPREE.md** documents the one-line change and launch steps. Updated the README and seven project specifications. Added interface and contact tests and migrated the existing interaction checks to visible listbox options.

### Verification

Ran type checking, lint, formatting, Vitest coverage, the dependency audit, production and standalone exports, and Playwright. 145 unit and integration tests passed. Vitest reported 89.3% line coverage. All 55 Chromium checks passed, including the four generators, route refreshes under a project prefix, input validation, both themes and automated accessibility checks. The audit reported no known vulnerabilities.

Reviewed desktop and phone layouts, including the 18-result example. The hosted entry script and stylesheet remain within the 120 KiB and 12 KiB gzip budgets. The hosted form loads on demand. The separately loaded checker dictionaries still trigger a Vite size warning.

A second checkout with a test action was built and exercised against an intercepted Formspree response. This confirms client behavior only. The form owner still needs to set the recipient, verify a real delivery and publish the selected repository. GitHub-hosted execution, Firefox, WebKit and independent security and legal reviews remain unverified.

## 0.5.0 | 12 December 2026

### Four working generators

The 0.4.0 pages calculated estimates without calling their generation functions. This checkpoint connects all four tools and a quick generator on the overview. It uses the supplied Phase 3 archive as a reference for the path from validation to drawing to masked output. The app retains its visual design, local wordlist, Web Crypto sampler and separate strength checker.

- **src/core/engine/** updates alphabet, character, passphrase, phraseRules and pin. Settings resolve before sampling. Custom rules support up to 128 Unicode code points per result. Passphrases can avoid duplicate words and support up to four digits and four symbols per addition. A joined multiword phrase has no overall entropy estimate.
- **src/core/wordlist/** updates client, download, edition and validate.worker. A same-origin worker performs the optional vocabulary download and validation in the served build. Its only input message is a fixed command. The portable HTML always uses the approved local list.
- **src/features/generators/** adds CharacterGenerator, PinGenerator, PassphraseGenerator and ResultPanel. The batch limit is 20. Results remain masked until requested. Copy and confirmed plaintext downloads are explicit. Generation failure never publishes a partial batch.
- **src/pages/GeneratorPage.tsx** replaces FormatPlanner and PassphrasePlanner. Updated Home, Formats, About, Privacy, Security and Terms, **src/features/formats.ts**, the Explorer, Layout and ModelReading components, and site and generator styles. The custom list and real word source replace the numeric hypothetical inputs.
- **src/app/App.tsx** and **router.ts** remount private views on every route visit. This fixes a reproduced case where rapid Back navigation could leave an earlier result visible.
- **src/main.tsx** and **src/app/useTheme.ts** apply the saved or system theme before rendering. The motion, passphrase and generator styles switch text and backgrounds together to preserve contrast. The theme icon still rotates when motion is enabled.
- Updated **index.html**, **vite.config.ts**, **scripts/standalone.mjs**, **package.json**, **package-lock.json**, **public/notices/**, **README.md**, the seven numbered specifications and this record. The reference MIT notice is retained. No runtime package was added.
- Extended the character, passphrase and wordlist unit suites, planner and generation integration suites, and engine, foundation, generators, motion, strength and wordlist browser suites.

### Verification and limitations

Ran `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, `npm run test:coverage`, `npm run audit -- --fetch-retries=1 --fetch-timeout=12000`, `npm run preview:export` and `CHROMIUM_PATH=/tmp/chromium npm run test:e2e`. The build step runs inside the exporter. All 132 unit and integration tests and 49 Chromium tests passed. Vitest V8 line coverage reached 82.13% before browser tests. The dependency audit reported zero known vulnerabilities. The navigation and focus regressions also passed three consecutive runs.

The standalone HTML was opened directly in offline Chromium. The quick generator, four tools and checker worked without HTTP requests. Widths from 320px through 1440px were checked. The hosted browser tests used intercepted provider responses for success, refresh, cancellation, malformed data and local fallback. These tests do not verify a public origin or provider availability. The checker dictionary bundle still triggers the known Vite size warning. An explicit .txt download is unencrypted.

This is a development checkpoint. No public deployment or independent security approval is claimed. Next, verify the standalone and hosted generator flows on Firefox and WebKit, including clipboard permission denial and text export. Complete independent review and provider checks before public release.

## 0.4.0 | 12 December 2026

### Offline strength checker

- **src/core/strength/model.ts**, **analyze.ts** and **strength.worker.ts** implement the six display bands and a local estimator. The worker returns the level, character count and category and pattern labels. The app discards raw matches and reports no precise crack time. The checker rejects entries above 256 UTF-16 units without scoring a prefix.
- **src/features/checker.ts** and **src/pages/Strength.tsx** handle delayed analysis, stale events, worker failure and timeout, Show, Hide, Clear, safe disposal and suggestions. **src/styles/strength.css** and **site.css** provide an animated, labeled six-part meter, reduced motion and narrow layouts.
- **src/components/Layout.tsx**, **src/pages/Home.tsx**, **About.tsx**, **Privacy.tsx**, **Security.tsx**, **Terms.tsx** and **index.html** update navigation, privacy explanations and the estimation method.
- **package.json**, **package-lock.json**, **vite.config.ts**, **scripts/standalone.mjs**, **public/notices/README.txt** and **strength.txt** pin dependencies and package the worker, policies and attributions. The site loads dictionaries on opening the checker. The offline HTML carries its own copy.
- **tests/unit/strength.test.ts**, **tests/unit/source-policy.test.ts**, **tests/integration/strength.test.tsx**, **tests/e2e/strength.spec.ts** and **tests/e2e/foundation.spec.ts** cover real estimates, failure paths, privacy, accessibility and motion. Updated **README.md**, specifications **01** through **07** and this development record.

### Verification and handoff

Ran `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, `npm run test:coverage`, `npm run audit -- --fetch-retries=1`, `npm run preview:export` and `CHROMIUM_PATH=/tmp/chromium npm run test:e2e`. The exporter also runs the production build. All 121 unit and integration tests and 33 Chromium checks passed. V8 line coverage was 84.11% across src before browser tests. The dependency audit reported zero known vulnerabilities. Light and dark automated accessibility checks included empty and populated checker views. A separate offline Chromium run opened the single-file preview, checked widths from 320px to 1440px, reached all six stages and observed no HTTP requests or page errors.

The common and English dictionaries may miss unfamiliar words or personal references. The separate worker module triggers Vite's large-chunk warning at about 854 kB gzip. The initial app script is about 87 kB gzip. Independent security review, licensing sign-off, other browsers and assistive-technology checks remain open. No public deployment took place.

The next task is a Phase 2 engine review. Trace each randomness, validation and worker boundary and verify how failures discard pending results. Record findings and resolve blockers before integrating the generator interfaces.

## 0.3.0 | 12 December 2026

### Passphrases and vocabulary

- Added **src/core/engine/passphrase.ts** and **phraseRules.ts**. The assembly code draws 1 to 20 words with replacement and handles three case policies, one fixed separator and optional independent digits and symbols. It measures entropy using the actual pool size. The shared Web Crypto guard runs before a service request.
- Added **src/core/wordlist/** with a filtered local edition, bounded HTTP reader, validation worker and shared refresh service. The service retires a batch after seven successful results, deduplicates concurrent downloads and supports cancellation, timeout and local fallback with bounded backoff. A local-only function is available independently.
- Added **scripts/prepare-wordlist.mjs**, source attribution and digest checks. A live 100,000-entry response yielded 4,288 approved words. A separate browser check replayed that response through the compiled worker and verified the timeout path with the 7,772-word local list. The raw response is excluded from the project.
- Added **PassphrasePlanner**, **ModelReading** and passphrase styles. The pattern, length range and bit contributions update as options change. Long patterns summarize middle positions. The educational UI has no secret output and makes no vocabulary requests. The source modules handle generation separately.
- Updated README and specifications 01 through 06. Added unit suites for the assembler, refresh logic and wordlist, integration coverage for planner changes and a browser suite for the worker and public planner. No dependency changes.

### Verification and handoff

Ran `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, `npm run test:coverage`, `npm run audit`, `npm run preview:export` and `CHROMIUM_PATH=/tmp/chromium npm run test:e2e`. The export includes the production build. All 104 unit and integration checks and 27 Chromium checks passed. V8 line coverage across src reached 81.32% without browser tests. The dependency audit reported zero known vulnerabilities. The preview was exercised offline from 320px to 1440px. Both themes passed automated accessibility checks.

The next Phase 2 task is to review an offline strength estimator and its dictionaries for licensing, maintenance, size and security, then test six-stage mapping. The project still needs provider approval for production usage, origin and browser verification, engine review and Phase 3 integration. No public deployment took place.

## 0.2.0 | 12 December 2026

### Animated planner and Phase 2 character engines

- Added a one-time lock animation, length sweep and moving pointer in **src/components/Dial.tsx**. Updated Explorer, Range, Layout, useTheme, About and FormatPlanner to keep interactions immediate. The animated distribution and labeled counts show the effect of deselecting groups and excluding six similar characters.
- Added **src/styles/motion.css** and updated site and control styles. Page text now slides at full opacity after an early accessibility scan caught low contrast during the original fade. Interruptible transitions let rapid slider input take over during the opening sweep. Reduced motion works at load and when changed while the page is open.
- Moved shared group data from **src/features/formats.ts** to **src/core/engine/alphabet.ts**. Added standalone character and custom generators in **src/core/engine/character.ts**. Both use the existing bounded Web Crypto sampler. The engine returns min-entropy based on the actual policy. The public planner uses the independent-choice formula and has no generator or credential input.
- Updated README, specifications 01 to 04 and 06, and the package version. No application dependencies changed.

### Checks and next work

The tests in **tests/unit/character.test.ts**, **tests/integration/planner.test.tsx**, **tests/e2e/engine.spec.ts** and **tests/e2e/motion.spec.ts** cover constraints, actual browser randomness, planner behavior and motion. The full run passed 66 Vitest checks and 22 Playwright checks in Chromium 158. The checks include automated accessibility scans of every registered route and the unknown page in both themes. V8 measured 68.18% line coverage across src, excluding browser tests.

Commands run include `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, `npm run test:coverage`, `npm run audit`, `npm run preview:export` and `CHROMIUM_PATH=/tmp/chromium npm run test:e2e`. The export builds the production site first. npm audit reported zero known vulnerabilities during this run. The preview was also exercised offline, including navigation and invalidation.

The next Phase 2 task is a passphrase assembler with a validated in-memory vocabulary. Test word count, capitalization, separators and extra characters independently before integrating vocabulary refresh. Wordlist provenance, offline strength estimation, independent review and cross-browser verification remain open. No public deployment took place.

## 0.1.0 | 11 December 2026

### Foundation cycle

The initial workspace held the development brief and no application code, manifests, Git remote or deployment configuration. Node 24.24.0 and npm 11.21.3 were present. The installed stack is React and React DOM 19.3.1, TypeScript 6.0.3, Vite 8.4.2, Tailwind 4.3.5, OxLint 1.97.0 and Prettier 3.10.2. The lockfile records every package and integrity hash.

**Implemented.** Created the package and tooling configurations, entry HTML, favicon and local license assets. Added the shared shell, hash router, responsive navigation, keyboard-operable dialog, privacy notice, system/explicit themes, formula and four interactive format planners. Added dedicated information pages and the seven numbered documents. The application has no contact endpoint and requests no external font, analytics or word service. A build-only content policy explicitly disallows application connections and form submissions in this checkpoint.

**Design decisions.** A single typed planner renders four public format routes with independent settings. The hero instrument uses a 1 to 32-character educational model. The dedicated models use the full specified ranges and invalidate zero. A hypothetical list size of 2,048 is clearly labeled on the passphrase model. No inference about actual wordlist entropy or a human-chosen password follows from it.

**Inspected and exercised.** Used npm ci, npm run typecheck, npm run lint, npm run format:check, npm test, npm run test:coverage, npm run audit, npm run build and npm run test:e2e. Tests live in tests/unit, tests/integration and tests/e2e. Production browser tests cover all registered routes and an unknown route under a project path, navigation and modal focus, blocked storage, memory-only model settings, analytics-free interactions and eight viewport widths. Automated accessibility checks cover both themes. Desktop and mobile screenshots were inspected during development.

**Browser environment.** The Playwright browser download endpoint rejected the download in this environment. Tests used an npm-distributed headless Chromium 158.0.8127.0 with the same Playwright suite through CHROMIUM_PATH. Firefox, Safari, real assistive technology and a deployed origin still need validation.

**Remaining product work.** Generation and checking must pass the Phase 2 engine gate before deep integration. The vocabulary source, curated fallback license, checker dependencies and provider operations require review. Public release also needs operator details, repository and license decisions, CI/CD hardening and a production verification pass.

### First engine cycle

Added src/core/crypto/random.ts and src/core/engine/pin.ts after the foundation browser gate. Wrote the failing engine tests first, then implemented secure bounded integers over positive safe bounds, selection, non-mutating Fisher-Yates and PIN generation. Added tests/unit/random.test.ts, tests/unit/pin.test.ts and tests/e2e/engine.spec.ts. The isolated real-browser check uses the native API. The planner continues to accept only model inputs.

**Next smallest task.** Implement the character engine's eligible pool, exclusions, mixed-case policy and independent draws. Test empty and contradictory settings before adding required-category selection, shuffle and the appropriate entropy treatment.

### Verification at handoff

- 44 Vitest unit, privacy and integration tests passed. An added faulty-provider test exposed a typed-array iterator exception. Indexed reads now return the intended generic failure for a detached buffer, and the regression test passes.
- 16 Playwright tests passed in Chromium 158, including a separate native Web Crypto test and automated accessibility scans of all 13 registered routes and the unknown-route view in both themes.
- TypeScript, OxLint with warnings denied, Prettier, the production build and a clean npm installation completed. npm audit reported zero known vulnerabilities in the locked dependency tree at the time of this run.
- Vite reported 79.24 kB gzipped JavaScript and 6.22 kB gzipped CSS. The self-hosted font is 24.53 kB. The single-file export was opened with network access disabled. Its calculator, links and validation worked with zero HTTP requests and no browser errors.
- Unit/integration V8 line coverage was 53.51% across src. This measurement excludes Playwright interactions with text pages and the shell. Manual assistive-technology, Firefox/WebKit and live-deployment gates remain open.
