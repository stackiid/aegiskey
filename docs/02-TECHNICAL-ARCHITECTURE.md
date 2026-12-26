# Technical architecture

The application is a static React client. Node 24 and npm install the pinned dependency tree. TypeScript checks both source and tests with strict nullability, exact optional properties and checked array indexing. Vite bundles the client, Tailwind provides the reset and utility engine, and custom CSS implements design tokens and component states. Font Awesome vector paths and the Latin subset of Manrope ship on the application origin. There are no runtime CDNs.

## Module boundaries

| Module         | Responsibility                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------- |
| src/app        | URL subscription, title and focus updates, route dispatch and system theme changes             |
| src/pages      | Page content, settings, derived results and validation messages                                |
| src/core       | Pure alphabet filtering, secure sampling, strength analysis and standalone generator functions |
| src/features   | Format definitions, the entropy model, checker lifecycle and two preference operations         |
| src/components | Shell, notice, navigation, instrument, labels, accessible dialog and range                     |
| src/styles     | Palette, component CSS, motion preferences, breakpoints and print suppression                  |
| tests          | Pure arithmetic, storage, component interactions, source policy and production browser checks  |

The hash contains the route only. Browser back, forward and refresh reuse the same entry HTML. A relative asset base works under a repository prefix. Unknown fragments reach the custom 404 screen. An arbitrary server path is still controlled by the host. Canonical public URLs and crawler metadata depend on the deployment origin.

The four format routes share one typed planner with mode-specific settings. Changing mode remounts the planner and drops its state. A browser reload retains only preferences. Output is computed from current controls, so invalidating an input removes stale results in the same render.

## Engine and integration sequence

The current build uses the passphrase formatting rules and local list metadata. It excludes the passphrase list contents, vocabulary network client, vocabulary worker and all generators from the public application. Standalone engine modules and the browser harness exercise both the local and remote paths. The current content policy stays closed to external connections.

The strength engine is isolated from the generators and the vocabulary service. Contact submissions will go only to an owner-configured public Formspree endpoint after deliberate submission. No server or privileged credentials are needed.

Modern Chromium, Firefox and Safari are intended targets. Native dialog, Web Crypto, CSS custom properties and modern JavaScript are prerequisites for their respective features. This checkpoint's browser evidence covers Chromium only.

## First independent engine increment

The source under src/core now includes a secure bounded sampler, selection, copy-on-shuffle Fisher-Yates and the PIN engine. They depend only on the platform Web Crypto API and have no dependency on React, storage or networking. The public planner bundle does not import these modules. A separate browser test loads the engine on localhost and uses native Web Crypto to verify its output contract without recording the secret.

## Character engine and planner

The planner and the character engine use the same group definitions and literal set operations from **src/core/engine/alphabet.ts**. Only the engine imports the random sampler. The planner continues to model independent draws from selected groups, so checking a group makes it available without requiring its presence.

The isolated **src/core/engine/character.ts** exports two functions that return the value and its distribution's min-entropy. Both validate restrictions before requesting randomness. Their output is owned by the caller. Neither needs React, a network, storage or the clipboard.

- `generateCharacter(length, options)` supports capitalize, mixed, lowercase, uppercase and no letters. Digits default on and symbols default off. An optional allowlist intersects the enabled groups.
- `generateCustom(length, options)` takes a literal allowed alphabet. Its symbol category includes all eligible ASCII punctuation, even outside the standard 12 marks.
- Either function accepts literal exclusions, removal of the six lookalikes and a list of required groups. Length is an integer from 1 to 74. Each alphabet input accepts up to 256 visible ASCII characters before deduplication.

## Passphrase paths

**src/core/engine/phraseRules.ts** validates settings and computes the distribution and fixed character overhead. **src/core/engine/passphrase.ts** samples a private copy of a validated alphabetic word pool. Each call returns a value, exact word and character counts, eligible pool size and theoretical entropy. The calling code owns the result.

- For offline use, call `generatePassphrase(localPool, count, options)`. Import the pool from **src/core/wordlist/local.ts**. This path cannot initiate a vocabulary request.
- For the refresh policy, call `passphrases.generate(count, options, signal)` on the shared instance from **src/core/wordlist/service.ts**. The result also identifies the local or remote source. Read `passphrases.status` for the state, remaining remote uses and retry delay. Construct a separate service only for isolated sessions or tests.
- Options include `mode` (capitalize, lowercase or uppercase), `separator` (one space or ASCII punctuation mark), `digit`, `symbol` and `placement` (end or between). Defaults are capitalize, a hyphen, no additions and end placement. The validated snapshot remains stable during asynchronous work.

The first valid service call requests a batch. While loading, callers share the same task. Canceling one caller releases only its wait. Canceling all waits aborts the transport and invalidates the job. Each resumed caller checks the current pool again before drawing. The draw and success count run synchronously. The seventh successful result releases the batch. The next call must refresh, including when more than seven requests arrived together. A policy can shorten the limit to 1 through 7 results.

The default 10-second timeout covers both download and worker processing. A failed request activates the local list and a 30-second cooldown. Further failures double that delay up to five minutes. Only a new generation request after cooldown retries. A successful refresh resets the delay. No recurring task or page-load request runs.

## Source and reproducibility

The engine uses the [EFF Long Wordlist](https://www.eff.org/dice) by Joseph Bonneau for the Electronic Frontier Foundation. See [EFF's copyright policy](https://www.eff.org/copyright) and the [CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/). The project retains attribution in **public/notices/wordlist.txt**. The filtered edition **eff-long-en-v1** keeps 7,772 unique lowercase entries of three through nine letters. Removing four hyphenated entries keeps word boundaries independent of the selected separator.

To reproduce it, download the [July 2016 source](https://www.eff.org/files/2016/07/18/eff_large_wordlist.txt) and run `node scripts/prepare-wordlist.mjs /path/to/eff_large_wordlist.txt`. The script checks the original SHA-256 before writing. Tests verify the filtered SHA-256 recorded in **edition.ts**, effective count and length bounds. A change in either digest requires a vocabulary review.

The [Random Word API](https://random-word-api.herokuapp.com/home) is a third-party vocabulary provider. Its request count is a ceiling. The exact number of eligible entries is measured for each batch. A single 12 December 2026 development request produced HTTP 200, JSON, 100,000 entries and 1,186,410 bytes. The filtered intersection had 4,288 words. The server returned a wildcard CORS header. That observation does not establish a production quota, redistribution rights, service availability or permission for sustained traffic. Verify provider terms and origin behavior before enabling external connections in the product.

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

The production site contains a lazy, same-origin JavaScript module with the worker code and dictionaries. Opening the standalone file requires no server. **scripts/standalone.mjs** uses Vite's single-chunk output for that version, hashes the entry and embeds the typeface, icon, styles and notices. Both builds allow a local blob worker while blocking connections and form submissions. The worker receives plain text temporarily and returns only the request number, level, character count and closed sets of category and pattern labels.
