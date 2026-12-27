# Security and threat model

Current assets include generated results, checked samples, derived reports, word pools, application code, the integrity of calculations and two preferences. Voluntary support messages leave the device only through the configured form. Trust boundaries separate the browser runtime, the hosting origin, dependency/build tooling, external vocabulary, optional page counting and the support processor.

| Actor and path                                               | Asset                         | Likelihood / impact | Control and remaining exposure                                                                                                           |
| ------------------------------------------------------------ | ----------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Compromised CDN script                                       | Browser state                 | Medium / high       | Ship local assets. A compromised first-party build could still execute code.                                                             |
| Injected markup through input or route                       | DOM and visitor trust         | Medium / high       | Use React text rendering, fixed route titles and fixed links. Recheck all future API and contact fields.                                 |
| Package publisher or compromised dependency                  | Build, client code            | Medium / high       | Exact versions, lockfile, audit and license notices. Advisories cannot detect all compromised releases.                                  |
| Malformed or hostile word provider                           | CPU, vocabulary, availability | Medium / high       | Bound the response, isolate JSON parsing, allow only known words, require a minimum count and fall back locally.                         |
| Network interception                                         | Application integrity         | Medium / high       | Require HTTPS in production and secure context for generation. A compromised origin remains trusted by the browser.                      |
| Clipboard reader or OS clipboard sync                        | Copied result                 | Medium / high       | Copy requires an explicit action. A site cannot control clipboard history.                                                               |
| Bystander, camera or screen capture                          | Visible secret                | Medium / high       | Mask results and checker input initially, support Clear and suppress print. Websites cannot prevent capture.                             |
| Malicious extension or compromised shared device             | DOM and memory                | Medium / high       | Minimize exposure and lifetime. A privileged observer may still read process or DOM data.                                                |
| Accidental persistent settings, browser history or analytics | Secrets and metadata          | Medium / high       | Choice-based storage, public paths only, optional counts off by default and automated checks.                                            |
| Contact spam or secret included in a message                 | Operator inbox, user data     | Medium / medium     | Validate allowed fields, require explicit submit, omit browser credentials and reject redirects. Configure provider anti-abuse controls. |
| Compromised build action or repository write access          | Published bundle              | Medium / high       | Only the manual publish job has Pages and identity write permissions. Recheck action pins and require repository reviews.                |

## Randomness and entropy contract

Use Web Crypto in a secure context. For a bound N, reject samples in the incomplete upper interval before applying modulo N. Use uniform bounded draws for selection and Fisher-Yates indices. Never substitute a time-based or non-cryptographic source. When generation cannot proceed, return a non-sensitive failure.

The quick tool computes L × log2(N) for independent uniform choices with replacement. Each advanced tool uses its own distribution. Generation stops if there is only one possible result. The strength checker estimates a different property and receives no generated values automatically.

Keep secrets in ephemeral state, outside telemetry, persisted data and URL construction. Clear a displayed secret and its derived result together. Immutable strings limit guarantees about erasure.

## Verification

Source checks restrict persistence and dangerous rendering sinks. Browser tests monitor requests during generator interactions, allowed storage and route state. The engine tests cover bounded-integer rejection, impossible constraints, refresh concurrency and byte limits. Recheck requests, logs and application storage after changes to generator UI or export behavior. All are development checks. The product has no certification or independent security assessment.

