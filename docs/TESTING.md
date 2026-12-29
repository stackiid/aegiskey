# Testing

[README](../README.md) · [Contributing](../CONTRIBUTING.md) · [Deployment](DEPLOYMENT.md)

## Run the verification suite

Use Node.js 24.x and npm in the project root. Start from the committed lockfile. The browser tests read the generated site, so rebuild after source changes.

```sh
npm ci
npm run lint
npm run format:check
npm run test:coverage
npm audit --audit-level=high
npm run preview:export
npm run check:release
npm run check:secrets
npx playwright install chromium
npm run test:e2e
```

The build runs `npm run typecheck` before Vite. On Linux hosts that need the browser's system dependencies, the [workflow](../.github/workflows/pages.yml) uses `npx playwright install --with-deps chromium`. If you already have a compatible executable, set `CHROMIUM_PATH` to its full path and skip the browser download.

## Choose a focused check

| Area                    | Command                                          | What to inspect                                                                        |
| ----------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------- |
| Generation              | `npm test -- tests/unit`                         | Bounds, required groups, PIN rules, vocabulary validation and sampling failures        |
| React behavior          | `npm test -- tests/integration`                  | Planner state, result handling, input changes and checker feedback                     |
| Navigation and metadata | `npm run test:e2e -- tests/e2e/launch.spec.ts`   | Real directory routes, theme selection, sharing tags, privacy choices and 404 recovery |
| Worker behavior         | `npm run test:e2e -- tests/e2e/strength.spec.ts` | Dictionary loading, interrupted analysis and stale responses                           |
| Startup cost            | `npm run check:speed`                            | Cold loads and layout shifts in Chromium                                               |

[Vitest](../vitest.config.ts) runs the unit and integration suites under jsdom. The coverage report measures those suites. [Playwright](../playwright.config.ts) starts the built site at `127.0.0.1:4187/project/` and the development server at `127.0.0.1:4188`. Leave both ports free. The speed check uses port 4187 and must run separately.

## Inspect the outputs

[The static checker](../scripts/check-release.mjs) reads the generated documents without running React. It compares route titles and descriptions, follows local file references, verifies the startup script hashes, and checks the license, icons, social card, robots policy and sitemap.

The initial JavaScript budget is 120 KiB gzip. The initial stylesheet budget is 12 KiB gzip and the font budget is 35 KiB. The social JPEG is 2400 by 1260 pixels and must stay below 512 KiB. The large strength dictionary loads separately. A browser check verifies that opening the overview does not request it.

[The credential scan](../scripts/scan-secrets.mjs) checks text files against known patterns and includes Git history when a local `.git` directory exists. An extracted ZIP has no history. A clean scan cannot establish that every file is free of sensitive data.

## Manual checks

Use invented input and intercept external services.

1. Select text across both lines of the overview heading. Switch themes and repeat in a form field. With forced colors enabled, check that the system highlight takes precedence.
2. Use the keyboard to open a dropdown, move to the last option and press Escape. Confirm the original selection remains. Repeat with Tab to commit the highlighted option.
3. Generate several results. Copy one while hidden, cancel a text download and change the length. The old batch should disappear.
4. Disconnect the network and open `release/AegisKey-Preview.html`. Generate a passphrase, check a made-up sample and open the contact page. Confirm the form offers draft review.
5. Reload a nested generator URL. Test the browser's back button, the 404 return link and a fragment bookmark. Check titles and canonical links after navigation.
6. Review the narrow layout, keyboard focus, announcements and reduced motion with the browsers and assistive technologies your audience uses. Automated axe checks cover only part of this behavior.

## Interpret local timings

[The speed script](../scripts/speed.mjs) measures five fresh browser contexts at 1440 by 900 and five at 390 by 844. It reports median load time, first contentful paint, largest contentful paint and layout shift, plus the largest observed shift. Compare runs on the same machine. Measurements over loopback exclude public hosting and network latency.
