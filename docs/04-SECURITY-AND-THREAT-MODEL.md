# Security and threat model

Current assets include checker input, derived results, application code, the integrity of calculations and two preferences. Later integration adds generated passwords, ephemeral wordlists and support messages. Trust boundaries separate the browser runtime, the hosting origin, dependency/build tooling, external vocabulary and the support processor.

| Actor and path                                               | Asset                         | Likelihood / impact | Control and remaining exposure                                                                                              |
| ------------------------------------------------------------ | ----------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Compromised CDN script                                       | Browser state                 | Medium / high       | Ship local assets. A compromised first-party build could still execute code.                                                |
| Injected markup through input or route                       | DOM and visitor trust         | Medium / high       | Use React text rendering, fixed route titles and fixed links. Recheck all future API and contact fields.                    |
| Package publisher or compromised dependency                  | Build, client code            | Medium / high       | Exact versions, lockfile, audit and license notices. Advisories cannot detect all compromised releases.                     |
| Malformed or hostile word provider                           | CPU, vocabulary, availability | Medium / high       | Bound the response, isolate JSON parsing, allow only known words, require a minimum count and fall back locally.            |
| Network interception                                         | Application integrity         | Medium / high       | Require HTTPS in production and secure context for generation. A compromised origin remains trusted by the browser.         |
| Clipboard reader or OS clipboard sync                        | Copied result                 | Medium / high       | Future copy must be explicit. A site cannot control clipboard history.                                                      |
| Bystander, camera or screen capture                          | Visible secret                | Medium / high       | Mask checker input initially, support Clear and suppress print. Websites cannot prevent capture.                            |
| Malicious extension or compromised shared device             | DOM and memory                | Medium / high       | Minimize exposure and lifetime. A privileged observer may still read process or DOM data.                                   |
| Accidental persistent settings, browser history or analytics | Secrets and metadata          | Medium / high       | Narrow storage API, route-only fragments, zero analytics and automated checks. Re-audit every new feature.                  |
| Contact spam or secret included in a message                 | Operator inbox, user data     | Medium / medium     | Contact is inactive. Add constrained fields, explicit submit, provider anti-abuse settings and a warning before activation. |
| Compromised build action or repository write access          | Published bundle              | Medium / high       | No live deployment in this checkpoint. Require least privilege, reviewed workflow pins and build provenance before release. |

## Randomness and entropy contract

Use Web Crypto in a secure context. For a bound N, reject samples in the incomplete upper interval before applying modulo N. Use uniform bounded draws for selection and Fisher-Yates indices. Never substitute a time-based or non-cryptographic source. When generation cannot proceed, return a non-sensitive failure.

The planner computes L × log2(N) for independent, equiprobable draws with replacement. A model requires a positive length and at least two eligible choices. The passphrase planner defaults to the local edition and offers a separate hypothetical size. Required groups, repeated-digit restrictions, deterministic formatting and language patterns alter the distribution. Never copy the planner formula blindly into a constrained generator or a checker.

Keep secrets in ephemeral state, outside telemetry, persisted data and URL construction. Clear a displayed secret and its derived result together. Immutable strings limit guarantees about erasure.

## Verification

Source checks restrict persistence and dangerous rendering sinks. Browser tests monitor requests during planner interactions, allowed storage and route state. The engine tests cover bounded-integer rejection, impossible constraints, refresh concurrency and byte limits. Recheck requests, logs and application storage when wiring generators into the UI. All are development checks. The product has no certification or independent security assessment.

