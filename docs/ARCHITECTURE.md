# Application architecture

[README](../README.md) · [Generation](GENERATION.md) · [Integrations](INTEGRATIONS.md) · [Deployment](DEPLOYMENT.md)

AegisKey consists of a React application and a static build step. The build produces a directory for each public route. Once the browser loads a document, React handles navigation and owns the active tool's state. Generating a password requires no application server.

## Startup

[Vite](../vite.config.ts) embeds the shield, startup styles and selection colors in the document. [The startup script](../scripts/boot.js) applies the permitted theme preference or system scheme before React mounts. The production documents include the script's digest in their content security policy.

[main.tsx](../src/main.tsx) waits for the main stylesheet and mounts [App](../src/app/App.tsx). The first ready screen dismisses the startup overlay. Subsequent visits to a lazy screen show the overlay only if loading takes more than 160 milliseconds. A stalled load offers a retry after 12 seconds.

## Route ownership

The [page catalog](../src/app/pages.ts) defines the route keys, titles, descriptions and canonical root. The [document builder](../scripts/pages.mjs) turns each known path into an HTML file. The browser uses the same catalog when the active page changes.

| Hosted path                                      | Screen                                                    |
| ------------------------------------------------ | --------------------------------------------------------- |
| `/` and `/formats/`                              | Quick password and format comparison                      |
| `/generator/character/` and `/generator/custom/` | Shared character planner with different alphabet controls |
| `/generator/passphrase/` and `/generator/pin/`   | Word and numeric planners                                 |
| `/strength-checker/`                             | Sample entry, local analysis and pattern report           |
| `/about/` and `/security/`                       | Project information and generation methods                |
| `/privacy-policy/` and `/terms/`                 | Data practices, terms and licensing                       |
| `/contact/`                                      | Support form and contact details                          |

[links.ts](../src/app/links.ts) resolves the local mount from the document's `app-root` tag. Asset URLs stay on that mount. Search and sharing metadata use the canonical root. Development and standalone builds use fragments such as `#/generator/pin`. A fragment route also takes precedence on the hosted site.

[router.ts](../src/app/router.ts) intercepts eligible same-site links and listens for browser history and fragment changes. Selecting the current route returns focus to the main content without recreating the tool. A different route increments the visit counter and replaces the active screen.

## Result lifetime

Generator settings live in each [generator component](../src/features/generators/). The shared [result panel](../src/features/generators/ResultPanel.tsx) keeps the quantity outside the private session. Editing a rule remounts the session while retaining the quantity.

The session collects a batch in memory. It publishes results only after every requested draw succeeds. A settings change, cancellation or unmount aborts pending work. The session also tracks copy requests so a late clipboard response cannot overwrite current feedback.

## Work outside the main thread

The [strength controller](../src/features/checker.ts) starts an estimator worker when the checker opens. It waits for typing to pause and reads the field only when the worker is ready. Replies carry an identifier, and the controller ignores obsolete replies.

The [vocabulary client](../src/core/wordlist/client.ts) creates a separate worker for online refresh. It receives membership flags in local word-list order and terminates the worker after processing. Word selection stays in the [passphrase engine](../src/core/engine/passphrase.ts).

## Output formats

The hosted build loads the checker and contact screens on demand. It also splits the local word list from the overview. [The standalone exporter](../scripts/standalone.mjs) bundles the application into one document and embeds the font, icon and notices. It removes hosted metadata and blocks network connections through the document policy. See [Deployment](DEPLOYMENT.md) for the commands and checks.
