# Contributing to AegisKey

Start with the [user guide](docs/01-user-guide.md) and reproduce the behavior you want to change. For a security issue, use [private reporting](SECURITY.md) and keep sensitive details out of public discussions.

## Set up a working copy

Use Node.js 24.x and npm from the directory containing the lockfile. Install from the lockfile so that your dependencies match the verification workflow.

```sh
npm ci
npm run dev
```

Work on a focused branch. For a bug, write down the shortest path to reproduce it and add a test that fails before the change. Use invented samples and intercept service traffic. Never attach generated credentials or an unredacted browser recording to a report.

## Choose the right layer

| Change                | Start here                       | Also inspect                                                          |
| --------------------- | -------------------------------- | --------------------------------------------------------------------- |
| Add a generation rule | [Engines](src/core/engine/)      | Planning, estimates, UI validation and error states                   |
| Change a page URL     | [Page catalog](src/app/pages.ts) | Router, direct links, metadata, sitemap and 404                       |
| Adjust a control      | [Components](src/components/)    | Themes, keyboard operation, mobile width and reduced motion           |
| Change a service      | [Features](src/features/)        | Request allowlist, standalone behavior, build policy and privacy page |
| Update brand copy     | [Page catalog](src/app/pages.ts) | Initial HTML, rendered home page, social image and image descriptions |

Keep a change to shared behavior in the shared component. Use the existing controls, notification messages and design tokens. Treat invalid settings, denied permissions and unavailable services as ordinary paths through the interface.

## Preserve the data boundaries

Keep secret values out of logs, links, persistent state, notifications, analytics and test reports. Route every random choice through the existing secure sampling functions. A new generator option needs an explanation of its effect on probability, including any case where the estimate should be unavailable.

Review a new dependency's purpose, license, browser behavior and effect on the initial bundle. Commit intentional manifest and lockfile changes together. Update [third-party credits](public/notices/) where required.

## Check a change

```sh
npm run typecheck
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

Run `npm run check:speed` after changing startup code, fonts, route imports or assets. See [Testing](docs/06-testing.md) for the local server ports, browser setup and manual checks.

## License and attribution

AegisKey uses the [MIT License](LICENSE) for original code and documentation. Submit contributions you have the right to share under these terms. For third-party material, identify the source and license in your review and include the required notices. The build copies the root license into the public notices directory and embeds it in the offline file.

## Prepare the review

Describe the user-visible result, affected pages, verification performed and remaining limitations. Include small, redacted light and dark screenshots for visual changes. Explain keyboard and narrow-screen behavior. Call out any change in what leaves the browser.

Update the relevant existing guide and the [changelog](CHANGELOG.md). Keep generated output, test artifacts and dependencies out of source commits. The publication workflow rebuilds from source, and publishing requires a separate manual run on the default branch.
