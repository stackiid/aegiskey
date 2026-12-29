# Generation and estimates

[README](../README.md) · [User guide](USER_GUIDE.md) · [Vocabulary refresh](INTEGRATIONS.md#passphrase-vocabulary)

A generator can estimate the randomness in its choices because it knows the rules and the eligible pool. The strength checker receives only a sample. It uses a separate model to estimate how many guesses familiar patterns might require.

## Random choices

All engines use [random.ts](../src/core/crypto/random.ts). The sampler requires a secure browser context and `crypto.getRandomValues`. Missing or failing Web Crypto stops generation.

For a bound `m`, the sampler chooses a range `R` of either `2^32` or `2^53`. It discards draws at or above `R - (R % m)`. The remaining range divides evenly into groups of size `m`, so reducing a retained draw modulo `m` gives each index the same number of possible source values. The sampler raises an error after 128 rejected draws.

## Character passwords

[Quick password](../src/components/Explorer.tsx) chooses each position independently from 62 letters and digits. With 16 positions the displayed estimate is `16 × log2(62)`, about 95.3 bits.

The [character planner](../src/core/engine/character.ts) removes duplicates and exclusions before drawing. **Capitalize first letter** reserves an independent uppercase draw for the first position. That draw satisfies any uppercase requirement. Only lowercase letters, enabled digits and enabled symbols remain available for later positions.

The [standard alphabet](../src/core/engine/alphabet.ts) contains 26 lowercase letters, 26 uppercase letters, ten digits and the symbols `!$%^&*@~#-_?`. The lookalike filter removes `Il1O0o`. A required group must retain at least one eligible member. All required draws must fit.

### Custom alphabets

The engine reads the allowed and excluded lists as literal text. Each input is limited to 1,024 UTF-16 units before NFC normalization and 512 code points afterward. It rejects remaining combining marks, separators, control and other Unicode category C characters, and default-ignorable code points.

The four categories are lowercase, uppercase, decimal digits and all other accepted characters. For example, an accepted letter with no case belongs to **Symbols / other**. Exclusions take precedence over the allowed list.

### Required groups

If the body has `n` positions and a pool of `N` characters, independent unrestricted choices contribute `n × log2(N)` bits. With required groups the engine draws one member from each required group, fills the remaining positions from the complete pool and shuffles the body.

That procedure can give two valid results different probabilities. The displayed min-entropy uses the probability of the most likely result. For `k` disjoint required groups, let `s_i` be the size of group `i` and `c_i` the number of its members in a particular body `x`.

```text
placements = n × (n - 1) × ... × (n - k + 1)
P(x) = product(c_i) / (placements × product(s_i) × N^(n - k))
min-entropy = -log2(max P(x))
```

Each mandatory draw can occupy any matching position. The product of these counts is largest when the required categories divide the positions as evenly as possible. A separate uppercase prefix with `U` eligible choices contributes another `log2(U)` bits.

## Numeric PINs

[PIN generation](../src/core/engine/pin.ts) constructs a string so a leading zero stays in place. The estimate takes the base-two logarithm of the applicable count.

| Restriction for a PIN of length `n`     | Eligible PINs            |
| --------------------------------------- | ------------------------ |
| None                                    | `10^n`                   |
| No equal neighbors                      | `10 × 9^(n - 1)`         |
| Exclude only PINs with identical digits | `10^n - 10` for `n >= 2` |

With the neighbor rule enabled, each later digit is chosen from the nine digits different from the previous one. For two or more positions this also excludes identical-digit PINs. The identical-only rule rejects a whole candidate when necessary, with a limit of 128 attempts.

## Passphrases

The [word pool](../src/core/engine/passphrase.ts) contains unique lowercase words of three to nine ASCII letters. For a pool of `W` words, each independent selection contributes `log2(W)` bits. **Prevent repeated words** uses a partial shuffle. Available choices decrease from `W` to `W - 1` and so on.

[Phrase rules](../src/core/engine/phraseRules.ts) count independent digit and symbol draws at each insertion point. Fixed separators and capitalization contribute zero bits. The estimate omits the choice of a random gap. Multiple words without a separator can produce ambiguous boundaries, so the interface withholds the total in that case.

The bundled pool has 7,772 entries. The [preparation script](../scripts/prepare-wordlist.mjs) checks the original EFF file digest and the filtered word count. To reproduce the list from the [credited source](../public/notices/wordlist.txt), place the original file at the project root and run `node scripts/prepare-wordlist.mjs eff_large_wordlist.txt`. This command rewrites the local vocabulary.

## Strength checker

The [estimator](../src/core/strength/analyze.ts) uses zxcvbn-ts with common and English dictionaries. The [display model](../src/core/strength/model.ts) assigns levels at the following lower bounds.

| Level       | Minimum estimated guesses |
| ----------- | ------------------------: |
| Very Weak   |                         1 |
| Weak        |                     1,000 |
| Fair        |                 1,000,000 |
| Good        |               100,000,000 |
| Strong      |            10,000,000,000 |
| Very Strong |       100,000,000,000,000 |

The report can also flag a repeated character, sequence or keyboard row. Supplemental hints leave the level unchanged. The model can miss personal references and patterns in other languages. It performs no breach lookup.
