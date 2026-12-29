# Generation and estimation

[README](../README.md) · [User guide](01-user-guide.md) · [Security policy](../SECURITY.md)

## Uniform integer selection

Every engine uses [random.ts](../src/core/crypto/random.ts). A call to `randomInteger(m)` requires a positive safe integer, a secure browser context and `crypto.getRandomValues`. The sampler uses a range `R` of 2^32 for smaller bounds and 2^53 for larger ones. A 53-bit draw combines 21 bits from one word with 32 bits from another.

The cutoff is `R - (R % m)`. Samples at or above the cutoff are discarded. Each remaining residue has the same number of representatives, so applying `sample % m` gives a uniform integer from zero through `m - 1`. For example, drawing a digit from a 32-bit word rejects the last six values. The sampler stops after 128 unsuccessful draws. A missing or failing random source stops generation.

## Character and custom passwords

[alphabet.ts](../src/core/engine/alphabet.ts) defines the standard groups. The symbol set is `!$%^&*@~#-_?`. The lookalike filter removes `Il1O0o`. [character.ts](../src/core/engine/character.ts) filters eligible entries, deduplicates the pool and checks that required groups fit.

Custom entries are literal Unicode characters. Each input is limited to 1,024 UTF-16 units before NFC normalization and 512 code points afterward. The validator rejects remaining marks, separators, control and other disallowed Unicode categories, including default-ignorable characters. Lowercase letters, uppercase letters and decimal digits form three disjoint groups. Other eligible characters enter the fourth group.

Capitalization samples an uppercase prefix independently. That position fulfills any uppercase requirement. The body uses the remaining allowed groups. The planner rejects empty required pools, conflicting lengths and configurations with only one possible output.

### Why requiring groups changes the estimate

For an unconstrained body of `n` positions and `N` equally likely characters, the estimate is `n * log2(N)` bits. The quick tool at length 16 uses 62 characters and gives approximately 95.3 bits.

Suppose the body must cover `k` disjoint groups of sizes `s_i`. The engine draws one character per required group, fills the other positions from the full pool, then shuffles with Fisher-Yates. Different valid strings can have different probabilities under that procedure.

For a particular eligible body `x`, let `c_i` count its characters in required group `i`. The probability follows from the placements of the required draws.

```text
falling(n, k) = n * (n - 1) * ... * (n - k + 1)
P(x) = product(c_i) / (falling(n, k) * product(s_i) * N^(n - k))
```

There are `falling(n, k)` ordered placements of the tagged draws and `product(c_i)` compatible placements for this body. The highest probability occurs when the required counts divide the available positions as evenly as possible. The planner reports min-entropy, `-log2(max P(x))`. An independent prefix with `U` choices adds `log2(U)` bits. An empty body contributes zero.

## Numeric PINs

[pin.ts](../src/core/engine/pin.ts) builds a string to preserve leading zeroes. For length `n`, take the base-two logarithm of the applicable count.

| Rule                               | Eligible strings         |
| ---------------------------------- | ------------------------ |
| All digits allowed                 | `10^n`                   |
| No equal adjacent digits           | `10 * 9^(n - 1)`         |
| Exclude all-identical strings only | `10^n - 10` for `n >= 2` |

The adjacent rule maps each subsequent draw to the nine digits other than the preceding one. For two or more digits this also prevents an all-identical result. The identical-only rule rejects whole candidates and caps retries at 128.

## Passphrases

[WordPool](../src/core/engine/passphrase.ts) validates unique lowercase words of three to nine ASCII letters. Sampling with replacement contributes `log2(W)` bits per word for a pool of size `W`. Preventing repeats uses a sparse partial shuffle. The successive pool sizes are `W`, `W - 1` and so on.

[Phrase rules](../src/core/engine/phraseRules.ts) count independent random digit and symbol draws at each insertion point. Fixed letter case and separators add no bits. The estimate conservatively omits any contribution from choosing a random gap. It withholds the total for joined multiword phrases because boundaries can be ambiguous.

The bundled vocabulary comes from the EFF large list. [The preparation script](../scripts/prepare-wordlist.mjs) checks the input digest and expects 7,772 distinct eligible entries. For a deliberate rebuild, place the original `eff_large_wordlist.txt` in the working directory and run `node scripts/prepare-wordlist.mjs eff_large_wordlist.txt`. Review the diff and preserve the [source credit](../public/notices/wordlist.txt).

## Strength checker

The [checker model](../src/core/strength/model.ts) converts an estimated guess count into six bands. The boundaries are 1,000, 1 million, 100 million, 10 billion and 100 trillion guesses. The model uses common and English dictionaries. It can miss patterns in other languages. Its score is independent of the generator's probability calculation and gives no information about reuse or prior disclosure.
