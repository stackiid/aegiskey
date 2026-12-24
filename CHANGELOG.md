# Development record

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
