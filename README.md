# AegisKey

[Open AegisKey](https://aegiskeygen.vercel.app/) · [User guide](docs/USER_GUIDE.md) · [Privacy](PRIVACY.md) · [Support](SUPPORT.md) · [MIT License](LICENSE)

AegisKey generates passwords, passphrases and numeric PINs in your browser. You can specify exactly which characters a site accepts, generate a batch, or check a sample for familiar patterns. The generators and strength checker also run from a single HTML file without a connection.

**Save the result before you leave the generator.** AegisKey keeps only the current batch. There is no account, password history or recovery service.

[Run locally](#run-locally) · [Choose a generator](#choose-a-generator) · [Strength checker](#strength-checker) · [Source layout](#source-layout) · [Checks](#checks) · [Deployment](#deployment) · [Documentation](#documentation)

## Run locally

For the offline toolkit, open `release/AegisKey-Preview.html` from the extracted archive. The file includes the word list, strength dictionaries and interface assets. The contact form offers draft review only.

For development, use **Node.js 24.x** and npm. From the directory containing [package.json](package.json), run the following commands.

```sh
npm ci
npm run dev
```

Open the address Vite prints. No environment file, service credentials or database setup is required. On **Overview**, select **Generate password**. The result starts hidden. Select **Show**, then **Clear** to discard the result.

To inspect the static site and rebuild the offline file, run these commands in order.

```sh
npm run preview:export
npm run check:release
npm run preview
```

Use a local server for `dist/`. Opening its index file directly from disk can prevent the browser from loading modules.

## Choose a generator

The destination's input rules determine which tool to use. Start with [Quick password](https://aegiskeygen.vercel.app/) for a single result drawn from uppercase letters, lowercase letters and digits.

```mermaid
flowchart LR
    A{"Digits only?"} -->|Yes| B["Numeric PIN"]
    A -->|No| C{"Fixed alphabet?"}
    C -->|Yes| D["Custom password"]
    C -->|No| E{"Prefer words?"}
    E -->|Yes| F["Passphrase"]
    E -->|No| G["Character password"]
```

| Tool                                                                      | Default | Valid length     | Controls                                                     |
| ------------------------------------------------------------------------- | ------- | ---------------- | ------------------------------------------------------------ |
| Quick password                                                            | 16      | 1-32 characters  | Length, with 62 possible characters per position             |
| [Character password](https://aegiskeygen.vercel.app/generator/character/) | 16      | 1-74 characters  | Letter case, digits, symbols, exclusions and required groups |
| [Custom password](https://aegiskeygen.vercel.app/generator/custom/)       | 20      | 1-128 characters | Literal character lists and required categories              |
| [Passphrase](https://aegiskeygen.vercel.app/generator/passphrase/)        | 5       | 1-20 words       | Case, separators, repeated words and extra digits or symbols |
| [Numeric PIN](https://aegiskeygen.vercel.app/generator/pin/)              | 6       | 1-64 digits      | Leading zeroes preserved, optional repeat restrictions       |

**Example.** A site requires both letters and digits, and accepts only `!` and `?` as punctuation. Open **Custom password**, keep the default letters and digits, and append `!?` to the allowed list. Select **Lowercase** and **Digits** under the required groups. Select **Symbols / other** only if punctuation must appear in every result.

Each dedicated generator can return up to 20 results. Copy a single row while it stays hidden, or use **Copy all** for a newline-separated list. **Save .txt** asks for confirmation before writing an unencrypted file. Changing a rule or the quantity clears the previous batch.

### Passphrase vocabulary

The default list contains 7,772 words derived from the [EFF Long Wordlist](public/notices/wordlist.txt). Online refresh is optional. A refresh can narrow the eligible vocabulary. AegisKey chooses the words locally.

```mermaid
flowchart LR
    A["Word list"] -->|Offline| B["Bundled list"]
    A -->|Online| C{"Pool ready?"}
    C -->|Yes| D["Approved subset"]
    C -->|No| E["Try refresh"]
    E -->|Accepted| D
    E -->|Unavailable| B
    D --> F["Draw locally"]
    B --> F
```

The [integration guide](docs/INTEGRATIONS.md) covers validation, reuse and retry limits.

## Strength checker

The generator's bit estimate describes how the settings distribute possible results. The [strength checker](https://aegiskeygen.vercel.app/strength-checker/) examines the text of an invented sample. It can flag a keyboard sequence, a date or a repeated word even when the sample contains several character types.

```mermaid
flowchart LR
    A{"Sample length"} -->|Empty or over limit| B["Clear score"]
    A -->|In range| C["Local worker"]
    C -->|Failure| D["Check unavailable"]
    C -->|Reply| E{"Current?"}
    E -->|No| F["Ignore reply"]
    E -->|Yes| G["Show report"]
```

The checker accepts up to 256 UTF-16 units and uses zxcvbn-ts with common and English dictionaries. A score cannot establish whether a password has been exposed or reused. The checker runs only on the text you enter. See [Generation and estimates](docs/GENERATION.md) for the calculations.

## Source layout

React and TypeScript implement the interface. Vite bundles the application, Tailwind CSS and the project styles. The site serves Manrope and Font Awesome assets locally. The checker and contact screens load on demand.

| Location                                                        | Responsibility                                                      |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| [src/main.tsx](src/main.tsx) and [src/app](src/app/)            | Startup, routing, page metadata and theme                           |
| [src/components](src/components/) and [src/styles](src/styles/) | Shared controls, focus, responsive layouts and motion               |
| [src/pages](src/pages/) and [src/features](src/features/)       | Screens, result sessions, preferences and integrations              |
| [src/core](src/core/)                                           | Random sampling, generation rules, vocabulary and strength analysis |
| [public](public/)                                               | Icons, manifest, social card and notices                            |
| [scripts](scripts/)                                             | Static documents, offline export and build checks                   |
| [tests](tests/)                                                 | Unit, component and browser suites                                  |

## Checks

| Command                                   | Purpose                                                                       |
| ----------------------------------------- | ----------------------------------------------------------------------------- |
| `npm run typecheck`                       | Check the TypeScript project                                                  |
| `npm run lint` and `npm run format:check` | Check source rules and formatting                                             |
| `npm test` or `npm run test:watch`        | Run Vitest once or watch for changes                                          |
| `npm run test:coverage`                   | Collect V8 coverage for unit and component tests                              |
| `npm run audit`                           | Query npm for dependency advisories                                           |
| `npm run check:release`                   | Verify static links, page metadata, images, startup hashes and size limits    |
| `npm run check:secrets`                   | Scan the working tree and available Git history for known credential patterns |
| `npm run test:e2e`                        | Exercise the built site and development server in Chromium                    |
| `npm run check:speed`                     | Measure cold page loads on desktop and mobile viewports                       |

Build before running checks that read `dist/`. Install the test browser with `npx playwright install chromium` or point `CHROMIUM_PATH` at a compatible executable. See [Testing](docs/TESTING.md) for the full sequence and manual checks.

## Deployment

The public address is [aegiskeygen.vercel.app](https://aegiskeygen.vercel.app/). Publish the contents of `dist/`. Each of the twelve routes has its own HTML document, canonical URL, Open Graph tags and large social card. The sitemap and share links use the same Vercel address on every host.

```mermaid
flowchart TD
    B["Type check and Vite build"] --> C["Route documents and sitemap"]
    C --> D["dist/"]
    D --> E["Vercel or Netlify"]
    D -->|Verified manual workflow| F["GitHub Pages"]
    D -->|Offline export| G["Standalone HTML"]
```

The [GitHub workflow](.github/workflows/pages.yml) verifies pull requests and pushes to `main`. A manual run on the default branch can publish to Pages. For a separate mount path, `SITE_URL` controls the 404 return link and the optional analytics origin. It leaves canonical URLs unchanged.

Plausible page counts require `AEGIS_ANALYTICS=plausible` at build time and visitor permission. The hosted contact form sends its fields to Formspree on submission. Read [Privacy](PRIVACY.md) for a complete account of storage and network activity.

## Documentation

| Using AegisKey                                       | Maintaining AegisKey                 |
| ---------------------------------------------------- | ------------------------------------ |
| [User guide](docs/USER_GUIDE.md)                     | [Architecture](docs/ARCHITECTURE.md) |
| [Interface and keyboard controls](docs/INTERFACE.md) | [Integrations](docs/INTEGRATIONS.md) |
| [Generation and estimates](docs/GENERATION.md)       | [Testing](docs/TESTING.md)           |
| [Troubleshooting and support](SUPPORT.md)            | [Deployment](docs/DEPLOYMENT.md)     |

See [Contributing](CONTRIBUTING.md) for the review process. Report potential vulnerabilities privately using the [security policy](SECURITY.md).

## License

Copyright (c) 2026 [Ubaid Ahmad](https://stackiid.github.io/portfolio/). The [MIT License](LICENSE) covers the original code and documentation. The [third-party notices](public/notices/) include the terms for bundled software, fonts, icons, vocabulary and [strength dictionaries](public/notices/strength.txt).
