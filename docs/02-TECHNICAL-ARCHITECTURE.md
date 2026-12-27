# Technical architecture

The application is a static React client. Node 24 and npm install the pinned dependency tree. TypeScript checks both source and tests with strict nullability, exact optional properties and checked array indexing. Vite bundles the client, Tailwind provides the reset and utility engine, and custom CSS implements design tokens and component states. Font Awesome vector paths and the Latin subset of Manrope ship on the application origin. There are no runtime CDNs.

## Module boundaries

| Module         | Responsibility                                                                                |
| -------------- | --------------------------------------------------------------------------------------------- |
| src/app        | URL subscription, title and focus updates, route dispatch and system theme changes            |
| src/pages      | Page content, settings, derived results and validation messages                               |
| src/core       | Pure alphabet filtering, secure sampling, strength analysis and generator functions           |
| src/features   | Format definitions, the entropy model, generator sessions, checker lifecycle and preferences  |
| src/components | Shell, notice, navigation, instrument, labels, accessible dialog and range                    |
| src/styles     | Palette, component CSS, motion preferences, breakpoints and print suppression                 |
| tests          | Pure arithmetic, storage, component interactions, source policy and production browser checks |

**src/app/pages.ts** defines every public route, title and description. **scripts/pages.mjs** emits one directory entry per route after Vite builds the assets. GitHub supplies the HTTPS origin and repository path for canonical URLs, social cards and the sitemap. Hosted navigation uses real links and the History API. Directory entry pages survive direct visits and reloads. Legacy hash links, development mode and the single-file export use the same router. Unknown fragments render the client error screen. GitHub Pages serves **dist/404.html** for unknown paths.

Each route change gets a visit number. The router observes popstate and hashchange, deduplicating notifications for the same visit. The page key changes even when rapid navigation brings the visitor back to the starting route within one React update. This discards the old checker or generation session.

## From the buttons to the engines

The earlier planner screens stopped after computing an estimate. The supplied Phase 3 example demonstrated how to validate options before sampling and show an ephemeral batch. This checkpoint adapts that workflow to the existing components and engines. The example's MIT notice is included in **public/notices/phase-3-reference.txt**.

| User entry point               | Implementation                                                                          | Result                                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Quick password on the overview | **Explorer.tsx** calls `generateCharacter` in mixed mode                                | One value at the dial's length                                                      |
| Character password             | **CharacterGenerator.tsx** resolves `planCharacter` and calls `generateCharacter`       | Optional initial, filtered groups, mandatory draws and shuffled remaining positions |
| Custom password                | **CharacterGenerator.tsx** resolves `planCustom` and calls `generateCustom`             | A draw from the user's validated alphabet                                           |
| Numeric PIN                    | **PinGenerator.tsx** calls `planPin` and `generatePin`                                  | A string preserving initial zeroes                                                  |
| Passphrase                     | **PassphraseGenerator.tsx** calls `generatePassphrase` or the opt-in vocabulary service | A phrase with its actual word count, length and source information                  |

**src/pages/GeneratorPage.tsx** selects the tool. **src/features/generators/ResultPanel.tsx** runs a user-initiated batch with an abort signal, publishes the batch only on success, masks by default and clears on changes. Secrets are never used as keys or put into status text. Source service state holds vocabulary and refresh counters only. Ready and pending results are discarded when changing modes. A failed clipboard operation reports a safe message.

The strength engine is isolated from the generators and the vocabulary service. Contact submissions go only to an owner-configured public Formspree endpoint after deliberate submission. No privileged credentials are needed. The hosted build loads the support view and its CSS on demand. The separate HTML exporter includes those assets up front.

Modern Chromium, Firefox and Safari are intended targets. Native dialog, Web Crypto, CSS custom properties and modern JavaScript are prerequisites for their respective features. This checkpoint's browser evidence covers Chromium only.

## Shared randomness

The source under src/core now includes a secure bounded sampler, selection, copy-on-shuffle Fisher-Yates and the PIN engine. They depend only on the platform Web Crypto API and have no dependency on React, storage or networking. A separate browser test loads the engine on localhost and uses native Web Crypto to verify its output contract without recording the secret.

## Character and custom engines

The UI and engines use the same alphabet definitions and shared validation plans. Reading a plan consumes no randomness. The actions validate again before drawing.

**src/core/engine/character.ts** exports two generation functions that return the value and its distribution's min-entropy. Both validate restrictions before requesting randomness. Their output is owned by the caller. Neither needs React, a network, storage or the clipboard.

- `generateCharacter(length, options)` supports capitalize, mixed, lowercase, uppercase and no letters. Digits default on and symbols default off. An optional allowlist intersects the enabled groups.
- `generateCustom(length, options)` takes a literal allowed alphabet. Its symbol category includes all eligible ASCII punctuation, even outside the standard 12 marks.
- Either function accepts literal exclusions, removal of the six lookalikes and a list of required groups. Standard generation accepts 1 to 74 positions with visible ASCII restrictions up to 256 characters. Custom generation accepts 1 to 128 positions and up to 512 normalized Unicode code points per list. Case and decimal digits use Unicode properties. Other allowed characters share the fourth group.

## Passphrase paths

