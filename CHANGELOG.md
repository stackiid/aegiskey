# Changelog

This record follows the project's release names. The package manifest uses three-part versions, so release 5.5 corresponds to `5.5.0`. Dates refer to packaged milestones.

## 5.5 - 13 December 2026

- Released the original code and documentation under the [MIT License](LICENSE) and declared the license in the package metadata.
- Added the project license to the hosted notices and offline export. The terms page now offers the full text in both builds.
- Added a release check that compares the hosted license with the repository copy. The third-party notices remain separate.

## 5.4 - 13 December 2026

### Brand and contact

- Updated the home page, search description, social preview image and social image descriptions to **Protection You Can Feel. Privacy You Can Trust.**
- Adjusted the two lines of the home heading to fit the available column on phones and wider screens.
- Renamed the contact and footer links to **About the developer**. Both still open the same site.
- Removed the inline service disclosure and policy link below the message fields. The full privacy page remains linked from the footer and contact resources. Hosted submission and offline draft behavior are unchanged.

### Documentation and verification

- Rewrote the README with three left-to-right diagrams covering batch generation, application architecture and publication.
- Consolidated the guides into seven documents. Support configuration now lives in [Privacy and support](docs/05-privacy-and-support.md) and the launch checklist in [Deployment](docs/07-deployment.md).
- Added dedicated [security reporting](SECURITY.md) and [contribution](CONTRIBUTING.md) instructions.
- Standardized dash punctuation across the project and added checks for the heading, social metadata, developer links and contact layout.

## 5.3 - 13 December 2026

- Connected the hosted contact form to the public Formspree endpoint. Added direct email and developer links.
- Kept the header mounted during navigation so the mobile menu can open, close and reverse smoothly.
- Added a centered shield loader, delayed route feedback and a retry option for a stalled startup.
- Removed visible version labels while retaining the existing preference keys. Added coverage for interrupted transitions, startup failures and recovery.

## 5.2 - 13 December 2026

- Added the shield favicon, five PNG sizes, web manifest and compressed social card.
- Introduced gradual theme changes, saved preferences, privacy choices and optional Plausible reporting.
- Generated static documents for twelve routes, along with social metadata, a custom 404, robots rules and a hosted sitemap. Added a public HTTP upgrade at startup.
- Split checker assets from startup and added checks for release metadata, performance, secret patterns and form spam handling.

## 5.1 - 12 December 2026

- Adopted the 5.x release numbering after 0.5.0.
- Replaced native selectors with shared themed controls and styled scrollbars. Fixed header positioning and lock spacing. Expanded footer navigation.
- Added notifications and a support form with validation, draft review, reply preference and failure recovery.
- Added automated verification and a manual GitHub Pages deployment workflow.

## 0.5.0 - 12 December 2026

- Connected Character Password, Passphrase, Numeric PIN and Custom Password to their generation engines.
- Added batch results, per-item and group actions, confirmation before plain-text export, and automatic invalidation when settings change.
- Expanded rule validation and tested unavailable randomness, cancellation and vocabulary fallback.

## 0.4.0 - 12 December 2026

- Added the local strength checker with an English pattern model, six feedback levels and bounded input.
- Moved estimation to a worker with timeout, cancellation and stale-result protection.

## 0.3.0 - 12 December 2026

- Introduced passphrase generation, an embedded vocabulary and optional online refresh.
- Added validation against the bundled word list, request sharing, cancellation and fallback behavior.

## 0.2.0 - 12 December 2026

- Added animated controls and previews to the format planner.
- Expanded character generation with capitalization, exclusions, custom alphabets and required groups.

## 0.1.0 - 11 December 2026

- Established the React and TypeScript application, responsive layout, themes and page navigation.
- Added the first local random sampling functions, format models and tests.
