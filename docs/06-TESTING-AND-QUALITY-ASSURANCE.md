# Testing and quality assurance

The foundation gate exercises a production build with a local static server mounted at /aegiskey/. Missing files are real 404s. The test server has no SPA rewrite, so a passing deep-link reload demonstrates that fragment routing works for a project subdirectory.

| Layer                                | Scope                                                                                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Vitest                               | Entropy arithmetic, invalid values, storage allowlist and blocked storage                                      |
| React Testing Library and user-event | Empty pools, correction of invalid inputs and stale-result removal                                             |
| Security regression checks           | Forbidden sinks, local entry assets, memory-only settings and network inactivity during planner use            |
| Playwright                           | Navigation, back and refresh, keyboard focus and dialog dismissal, validation, preferences and viewport widths |
| axe-core                             | WCAG A and AA automated rules on each registered route and the 404 page in light and dark themes               |

## Running the checks

Use Node 24 and npm ci. Run npm run typecheck, npm run lint, npm run format:check, npm test, npm run test:coverage, npm run audit and npm run build. Install a Chromium binary with npx playwright install chromium then run npm run test:e2e. CHROMIUM_PATH can point to an installed compatible executable. Browser tests use the existing production build.

A production budget for this foundation is 120 KiB gzip of JavaScript, 12 KiB gzip of CSS and 35 KiB of first-view fonts. The engine phase must measure and lazy-load larger dictionaries. Avoid third-party font or script requests. Package growth and improved functionality require an explicit budget review.

Check keyboard workflows, modal focus, response to system theme changes and denial of storage. Inspect mobile and desktop rendering as well as automated overflow assertions. Browser automation and axe rules do not establish screen-reader or cross-browser conformance. Firefox, WebKit, assistive-technology sessions, deployed HTTPS behavior and provider-specific checks are release gates.

Later add property-oriented tests for constrained generation, mock only the random byte source in deterministic boundary tests, and verify the public secure path separately. A failed API refresh, invalid word pool, unavailable secure context or clipboard refusal must never show a false success. Do not record secrets in fixtures, screenshots or failure output.