References: [Web Crypto](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues), [NIST SP 800-63B-4](https://csrc.nist.gov/pubs/sp/800/63/b/4/final).

## Implemented engine review

The bounded sampler draws 32 bits up to a bound of 2^32. Larger safe integer bounds use 21 high bits plus 32 low bits. In both cases the retained interval has a size divisible by the bound. The last incomplete interval is retried. The sampler stops after 128 unsuccessful draws and returns a generic error if the native source fails. This cap changes availability under a faulty source while preserving the distribution of returned values.

An unconstrained PIN of length L has 10^L possibilities. The first digit can be zero. For the no-adjacent-repeat option, draw the first digit from ten choices and map each later index uniformly onto the nine remaining digits. The space is 10 × 9^(L-1). For a ban on all-identical results alone, resample the complete PIN, leaving 10^L - 10 possibilities. Length one is invalid under that restriction. The engine returns log2 of the appropriate count. There is no automatic clipboard write, history, logging or network operation.

## Character and custom alphabets

The isolated generators treat each input as a literal set. They reject whitespace, non-ASCII input, control characters and oversized lists. Each distinct eligible character has a single slot. An explicit exclusion wins over any permission. Empty pools, duplicate or unavailable required groups, insufficient positions and rules with only one possible output fail before the first draw. Error messages omit user data.

Capitalize draws the first character from the filtered uppercase set. The remaining positions can use lowercase letters, digits and symbols as enabled. An uppercase requirement is then already satisfied. Only the remaining positions participate in shuffling. The mixed, lowercase, uppercase and no-letter policies use the full length for the selected pool.

### Probability model

The engine reports **min-entropy** in bits, the negative base-two logarithm of the probability of the most likely string. Independent uniform draws give the familiar length times log2(pool size). The planner uses only this independent case.

For the remaining n slots, let N be the pool size and k the number of required, disjoint groups. First draw one character from each required group of size sᵢ, then fill the other n - k slots independently from N choices. Shuffle these n tagged draws with Fisher-Yates.

In a particular valid string, let cᵢ count the occurrences of required group i. The k tagged positions have n × (n - 1) × ... × (n - k + 1) possible ordered placements. Exactly the product of the cᵢ values can yield that string. Its probability therefore equals

```text
product(cᵢ) / (ordered placements × product(sᵢ) × N^(n - k))
```

With k positive, that probability is largest when all n positions are in required groups and the k counts differ by at most one. Moving a unit from a larger count to a smaller one increases their product whenever they differ by two or more. The implementation sums the corresponding logarithms. A separately chosen initial letter contributes log2 of the eligible uppercase count. An empty tail contributes zero.

This calculation assumes unbiased independent selections, a uniform shuffle and disjoint groups. A change to grouping, ordering or repetition rules requires a new probability analysis. The calculation describes the generator distribution and cannot measure a human-chosen password.

## Passphrase distribution and provider controls

The client accepts HTTP 200 and JSON from one fixed endpoint. Both the declared and streamed response sizes must fit within 2 MiB, which allowed headroom above the observed 1,186,410-byte response. The worker decodes strict UTF-8 and checks for a nonempty array of up to 100,000 strings. A non-string invalidates the batch. Entries outside three to nine ASCII letters are discarded before lowercasing. Whitespace is never trimmed from provider words. Each approved entry sets one membership flag. Order, duplicates, case variants and unknown entries cannot weight draws. The worker returns only flags indexed by local vocabulary order.

A remote membership set needs at least 2,048 eligible entries, a project floor of 11 bits per independent word. Smaller pools, missing worker support, transport errors, failed validation and timeouts select the local vocabulary. A provider can still choose a subset or observe refresh timing. Review both tradeoffs before activation. The generator fails closed when Web Crypto is unavailable. Provider availability never changes the randomness source.

For W independent word selections with replacement from N eligible words, the word contribution is W × log2(N). Case is deterministic. The separator is one non-letter and non-digit, so word boundaries are recoverable. For each addition position there are 10 choices for an enabled digit and 12 for an enabled symbol. If both are chosen, the digit comes first. End placement adds one position. Between placement adds W - 1 positions, each immediately before a fixed separator. Thus both options together add log2(120) per position. Even a symbol equal to the separator is distinguishable by position. No entropy credit is assigned to fixed characters, API request size or provider ordering.

## Strength engine review, 12 December 2026

- Checked package versions and activity in the npm registry. The three direct packages showed updates in November 2026. The lockfile pins @zxcvbn-ts/core 4.3.0, @zxcvbn-ts/language-common 4.2.0 and @zxcvbn-ts/language-en 4.1.2. The two additional dependencies are @zxcvbn-ts/dictionary-compression 3.0.1 and fastest-levenshtein 1.0.16. The dependency audit reported no known vulnerabilities at this checkpoint.
- Checked the [upstream source and license](https://github.com/zxcvbn-ts/zxcvbn), [configuration](https://zxcvbn-ts.github.io/zxcvbn/guide/options/) and [result structure](https://zxcvbn-ts.github.io/zxcvbn/guide/getting-started/). The packages declare MIT for code. **public/notices/strength.txt** preserves the publisher's dictionary provenance and third-party notices, including OpenSubtitles via OPUS, EFF and the common-password dataset. The common package notes uncertainty about the wordlist's specific terms and the scope of a public-domain dedication. Resolve distribution questions with the project owner before release.
- The raw estimator output contains the input and match tokens. Keep it inside a dedicated worker. No third-party feedback strings, diagnostics or raw matches reach React. No custom matchers, personal dictionaries, remote lookups, automatic copying or history functions are enabled. Category and pattern names come from a fixed local vocabulary. A worker isolates expensive processing but cannot protect against a compromised first-party application.
- English coverage is incomplete. Unfamiliar languages, names, private references and reuse can produce misleadingly high levels. No grade establishes an entropy bound, a breach result, a crack-time guarantee or standards compliance. Use synthetic input for development. Review the adapter, thresholds, data sources, browser memory lifetime and dependency updates independently before product integration.
