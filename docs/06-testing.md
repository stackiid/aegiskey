# Testing and release checks

[README](../README.md) · [Contributing](../CONTRIBUTING.md) · [Deployment](07-deployment.md)

## Start from a clean checkout

Run the commands from the directory containing the manifest. Use Node.js 24.x and the committed lockfile. Avoid running another copy of the app on ports 4187 or 4188. Browser and speed tests start their own servers.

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
npm run check:speed
```

The build includes the TypeScript check. For a fast iteration, use `npm run typecheck` and `npm run test:watch`. Rebuild before running browser checks against a changed production asset. On a Linux CI host that needs browser system dependencies, the workflow uses `npx playwright install --with-deps chromium`.

## Understand each check

| Check                            | Evidence to review                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Oxlint and Prettier              | Resolve warnings and inspect the diff after any automatic fixes.                                                                            |
| Vitest and Testing Library       | Review failed assertions and uncovered branches in the V8 report, especially error paths.                                                   |
| Dependency audit                 | Investigate affected packages and reachability. The workflow fails at high severity or above.                                               |
| Production and standalone builds | Check for build warnings and confirm both output formats exist.                                                                             |
| Release script                   | Inspect metadata, linked files, icon dimensions, social image, 404, startup hashes and size limits. A hosted build also checks its sitemap. |
| Secret scan                      | Review matching files or revisions privately. A signature scan cannot identify every credential.                                            |
| Playwright                       | Inspect behavior across real pages, including worker failures, consent, keyboard operation and axe checks.                                  |

[Vitest configuration](../vitest.config.ts) selects tests from [unit](../tests/unit/) and [integration](../tests/integration/). [Playwright configuration](../playwright.config.ts) runs the [browser suite](../tests/e2e/) against the development server and the build under `/project/`. A compatible Chromium binary can be selected with `CHROMIUM_PATH`. If Chromium cannot start, check the executable and required libraries before changing test timeouts.

## Manual release scenarios

1. **Navigation.** Open the home page at 320, 390, 768, 850 and 1440 pixels. Check both themes, the fixed header, mobile menu reversal, Escape, keyboard focus, long labels and reduced motion. Look for horizontal scrolling and clipped controls at high zoom.
2. **Results.** Generate with each tool. Choose 18 passphrases, enable digit and symbol additions and scroll the list while it is masked. Copy a single row, then cancel an export. Change a rule and confirm that the old results disappear.
3. **Failure handling.** Test denied clipboard permissions, blocked storage, an unavailable worker and a rejected vocabulary response. An unavailable secure source must produce no password. A failed refresh should still permit local words.
4. **Contact.** Intercept the provider endpoint. Submit empty and invalid fields, a filled spam trap and a valid fictional draft. Simulate HTTP 429 and timeout. Confirm that a valid submission sends just one allowed payload and that offline review sends nothing.
5. **Privacy.** Use disposable samples. Inspect requests, storage and navigation history. Revoke analytics permission on a configured test build. Check that the next navigation sends no event.
6. **Direct links.** Reload each hosted route by its directory URL and use a legacy fragment bookmark. Request a missing path. Verify the status and return link.

## Performance and accessibility

The [speed script](../scripts/speed.mjs) runs five fresh Chromium contexts at each of 1440 by 900 and 390 by 844. It records median load time, first contentful paint, largest contentful paint and layout shift, plus the largest shift observed. It also checks that startup does not fetch the strength worker. Run it separately from Playwright to avoid a port conflict.

The [release checker](../scripts/check-release.mjs) caps entry JavaScript at 120 KiB gzip, entry CSS at 12 KiB gzip and fonts at 35 KiB. The social JPEG must be below 120 KiB. The separately loaded checker dictionaries can trigger a chunk-size warning. Verify when they load before assessing startup cost.

Local timings exclude public network conditions. Automated accessibility scans also have limits. Check reading order, focus recovery and announced errors manually, and test real devices and other browser engines before making broader compatibility claims.
