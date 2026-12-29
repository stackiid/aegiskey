# Application architecture

[README](../README.md) · [Generation](04-generation.md) · [Deployment](07-deployment.md)

## From HTML to a working page

The browser first receives [index.html](../index.html) or a route-specific document generated from it. [Vite configuration](../vite.config.ts) embeds the shield and startup CSS so the browser can paint loading feedback before the React bundle arrives. [boot.js](../scripts/boot.js) handles the initial scheme check and preference lookup. The production page builder includes its script hash in the content security policy.

[main.tsx](../src/main.tsx) mounts React. [App.tsx](../src/app/App.tsx) chooses the current screen and coordinates page-level behavior. The shared [layout](../src/components/Layout.tsx) keeps the header and footer available across visits. The page can finish loading separately from the navigation animation.

## Route ownership

[pages.ts](../src/app/pages.ts) defines the public route keys, document titles, descriptions and tagline. The runtime and static builder import the same catalog.

| Route, relative to the application root | Purpose                                      |
| --------------------------------------- | -------------------------------------------- |
| `/`                                     | Quick generator and links to tools           |
| `/formats`                              | Comparison of the four formats               |
| `/generator/character`                  | Built-in character groups                    |
| `/generator/passphrase`                 | Local and optionally refreshed words         |
| `/generator/pin`                        | Digit strings                                |
| `/generator/custom`                     | Literal user-defined alphabet                |
| `/strength-checker`                     | Isolated sample analysis                     |
| `/about`                                | Project overview                             |
| `/security`                             | Public explanation of the generation methods |
| `/privacy-policy`                       | Data handling and service boundaries         |
| `/terms`                                | Conditions of use                            |
| `/contact`                              | Support form and public contact links        |

[links.ts](../src/app/links.ts) resolves the application root from the hosted document. With a root, a route points to a directory with a trailing slash. Without a root, the route becomes a fragment such as `#/generator/pin`. Existing fragment bookmarks still take precedence. Relative asset links are resolved before history changes can alter their meaning.

[router.ts](../src/app/router.ts) handles eligible local links and listens for history and fragment changes. It leaves modified clicks, downloads and external destinations to the browser. Following the active page link returns focus to the main region. Unknown client routes use the missing-page screen. An unknown direct request also needs the host to serve the generated `404.html` with the correct status.

## State lifetime

A visit identifier changes on each transition to a different path. This lets a route replace its private state even when the visitor goes out and back quickly. The header can remain mounted while a checker session or contact draft disappears.

Generation settings are separate from the [result panel](../src/features/generators/ResultPanel.tsx). A settings revision starts a new result session. Pending work must finish against the current session before a batch appears. The panel accepts a complete batch or reports failure. Masking replaces result text with a fixed visual and accessible label. Hiding the tab remasks revealed values. Page exit clears the session.

Only the [preference module](../src/features/preferences.ts) needs persistent browser storage. Keep settings, output and checker text out of route state and browser history.

## Computational work

- [Crypto](../src/core/crypto/random.ts) supplies bounded integer selection, picking and shuffling.
- [Engines](../src/core/engine/) validate their own input independently of the interface. Planning functions let the UI explain constraints before consuming randomness.
- [Vocabulary](../src/core/wordlist/) loads the local list on demand. A separate worker accepts the fixed refresh command and validates a downloaded list against the local vocabulary.
- [Checker coordination](../src/features/checker.ts) associates requests with identifiers. A dedicated [analysis worker](../src/core/strength/strength.worker.ts) processes samples locally and returns a limited assessment. Old responses cannot replace a newer assessment.

## Build formats

[scripts/pages.mjs](../scripts/pages.mjs) writes a static HTML document per route, with metadata readable before JavaScript runs. React renders the interactive content in the browser. [scripts/standalone.mjs](../scripts/standalone.mjs) produces the single-file export with local assets and restricted connectivity. Changes to a worker, startup code, a route or a provider need checks in both formats. Follow [Testing](06-testing.md) to verify each output.