**src/core/engine/phraseRules.ts** validates settings and computes the distribution and fixed character overhead. **src/core/engine/passphrase.ts** samples a private copy of a validated alphabetic word pool. Each call returns a value, exact word and character counts, eligible pool size and theoretical entropy. The calling code owns the result.

- For offline use, call `generatePassphrase(localPool, count, options)`. Import the pool from **src/core/wordlist/local.ts**. This path cannot initiate a vocabulary request.
- For the refresh policy, call `passphrases.generate(count, options, signal)` on the shared instance from **src/core/wordlist/service.ts**. The result also identifies the local or remote source. Read `passphrases.status` for the state, remaining remote uses and retry delay. Construct a separate service only for isolated sessions or tests.
- The defaults are an initial capital on each word, a hyphen separator, repeats allowed and no random additions. Optional nonrepetition uses a sparse partial Fisher-Yates selection. A separator may contain up to eight ASCII punctuation marks or spaces. Joining words without a separator suppresses the overall estimate for multiword phrases.
- The HTML export is offline. The hosted version loads the local wordlist on entering the passphrase route. Choosing online refresh and pressing Generate loads the service. A dedicated same-origin worker receives only the constant refresh command, fetches one fixed URL and returns a membership mask. Aborting terminates that worker. Both documents keep their own connection and form restrictions. The hosted worker is separate from the local checker worker.

The first valid service call requests a batch. While loading, callers share the same task. Canceling one caller releases only its wait. Canceling all waits aborts the transport and invalidates the job. Each resumed caller checks the current pool again before drawing. The draw and success count run synchronously. The seventh successful result releases the batch. The next call must refresh, including when more than seven requests arrived together. A policy can shorten the limit to 1 through 7 results.

The default 10-second timeout covers both download and worker processing. A failed request activates the local list and a 30-second cooldown. Further failures double that delay up to five minutes. Only a new generation request after cooldown retries. A successful refresh resets the delay. No recurring task or page-load request runs.

## Source and reproducibility

The engine uses the [EFF Long Wordlist](https://www.eff.org/dice) by Joseph Bonneau for the Electronic Frontier Foundation. See [EFF's copyright policy](https://www.eff.org/copyright) and the [CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/). The project retains attribution in **public/notices/wordlist.txt**. The filtered edition **eff-long-en-v1** keeps 7,772 unique lowercase entries of three through nine letters. Removing four hyphenated entries keeps word boundaries independent of the selected separator.

To reproduce it, download the [July 2016 source](https://www.eff.org/files/2016/07/18/eff_large_wordlist.txt) and run `node scripts/prepare-wordlist.mjs /path/to/eff_large_wordlist.txt`. The script checks the original SHA-256 before writing. Tests verify the filtered SHA-256 recorded in **edition.ts**, effective count and length bounds. A change in either digest requires a vocabulary review.

The [Random Word API](https://random-word-api.herokuapp.com/home) is a third-party vocabulary provider. Its request count is a ceiling. The exact number of eligible entries is measured for each batch. A single 12 December 2026 development request produced HTTP 200, JSON, 100,000 entries and 1,186,410 bytes. The filtered intersection had 4,288 words. The server returned a wildcard CORS header. That observation does not establish a production quota, redistribution rights, service availability or permission for sustained traffic. Verify provider terms and origin behavior before public release.

## Local strength analysis

**src/core/strength/analyze.ts** configures zxcvbn-ts with common and English dictionaries and adjacency graphs. The checker uses the estimated guess count directly. The following thresholds are AegisKey presentation choices. The adapter does not convert the library's five labels to six by rounding.

| Estimated guesses, lower bound inclusive | Level | Text        |
| ---------------------------------------- | ----- | ----------- |
| 1 to under 1,000                         | 1     | Very Weak   |
| 1,000 to under 1,000,000                 | 2     | Weak        |
| 1,000,000 to under 100,000,000           | 3     | Fair        |
| 100,000,000 to under 10 billion          | 4     | Good        |
| 10 billion to under 100 trillion         | 5     | Strong      |
| 100 trillion and above                   | 6     | Very Strong |

Zero represents an unavailable or pending reading. The adapter rejects nonfinite numbers, values below one, empty input and entries longer than 256 UTF-16 code units. It leaves spaces and case intact. The visible count uses Unicode code points, so a combined glyph can contribute more than one. Supplemental checks identify overlapping sequences, keyboard rows and repeats. Neither those hints nor category counts adjust the level.

**src/features/checker.ts** loads the worker module when the route opens. It reads the uncontrolled input after a 200 ms pause and waits for text composition to end. It terminates unfinished work when the entry changes and rejects stale replies by worker identity and request number. An eight-second deadline applies after the debounce. Worker errors and timeouts produce a generic failure with retry, never a fallback grade.

The production site contains a lazy, same-origin JavaScript module with the worker code and dictionaries. Opening the standalone file requires no server. **scripts/standalone.mjs** uses Vite's single-chunk output for that version, hashes the entry and embeds the typeface, icon, styles and notices. Both documents allow the local blob worker and block native form navigation. The standalone HTML blocks application connections. A configured hosted document allows a fetch to the exact Formspree action. The served build also allows a same-origin vocabulary worker. The strength worker receives plain text temporarily and returns only the request number, level, character count and closed sets of category and pattern labels.
