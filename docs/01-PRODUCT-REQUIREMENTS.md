# Product requirements

The application generates credentials in the browser. Users can select a format, set site-specific rules and create one local result or a batch. The overview also offers a simple random password. The separate strength checker takes a sample entered directly by the user.

## Delivered acceptance cases

| User story                      | Observable result                                                                                                                                                            |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Get started immediately         | The quick generator creates a mixed-case alphanumeric password at the selected length.                                                                                       |
| Generate character passwords    | Four groups, initial capitalization, optional mandatory groups, lookalike exclusion and literal exclusions feed the same calculation and generation rules.                   |
| Generate passphrases            | Real word pools supply 1 to 20 words. Separators and random additions have separate controls. A generated phrase reports its actual total character count.                   |
| Generate a PIN                  | Length, leading zeroes and repeat constraints survive generation, reveal, copy and export.                                                                                   |
| Meet custom requirements        | Literal allowed characters replace the hypothetical pool size. Exclusions, lookalike filtering and mandatory groups are validated before sampling.                           |
| Generate a batch                | Quantity accepts 1 to 20. Every result is independently generated. Matching results are possible. An error drops the entire batch.                                           |
| Understand a disabled action    | Zero length, an unusable pool, contradictory choices or missing secure randomness block the action with a reason.                                                            |
| Keep results private            | Output starts masked. Copy requires a deliberate action. A text download requires confirmation. Edits, Clear, tool changes and page exit discard results.                    |
| Reduce motion                   | Device preferences suppress motion while retaining all actions and current values.                                                                                           |
| Test a sample locally           | The field starts masked. Six labeled stages, character count, categories, patterns and suggestions update after editing. Entries above 256 UTF-16 units produce no estimate. |
| Discard a check                 | Clear removes the entry and analysis, masks the replacement field and restores focus. Leaving the route also discards the check.                                             |
| Use the app on a shared browser | Generator settings reset on page exit. Only privacy choices and a permitted theme persist.                                                                                   |

## Interface and support

The fixed header remains reachable while scrolling. The footer links to all twelve routes. Guide navigation moves focus without rewriting the address. A common combobox handles quantities, passphrase rules and the contact topic. Notifications use fixed text and never include user inputs or generated values.

Contact validates name, email, category, subject and message. Reply consent is optional. The unconfigured hosted build and portable HTML allow draft review and explicit clipboard copying. A hosted build with an approved Formspree action sends only the contact fields. Successful submission clears the form. Failure keeps the draft for correction.

## Four delivery phases

1. **Foundation.** Routes, brand, interactive educational content, design primitives, privacy boundaries, tests and documentation.
2. **Engine.** Secure bounded selection, character and PIN engines, passphrase assembly, wordlist lifecycle, local strength analysis and their independent tests.
3. **Product integration.** Wire tested engines into pages, mask results, handle explicit copy and clear, and configure the user-initiated support form.
4. **Release.** Complete independent reviews, package and host checks, CI/CD, accessibility and browser verification, operator/legal details, and verified deployment.

The intended ranges are 0 to 74 for standard characters, 0 to 128 for custom characters, 0 to 20 for words and 0 to 64 for PIN digits. Zero never creates a result. The application must degrade safely when browser APIs or storage are unavailable. A password vault, credential sync, cross-site tracking and server-side password generation are outside the product scope.

The working name is provisional. The Pages target is the repository named **project**. Confirm the license, support recipient and operator details before release. Public release requires independent review and deployment verification.
