# Contributing to AegisKey

For a bug, start with the shortest sequence that reproduces it. For a behavior change, identify the rule or control the user needs and the result they should see. Use the [security policy](SECURITY.md) if the issue could disclose a value or affect generation.

## Local setup

Install Node.js 24.x and use npm from the project root.

```sh
npm ci
npm run dev
```

Use disposable input. The configured support form can deliver a real message from a development server. Intercept provider requests in tests and use the standalone file to review a draft offline.

## Find the implementation

| Change             | Start with                               | Check alongside it                                                                      |
| ------------------ | ---------------------------------------- | --------------------------------------------------------------------------------------- |
| Generator rule     | [Engines](src/core/engine/)              | [Generator controls](src/features/generators/), validation and the displayed estimate   |
| New route or title | [Page catalog](src/app/pages.ts)         | [App](src/app/App.tsx), navigation, static output and sitemap                           |
| Shared control     | [Components](src/components/)            | Keyboard input, both themes, reduced motion and narrow screens                          |
| External request   | [Feature modules](src/features/)         | [Build policy](vite.config.ts), network tests, privacy disclosures and offline behavior |
| Word list          | [Vocabulary modules](src/core/wordlist/) | Source attribution, accepted entries and fallback tests                                 |

Keep private values out of URLs, storage, logs, test reports and notification text. Use [the shared random source](src/core/crypto/random.ts) for every draw. When a rule changes which results are possible, update the [calculation notes](docs/GENERATION.md) and add a test for the estimate.

## Verify the change

Run the checks that cover the affected area while editing. Use `npm run test:watch` for focused work. Use `npm run lint:fix` or `npm run format` only when you intend to rewrite files, then review the diff.

Before review, follow the [test sequence](docs/TESTING.md). For UI changes, check focus after dismissing a dialog, switching tools and using browser history. For routing changes, open a nested URL directly and refresh it. For integration changes, exercise the failure path with the provider blocked.

## Submit for review

Describe the observable change, how to reproduce it and which checks you ran. Mention any change to storage, external requests or the handling of generated values. Update the affected guide in the same change.

Keep generated output, installed dependencies and local reports out of source commits. Include the lockfile when dependency changes require it. Preserve the [MIT notice](LICENSE) and add the relevant [third-party notices](public/notices/) when introducing a dependency or asset.
