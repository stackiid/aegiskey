# Security and threat model

Current assets are application code, the integrity of calculations and two low-sensitivity preferences. Later phases add generated passwords, checker input, ephemeral wordlists and support messages. Trust boundaries separate the browser runtime, the hosting origin, dependency/build tooling, external vocabulary and the support processor.

| Actor and path                                               | Asset                         | Likelihood / impact | Control and remaining exposure                                                                                              |
| ------------------------------------------------------------ | ----------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Compromised CDN script                                       | Browser state                 | Medium / high       | Ship local assets. A compromised first-party build could still execute code.                                                |
| Injected markup through input or route                       | DOM and visitor trust         | Medium / high       | Use React text rendering, fixed route titles and fixed links. Recheck all future API and contact fields.                    |
| Package publisher or compromised dependency                  | Build, client code            | Medium / high       | Exact versions, lockfile, audit and license notices. Advisories cannot detect all compromised releases.                     |
| Malformed or hostile word provider                           | CPU, vocabulary, availability | Medium / high       | No word integration ships yet. Gate it on byte limits, validation, quality and a local fallback.                            |
| Network interception                                         | Application integrity         | Medium / high       | Require HTTPS in production and secure context for generation. A compromised origin remains trusted by the browser.         |
| Clipboard reader or OS clipboard sync                        | Copied result                 | Medium / high       | Future copy must be explicit. A site cannot control clipboard history.                                                      |
| Bystander, camera or screen capture                          | Visible secret                | Medium / high       | Mask future results initially, support clear and suppress print. Websites cannot prevent capture.                           |
| Malicious extension or compromised shared device             | DOM and memory                | Medium / high       | Minimize exposure and lifetime. A privileged observer may still read process or DOM data.                                   |
| Accidental persistent settings, browser history or analytics | Secrets and metadata          | Medium / high       | Narrow storage API, route-only fragments, zero analytics and automated checks. Re-audit every new feature.                  |
| Contact spam or secret included in a message                 | Operator inbox, user data     | Medium / medium     | Contact is inactive. Add constrained fields, explicit submit, provider anti-abuse settings and a warning before activation. |
| Compromised build action or repository write access          | Published bundle              | Medium / high       | No live deployment in this checkpoint. Require least privilege, reviewed workflow pins and build provenance before release. |

## Randomness and entropy contract

Use Web Crypto in a secure context. For a bound N, reject samples in the incomplete upper interval before applying modulo N. Use uniform bounded draws for selection and Fisher-Yates indices. Never substitute a time-based or non-cryptographic source. When generation cannot proceed, return a non-sensitive failure.

The planner computes L × log2(N) for independent, equiprobable draws with replacement. A model requires a positive length and at least two eligible choices. Wordlist sizes in the planner are hypothetical. Required groups, repeated-digit restrictions, deterministic formatting and language patterns alter the distribution. Never copy the planner formula blindly into a constrained generator or a checker.

Keep future secrets in ephemeral state, outside telemetry, persisted data and URL construction. Clear a displayed secret and its derived result together. Immutable strings limit guarantees about erasure. Strength stages require an independently tested offline estimator.

## Verification

Source checks restrict persistence and dangerous rendering sinks. Browser tests monitor requests during planner interactions, allowed storage and route state. Later verify bounded-integer rejection, impossible constraints, word-source concurrency and byte limits, and absence of secret material in requests, logs and application storage. All are development checks. The product has no certification or independent security assessment.

References: [Web Crypto](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues), [NIST SP 800-63B-4](https://csrc.nist.gov/pubs/sp/800/63/b/4/final).

## Implemented engine review

The bounded sampler draws 32 bits up to a bound of 2^32. Larger safe integer bounds use 21 high bits plus 32 low bits. In both cases the retained interval has a size divisible by the bound. The last incomplete interval is retried. The sampler stops after 128 unsuccessful draws and returns a generic error if the native source fails. This cap changes availability under a faulty source while preserving the distribution of returned values.

An unconstrained PIN of length L has 10^L possibilities. The first digit can be zero. For the no-adjacent-repeat option, draw the first digit from ten choices and map each later index uniformly onto the nine remaining digits. The space is 10 × 9^(L-1). For a ban on all-identical results alone, resample the complete PIN, leaving 10^L - 10 possibilities. Length one is invalid under that restriction. The engine returns log2 of the appropriate count. There is no automatic clipboard write, history, logging or network operation.