References: [Web Crypto](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues), [NIST SP 800-63B-4](https://csrc.nist.gov/pubs/sp/800/63/b/4/final).

## Implemented engine review

The bounded sampler draws 32 bits up to a bound of 2^32. Larger safe integer bounds use 21 high bits plus 32 low bits. In both cases the retained interval has a size divisible by the bound. The last incomplete interval is retried. The sampler stops after 128 unsuccessful draws and returns a generic error if the native source fails. This cap changes availability under a faulty source while preserving the distribution of returned values.

An unconstrained PIN of length L has 10^L possibilities. The first digit can be zero. For the no-adjacent-repeat option, draw the first digit from ten choices and map each later index uniformly onto the nine remaining digits. The space is 10 × 9^(L-1). For a ban on all-identical results alone, resample the complete PIN, leaving 10^L - 10 possibilities. Length one is invalid under that restriction. The engine returns log2 of the appropriate count. There is no automatic clipboard write, history, logging or network operation.

## Character and custom alphabets

The isolated generators treat each input as a literal set. The standard engine accepts visible ASCII. Custom alphabets use NFC and reject whitespace, control characters, combining marks left after normalization, default-ignorable code points and oversized lists. Each distinct eligible character has a single slot. An explicit exclusion wins over any permission. Empty pools, duplicate or unavailable required groups, insufficient positions and rules with only one possible output fail before the first draw. Error messages omit user data.

Capitalize draws the first character from the filtered uppercase set. The remaining positions can use lowercase letters, digits and symbols as enabled. An uppercase requirement is then already satisfied. Only the remaining positions participate in shuffling. The mixed, lowercase, uppercase and no-letter policies use the full length for the selected pool.

### Probability model

The engine reports **min-entropy** in bits, the negative base-two logarithm of the probability of the most likely string. Independent uniform draws give the familiar length times log2(pool size).

For the remaining n slots, let N be the pool size and k the number of required, disjoint groups. First draw one character from each required group of size sᵢ, then fill the other n - k slots independently from N choices. Shuffle these n tagged draws with Fisher-Yates.

In a particular valid string, let cᵢ count the occurrences of required group i. The k tagged positions have n × (n - 1) × ... × (n - k + 1) possible ordered placements. Exactly the product of the cᵢ values can yield that string. Its probability therefore equals

```text
product(cᵢ) / (ordered placements × product(sᵢ) × N^(n - k))
```

With k positive, that probability is largest when all n positions are in required groups and the k counts differ by at most one. Moving a unit from a larger count to a smaller one increases their product whenever they differ by two or more. The implementation sums the corresponding logarithms. A separately chosen initial letter contributes log2 of the eligible uppercase count. An empty tail contributes zero.

This calculation assumes unbiased independent selections, a uniform shuffle and disjoint groups. A change to grouping, ordering or repetition rules requires a new probability analysis. The calculation describes the generator distribution and cannot measure a human-chosen password.

## Passphrase distribution and provider controls

The client accepts HTTP 200 and JSON from one fixed endpoint. Both the declared and streamed response sizes must fit within 2 MiB, which allowed headroom above the observed 1,186,410-byte response. The worker decodes strict UTF-8 and checks for a nonempty array of up to 100,000 strings. A non-string invalidates the batch. Entries outside three to nine ASCII letters are discarded before lowercasing. Whitespace is never trimmed from provider words. Each approved entry sets one membership flag. Order, duplicates, case variants and unknown entries cannot weight draws. The worker returns only flags indexed by local vocabulary order.

A remote membership set needs at least 2,048 eligible entries, a project floor of 11 bits per independent word. Smaller pools, missing worker support, transport errors, failed validation and timeouts select the local vocabulary. A provider can still choose a subset or observe refresh timing. The built-in list is the default. Review both tradeoffs again before public deployment. The generator fails closed when Web Crypto is unavailable. Provider availability never changes the randomness source.

For W independent word selections from N eligible words, the word contribution is W × log2(N). Without replacement, sum log2(N − i) for i from zero through W − 1. Case and separators are fixed. A group of d random digits and s random symbols contributes d × log2(10) + s × log2(12) bits. Placement adds one group at the end, one in a random gap, or W − 1 groups before the separators. The displayed bound ignores the random gap index. Without a separator the word boundaries can be ambiguous, so the app withholds the overall multiword estimate.

## Generator integration review

Review covered the sampler, validation plans, required-group draws, actual result lengths, cancellation, error handling, clipboard and download boundaries. Batch creation is all-or-nothing. Changing options invalidates outstanding work and its feedback. A rapid Back operation could bypass a deferred route change in the earlier implementation. Tracking each browser visit now tears down old sessions even when successive routes are batched. Regression tests cover both generators and the checker.

Text export writes a plain file only after a warning and confirmation. The app revokes the temporary blob URL. A system clipboard, download, screen capture, extension or compromised device can keep copies outside the app. The generator never promises complete memory erasure. This implementation review and the automated tests do not replace an independent security assessment.

## Strength engine review, 12 December 2026

- Checked package versions and activity in the npm registry. The three direct packages showed updates in November 2026. The lockfile pins @zxcvbn-ts/core 4.3.0, @zxcvbn-ts/language-common 4.2.0 and @zxcvbn-ts/language-en 4.1.2. The two additional dependencies are @zxcvbn-ts/dictionary-compression 3.0.1 and fastest-levenshtein 1.0.16. The dependency audit reported no known vulnerabilities at this checkpoint.
- Checked the [upstream source and license](https://github.com/zxcvbn-ts/zxcvbn), [configuration](https://zxcvbn-ts.github.io/zxcvbn/guide/options/) and [result structure](https://zxcvbn-ts.github.io/zxcvbn/guide/getting-started/). The packages declare MIT for code. **public/notices/strength.txt** preserves the publisher's dictionary provenance and third-party notices, including OpenSubtitles via OPUS, EFF and the common-password dataset. The common package notes uncertainty about the wordlist's specific terms and the scope of a public-domain dedication. Resolve distribution questions with the project owner before release.
- The raw estimator output contains the input and match tokens. Keep it inside a dedicated worker. No third-party feedback strings, diagnostics or raw matches reach React. No custom matchers, personal dictionaries, remote lookups, automatic copying or history functions are enabled. Category and pattern names come from a fixed local vocabulary. A worker isolates expensive processing but cannot protect against a compromised first-party application.
- English coverage is incomplete. Unfamiliar languages, names, private references and reuse can produce misleadingly high levels. No grade establishes an entropy bound, a breach result, a crack-time guarantee or standards compliance. Use synthetic input for development. Review the adapter, thresholds, data sources, browser memory lifetime and dependency updates independently before product integration.

## Release checks

The production startup script has a content hash in the page policy. It requests HTTPS on public HTTP addresses. The host must enforce HTTPS for the first response. A browser redirect alone cannot protect that response. Keep the hosted form endpoint public and credential-free. The page policy permits only the configured contact destination and, when enabled, the Plausible events endpoint for document fetches. The dedicated vocabulary worker operates separately.

The release signature scan checks source, built files and available Git history for several common key formats without printing values. Binary content, locally ignored environment files and unknown formats can escape detection. Handle a real exposure through provider revocation and rotation. Review deployed assets separately.
