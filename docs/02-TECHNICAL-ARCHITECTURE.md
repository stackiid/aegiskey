# Technical architecture

The application is a static React client. Node 24 and npm install the pinned dependency tree. TypeScript checks both source and tests with strict nullability, exact optional properties and checked array indexing. Vite bundles the client, Tailwind provides the reset and utility engine, and custom CSS implements design tokens and component states. Font Awesome vector paths and the Latin subset of Manrope ship on the application origin. There are no runtime CDNs.

## Module boundaries

| Module         | Responsibility                                                                                |
| -------------- | --------------------------------------------------------------------------------------------- |
| src/app        | URL subscription, title and focus updates, route dispatch and system theme changes            |
| src/pages      | Page content, settings, derived results and validation messages                               |
| src/core       | Pure alphabet filtering, secure sampling and standalone generator functions                   |
| src/features   | Format definitions, the entropy model and the two allowed preference operations               |
| src/components | Shell, notice, navigation, instrument, labels, accessible dialog and range                    |
| src/styles     | Palette, component CSS, motion preferences, breakpoints and print suppression                 |
| tests          | Pure arithmetic, storage, component interactions, source policy and production browser checks |

The hash contains the route only. Browser back, forward and refresh reuse the same entry HTML. A relative asset base works under a repository prefix. Unknown fragments reach the custom 404 screen. An arbitrary server path is still controlled by the host. Canonical public URLs and crawler metadata depend on the deployment origin.

The four format routes share one typed planner with mode-specific settings. Changing mode remounts the planner and drops its state. A browser reload retains only preferences. Output is computed from current controls, so invalidating an input removes stale results in the same render.

## Engine and integration sequence

The future wordlist service will request only a fixed vocabulary URL on demand. It must bound bytes before decoding, validate before use, deduplicate eligible normalized words, coordinate concurrent refreshes, count each successful passphrase and refresh before result eight. Cancellation, a finite timeout and a licensed bundled fallback are release requirements. Character and PIN generation must remain independent of that service. The browser origin, response terms, word quality and fallback provenance still require verification.

The planned strength engine and dictionaries will load locally on the checker route. The engine must be measured, audited and tested against patterns before a password field is enabled. Contact submissions will go only to an owner-configured public Formspree endpoint after deliberate submission. No server or privileged credentials are needed.

Modern Chromium, Firefox and Safari are intended targets. Native dialog, Web Crypto, CSS custom properties and modern JavaScript are prerequisites for their respective features. This checkpoint's browser evidence covers Chromium only.

## First independent engine increment

The source under src/core now includes a secure bounded sampler, selection, copy-on-shuffle Fisher-Yates and the PIN engine. They depend only on the platform Web Crypto API and have no dependency on React, storage or networking. The public planner bundle does not import these modules. A separate browser test loads the engine on localhost and uses native Web Crypto to verify its output contract without recording the secret.

## Character engine and planner

The planner and the character engine use the same group definitions and literal set operations from **src/core/engine/alphabet.ts**. Only the engine imports the random sampler. The planner continues to model independent draws from selected groups, so checking a group makes it available without requiring its presence.

The isolated **src/core/engine/character.ts** exports two functions that return the value and its distribution's min-entropy. Both validate restrictions before requesting randomness. Their output is owned by the caller. Neither needs React, a network, storage or the clipboard.

- `generateCharacter(length, options)` supports capitalize, mixed, lowercase, uppercase and no letters. Digits default on and symbols default off. An optional allowlist intersects the enabled groups.
- `generateCustom(length, options)` takes a literal allowed alphabet. Its symbol category includes all eligible ASCII punctuation, even outside the standard 12 marks.
- Either function accepts literal exclusions, removal of the six lookalikes and a list of required groups. Length is an integer from 1 to 74. Each alphabet input accepts up to 256 visible ASCII characters before deduplication.
