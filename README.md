# AegisKey

**Protection You Can Feel. Privacy You Can Trust.**

AegisKey is an open-source password toolkit that runs in your browser. Generate a password for a new account, build a passphrase you can type, create a numeric PIN, or work within a site's character restrictions. A separate strength checker explains how familiar patterns affect a sample.

Generation and strength analysis run on your device. You can use the toolkit without an account. AegisKey keeps no password history, so save each result you want to keep before leaving the page.

![AegisKey shield and tagline - Protection You Can Feel. Privacy You Can Trust.](public/social-preview.jpg)

[User guide](docs/01-user-guide.md) · [Security reporting](SECURITY.md) · [Release history](CHANGELOG.md) · [About the developer](https://stackiid.github.io/portfolio/)

## Contents

- [Getting started](#getting-started)
- [Choosing a generator](#choosing-a-generator)
- [Generation workflow](#generation-workflow)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Configuration](#configuration)
- [Privacy and integrations](#privacy-and-integrations)
- [Interface and accessibility](#interface-and-accessibility)
- [Commands](#commands)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Documentation](#documentation)
- [Contributing and support](#contributing-and-support)
- [License and credits](#license-and-credits)

## Getting started

**Try the release offline.** Open `release/AegisKey-Preview.html` from the extracted release archive in a modern browser. The file includes the local vocabulary and strength checker. Contact messages stay in draft mode. Online word refresh and analytics are disabled.

**Run the source.** Use Node.js 24.x and npm. Open a terminal in the directory containing [package.json](package.json) and [package-lock.json](package-lock.json).

```sh
node --version
npm ci
npm run dev
```

Open the local address Vite prints. Select **Generate password** on the home page. Reveal the masked result, then select **Clear**. You can repeat this check without configuring any external services.

To inspect the production build and create a fresh offline copy, run the following commands.

```sh
npm run preview:export
npm run check:release
npm run preview
```

Serve `dist/` over HTTP on loopback for local testing or HTTPS in production. Use the standalone file when opening the toolkit directly from disk.

## Choosing a generator

| Tool               | Default       | Supported range | Best fit                                                  |
| ------------------ | ------------- | --------------- | --------------------------------------------------------- |
| Quick password     | 16 characters | 1-32            | A mix of uppercase letters, lowercase letters and digits  |
| Character Password | 16 characters | 1-74            | Sites with letter case, digit or punctuation requirements |
| Passphrase         | 5 words       | 1-20            | A value you expect to type by hand                        |
| Numeric PIN        | 6 digits      | 1-64            | Numeric fields that may allow leading zeroes              |
| Custom Password    | 20 characters | 1-128           | An explicit list of allowed characters and exclusions     |

The ranges describe what the controls accept. A short PIN and a long random password offer very different search spaces. Choose a format and length appropriate to the destination.

For a site that accepts only particular punctuation, choose **Custom Password**. Enter each allowed character literally, exclude any ambiguous characters, then require the groups the site checks. AegisKey flags requirements that the remaining alphabet cannot satisfy.

## Generation workflow

```mermaid
flowchart LR
    A[Rules and quantity] --> B{Valid settings?}
    B -->|No| C[Correct the rule]
    C --> A
    B -->|Yes| D[Generate batch]
    D -->|Success| E[Mask results]
    D -->|Failure| F[Report the error]
```

Each dedicated generator can produce up to 20 results at once. Reveal the batch, copy individual values or clear the list. Editing a rule invalidates the current results. **Save .txt** requires confirmation because the file contains readable passwords.

The generator estimates uncertainty from its rules. The **Strength checker** looks for patterns in a sample you enter separately. A high estimate cannot tell you whether a value has been reused or exposed. Try an invented sample when exploring the checker.

## Architecture

React 19 and TypeScript 6 drive the interface. Vite 8 builds the static site. Tailwind CSS 4 and the styles in [src/styles](src/styles) define layout, typography, controls and motion. Manrope and Font Awesome assets ship with the build.

```mermaid
flowchart LR
    A[Page and router] --> B[Generator controls]
    B --> C[Local generation engines]
    C --> D[Web Crypto]
    C --> E[Local vocabulary]
    A --> F[Strength checker]
    F --> G[Worker with zxcvbn-ts]
    A --> H[Contact form]
    H -->|Hosted submission| I[Formspree]
```

The [route catalog](src/app/pages.ts) supplies titles and descriptions to React and the static page builder. Development and the standalone preview use fragment links. Hosted pages support direct directory URLs, including `/project/generator/pin/` on a repository named `project`. Navigating between tools replaces the active page and discards its working state.

The generators use `crypto.getRandomValues` with rejection sampling. Missing secure randomness stops generation. The checker loads its dictionaries in a worker so analysis can run separately from interface updates.

## Project structure

```text
AegisKey/
├── .github/workflows/pages.yml   Verification and manual publication
├── docs/                         Seven focused guides
├── public/                       Icons, share image, manifest and notices
├── scripts/                      Page builder, export and release checks
├── src/
│   ├── app/                      Routes, metadata, theme and contact details
│   ├── components/               Shared controls, layout and notifications
│   ├── core/                     Randomness, engines, vocabulary and analysis
│   ├── features/                 Generator, checker and service coordination
│   ├── pages/                    Tool, support and policy screens
│   ├── styles/                   Layout, controls and motion
│   └── main.tsx                  Browser entry point
├── tests/                        Unit, component and browser tests
├── index.html                    Initial document
├── LICENSE                       MIT terms for project code and documentation
├── package.json                  Commands and dependencies
└── vite.config.ts                Build configuration and browser policy
```

## Configuration

Local development works with no environment file. Set build variables in the shell or workflow that runs the build. Treat everything embedded in a static site as public.

| Setting           | When to use it                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`        | Set the full public HTTPS base including the project directory. The Pages workflow derives it from the repository. Enables absolute metadata and the sitemap. |
| `AEGIS_ANALYTICS` | Leave unset for the default. Set to `plausible` with a valid site URL to offer optional page counts.                                                          |
| `CHROMIUM_PATH`   | Point browser checks at a compatible installed Chromium executable when using a custom installation.                                                          |

The public contact endpoint lives in [Contact.tsx](src/pages/Contact.tsx). The build reads the same action for its network policy. Edit the email and developer link in [contactDetails.ts](src/app/contactDetails.ts). Keep provider credentials outside the repository.

## Privacy and integrations

- **Local data.** The app can remember the privacy choice and an allowed theme preference. It does not save generated values or checker samples in browser storage.
- **Passphrase vocabulary.** The built-in list contains 7,772 words. Optional refresh requests a fixed public list, accepts only words from the bundled vocabulary and falls back locally if necessary.
- **Support.** The hosted form validates name, email, topic, subject and message. It sends those fields, a reply preference and an empty spam trap to Formspree on submission. Keep credentials out of support messages.
- **Analytics.** A configured build requires visitor permission and the matching public site. Global Privacy Control and Do Not Track suppress reporting. Visitors can revisit **Privacy choices** in the footer.

Clipboard history, unencrypted downloads and browser extensions fall outside the app's control. See [Security](SECURITY.md) for boundaries and [Privacy and support](docs/05-privacy-and-support.md) for the request details.

## Interface and accessibility

The settings and results panels stack on small screens. The mobile menu animates in both directions. Shared dropdowns support keyboard navigation, and reduced-motion preferences limit animation. A fixed header keeps navigation accessible while scrolling.

Use a current browser with JavaScript, Web Crypto and Web Workers. Clipboard availability depends on browser permissions and the page context. The automated browser suite targets Chromium. Test other browsers and assistive technologies used by your audience before release.

## Commands

| Command                                   | Purpose                                                                          |
| ----------------------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`                             | Start the Vite development server                                                |
| `npm run typecheck`                       | Check the TypeScript project                                                     |
| `npm run lint` / `npm run lint:fix`       | Report warnings and errors or apply available Oxlint fixes                       |
| `npm run format:check` / `npm run format` | Check or rewrite formatting with Prettier                                        |
| `npm test` / `npm run test:watch`         | Run Vitest once or watch changes                                                 |
| `npm run test:coverage`                   | Run tests with V8 coverage                                                       |
| `npm run build`                           | Type-check and generate the static site in `dist/`                               |
| `npm run preview`                         | Serve the latest build locally                                                   |
| `npm run preview:export`                  | Build the site and export the standalone HTML                                    |
| `npm run audit`                           | Check installed dependencies against npm advisories                              |
| `npm run check:release`                   | Verify generated documents, assets, links and size budgets                       |
| `npm run check:secrets`                   | Scan source, generated output and available Git history for known secret formats |
| `npm run test:e2e`                        | Run Playwright against the built site and development server                     |
| `npm run check:speed`                     | Measure local desktop and mobile loading in Chromium                             |

## Testing

After `npm ci`, run the checks in this order so browser tests have a fresh production build.

```sh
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

Vitest and Testing Library cover engines and interface behavior. Playwright exercises navigation, privacy choices, error handling and accessibility checks with axe. The speed report measures local runs. Collect separate measurements on the public host to assess real network conditions.

## Deployment

```mermaid
flowchart LR
    A[PR or push to main] --> B[Verify build]
    C[Manual run] --> B
    B -->|Pass| D{Manual run on default branch?}
    B -->|Fail| E[Stop and review]
    D -->|Yes| F[Deploy to Pages]
    D -->|No| G[Finish checks]
```

Choose **GitHub Actions** under **Settings > Pages**. Run **Verify and publish AegisKey** from the default branch. A normal push to `main` runs verification only. The [workflow](.github/workflows/pages.yml) publishes only `dist/`.

The build creates twelve route documents, a custom 404 page, Open Graph and Twitter card metadata, icons, a web manifest and `robots.txt`. With `SITE_URL` it also writes `sitemap.xml`. Check HTTPS enforcement, direct links, the social card and support inbox using the [deployment guide](docs/07-deployment.md).

## Troubleshooting

| Symptom                          | First check                                                                                           |
| -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Direct links open the wrong page | Check that the hosting path matches `SITE_URL` and that the complete `dist/` tree was published.      |
| The contact page offers a draft  | Check whether you opened the offline export. For a hosted build, inspect the form action and rebuild. |
| Word refresh uses the local list | Check network availability and allow the retry delay to pass. Local generation remains available.     |
| A browser check cannot start     | Install Chromium and free ports `4187` and `4188`.                                                    |
| The sitemap is missing           | Confirm the build process received the final HTTPS site URL.                                          |

## Documentation

| Guide                                                 | What it covers                                                |
| ----------------------------------------------------- | ------------------------------------------------------------- |
| [User guide](docs/01-user-guide.md)                   | Choosing settings, handling results and reading estimates     |
| [Architecture](docs/02-architecture.md)               | Routes, component state, workers and output formats           |
| [Interface](docs/03-interface.md)                     | Responsive layouts, motion, focus and brand assets            |
| [Generation](docs/04-generation.md)                   | Random sampling, rule validation and probability calculations |
| [Privacy and support](docs/05-privacy-and-support.md) | Storage choices, network requests and Formspree               |
| [Testing](docs/06-testing.md)                         | Automated checks, manual scenarios and failure diagnosis      |
| [Deployment](docs/07-deployment.md)                   | GitHub Pages, launch verification and rollback                |

## Contributing and support

Read [Contributing](CONTRIBUTING.md) before changing the engines or interface. Use [email](mailto:iubaidahmad303@gmail.com) for support or visit [About the developer](https://stackiid.github.io/portfolio/). Follow the [private reporting instructions](SECURITY.md) for suspected vulnerabilities.

## License and credits

AegisKey’s original code and documentation are available under the [MIT License](LICENSE). Copyright (c) 2026 Ubaid Ahmad. Keep the copyright and permission notice with copies or substantial portions of the software.

The [third-party notices](public/notices/) cover the bundled libraries, typeface, icons, vocabulary, strength dictionaries and the supplied Phase 3 reference. See the [word list credits](public/notices/wordlist.txt) and [strength estimator credits](public/notices/strength.txt) for their sources and terms.
