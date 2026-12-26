# Product requirements

AegisKey helps people choose and eventually generate credentials privately. The current interface includes a format planner and a preview of the local strength checker. It lets an account holder compare formats, a developer model an alphabet restriction, and a privacy-conscious user see what their browser stores. The planner accepts numbers and fixed options. It never needs a real password.

## Delivered acceptance cases

| User story                      | Observable result                                                                                                                                                            |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compare formats for a site      | Four linked models and a comparison table explain the intended use and length unit.                                                                                          |
| Explore character length        | The home instrument recalculates theoretical entropy immediately. Its information dialog explains every assumption.                                                          |
| Model site restrictions         | Character groups contribute 26, 26, 10 and 12 distinct choices. The custom model accepts an explicit alphabet size.                                                          |
| Exclude lookalikes              | A switch removes I, l, 1, O, 0 and o from eligible groups. Text counts accompany the color segments.                                                                         |
| Reduce animation                | Changes to the device motion preference take effect while preserving the current length and selection.                                                                       |
| Explore memorable passwords     | Choose the offline model or a hypothetical list size. Case, separators, extra digits, symbols and their placement update a non-secret pattern and estimate.                  |
| Check word and character counts | A single word has no gaps. The offline model shows the possible character range. Hypothetical pools do not assume word lengths.                                              |
| Enter an invalid model          | Zero length, an empty pool or an invalid custom size remove the estimate and show a correction.                                                                              |
| Test a sample locally           | The field starts masked. Six labeled stages, character count, categories, patterns and suggestions update after editing. Entries above 256 UTF-16 units produce no estimate. |
| Discard a check                 | Clear removes the entry and analysis, masks the replacement field and restores focus. Leaving the route also discards the check.                                             |
| Use the app on a shared browser | Model settings reset on page exit. Theme and notice acknowledgement are the only persistent preferences.                                                                     |

## Four delivery phases

1. **Foundation.** Routes, brand, interactive educational content, design primitives, privacy boundaries, tests and documentation.
2. **Engine.** Secure bounded selection, character and PIN engines, passphrase assembly, wordlist lifecycle, local strength analysis and their independent tests.
3. **Product integration.** Wire tested engines into pages, mask results, handle explicit copy and clear, and configure the user-initiated support form.
4. **Release.** Complete independent reviews, package and host checks, CI/CD, accessibility and browser verification, operator/legal details, and verified deployment.

The intended ranges are 0 to 74 for characters, 0 to 20 for words and 0 to 64 for PIN digits. Zero never creates a result. The application must degrade safely when browser APIs or storage are unavailable. A password vault, credential sync, tracking and server-side password generation are outside the product scope.

The working name is provisional. The owner must select the public repository, license, support recipient and operator details before release. The initial character planner uses mixed-case letters and digits. The separate character engine defaults to an uppercase initial followed by lowercase letters or digits. Any future generation interface must state the selected capitalization policy and display the matching estimate.
