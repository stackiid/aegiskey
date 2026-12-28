# Testing and quality assurance

The foundation gate exercises a production build with a local static server mounted at /project/. Missing files are real 404s. The test server has no SPA rewrite, so a passing deep-link reload checks directory routing and legacy hash links under a project subdirectory.

| Layer                                | Scope                                                                                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Vitest                               | Entropy arithmetic, invalid values, storage allowlist and blocked storage                                      |
| React Testing Library and user-event | Empty pools, correction of invalid inputs and stale-result removal                                             |
| Security regression checks           | Forbidden sinks, local entry assets, memory-only settings and network inactivity during local generation       |
| Playwright                           | Navigation, back and refresh, keyboard focus and dialog dismissal, validation, preferences and viewport widths |
| axe-core                             | WCAG A and AA automated rules on each registered route and the 404 page in light and dark themes               |

## Running the checks

Use Node 24 and npm ci. Run npm run typecheck, npm run lint, npm run format:check, npm test, npm run test:coverage, npm run audit and npm run build. Install a Chromium binary with npx playwright install chromium then run npm run test:e2e. CHROMIUM_PATH can point to an installed compatible executable. Browser tests use the existing production build.

A production budget for this foundation is 120 KiB gzip of JavaScript, 12 KiB gzip of CSS and 35 KiB of first-view fonts. The checker loads its static dictionary module separately. Avoid third-party font or script requests. Package growth and improved functionality require an explicit budget review.

Check keyboard workflows, modal focus, response to system theme changes and denial of storage. Inspect mobile and desktop rendering as well as automated overflow assertions. Browser automation and axe rules do not establish screen-reader or cross-browser conformance. Firefox, WebKit, assistive-technology sessions, deployed HTTPS behavior and provider-specific checks are release gates.

The character tests use deterministic byte sources for boundary cases and native Web Crypto for repeated constraint checks. The browser test loads the isolated engines through the local development server. It returns only a boolean to the test runner. A failed API refresh, invalid word pool, unavailable secure context or clipboard refusal must never show a false success. Do not record secrets in fixtures, screenshots or failure output.

## Animation and character regressions

**tests/e2e/motion.spec.ts** checks actual CSS events, rapid keyboard changes, the final dial position, dialog and route focus, history, mobile navigation and theme changes. It exercises reduced motion at load and while the dial is moving. It also checks that the exclusion switch and group counts reset when the user returns to a generator. It verifies theme-button motion and the reduced-motion path.

**tests/unit/character.test.ts** covers the limits of both generators, filtered pools, capitalization, literal punctuation, exact group constraints, secure-source failures and probability estimates. One deterministic test enumerates the 18 possible draw and shuffle paths for a three-position example. The 12 distinct outputs have different frequencies. The most frequent output probability provides an independent check of the min-entropy calculation.

## Passphrase and refresh checks

- **passphrase.test.ts** checks invalid counts and values, drawing with replacement, case changes, separators, end and gap additions, output lengths, entropy and secure-source failures.
- **wordlist.test.ts** checks the pinned local data, request privacy, byte and count bounds, UTF-8, JSON, eligibility, duplicate handling and worker cleanup.
- **refresh.test.ts** covers invalid, canceled and failed requests, concurrent refreshes, the seventh-use boundary, expiry, timeout, backoff and recovery with a controlled clock.
- **wordlist.spec.ts** uses browser Web Crypto and a real worker with intercepted HTTP responses. The tests check valid 100,000-entry input, offline fallback, malformed data, undersized batches and the passphrase controls at 320px. No generated value is returned to the test runner.
- The standalone preview uses no external vocabulary connection. Keep release verification of the actual provider separate from routine automated tests.

## Strength checks

- **tests/unit/strength.test.ts** exercises both sides of every band, monotonicity, invalid numbers, character classes, word and keyboard matches, dates, repetition, empty and oversized entries, Unicode and generic failures.
- **tests/integration/strength.test.tsx** uses a controlled worker and clock to test composition, debounce, replacement, stale replies, timeout, retry, clear, unmount and worker failures.
- **tests/e2e/strength.spec.ts** uses the built client and real worker for offline checks, six levels, color distinctions, motion, masking, navigation, Clear, print and privacy checks. It also simulates worker startup failure. Synthetic entries are constructed inside the browser. Test assertions return aggregate information. Traces, video and screenshots are disabled for that suite.
- For the single-file preview, open the local file offline. Generate each of the four formats, then select Strength checker. Verify all six levels with synthetic samples, edit and clear, and check for unexpected browser requests or errors. Use the empty state for visual inspection captures.
- The first-view script, CSS and font remain inside their budgets. The separate checker module is about 854 kB gzip, dominated by the dictionaries. Vite's 500 kB chunk warning applies to this intentional lazy import. The HTML preview includes the same data up front. Recheck first-use cost on low-memory devices before release.

## Generator integration

**tests/integration/generation.test.tsx** verifies atomic batch failure, editing rules, canceling a pending request, clipboard race handling, Unicode sets, PIN limits, offline word generation and failure without secure randomness. **tests/e2e/generators.spec.ts** drives the production UI, including the quick generator, all four routes, 20-result batches, required groups, custom lengths, repeat constraints and maximum-size passphrases. The suite checks print suppression, storage, requests, copy denial, explicit plaintext confirmation, cancellation and fallback. The download test uses deterministic synthetic digits and deletes the temporary file.

The routing regression changes tools and immediately goes Back. A second regression changes routes twice in one browser task while the checker is revealed. Neither is allowed to restore private content. Browser tests intercept provider requests and do not require a live external service.

## Interface and delivery checks

**tests/e2e/interface.spec.ts** exercises same-route links, sticky navigation, focus, custom menus, a scrolled batch of 18, the lock drawing, guide jumps and contact success, failures, duplicate events and offline drafts. It intercepts the provider with synthetic data. The foundation suite checks all twelve routes and the unknown route, including automated accessibility checks, under a project prefix. The release test verifies that the only allowed application connection matches the configured form action, if any.

**tests/unit/contact.test.ts** verifies validation, endpoint rejection, the field allowlist and status interpretation. **tests/integration/interface.test.tsx** covers keyboard navigation, timed feedback, draft disposal and the guide index. Verify delivery to the actual inbox separately after the owner configures the public form.

## Release checks in 5.3

Run `npm run check:release` after a production build. It verifies page titles, descriptions, static links, icons, share image, default asset budgets, crawler files and the hashed startup code. A build with `SITE_URL` also checks the sitemap. Run `npm run check:secrets` from the repository root. Run `npm run check:speed` with Chromium and port 4187 available, separately from the browser suite. The benchmark records five fresh contexts at each viewport and reports median load, paint and layout shift. Production measurements depend on the host and device.

**tests/e2e/launch.spec.ts** verifies the server 404, direct entry pages, asset references, internal links, preference changes and analytics safeguards. The configured event destination and the Formspree submission tests use intercepted requests. See [the release checklist](../LAUNCH-CHECKLIST.md) for scope and limitations.

**tests/e2e/loading.spec.ts** holds and fails the main CSS and JavaScript requests independently, checks that the shield remains centered while its ring rotates and exercises the reload path. It also tests cancellation, reduced motion, mobile reversal, keyboard focus, the configured form and the portfolio link. Test submissions are intercepted in the browser.
