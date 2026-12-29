# Security policy

## Reporting a vulnerability

Email [iubaidahmad303@gmail.com](mailto:iubaidahmad303@gmail.com) with the subject **AegisKey security report**. Send a short description privately before publishing sensitive details. Ordinary email can be forwarded or retained. Ask for a suitable transfer method before sharing confidential evidence.

Include the affected page, release or commit if known, browser, operating system and whether you used the hosted site or standalone preview. Explain what you expected, what you observed and how to reproduce it with disposable input. Describe the potential impact and whether you can reproduce it with extensions disabled.

Never send passwords, generated results, private keys, recovery codes or access tokens. Redact URLs, screenshots and logs. If a real credential may have been exposed, replace it through the service that issued it. Clearing AegisKey cannot invalidate a credential elsewhere.

## What to report

Prioritize issues that could change the output distribution, expose a value, mislead a visitor about delivery or run untrusted code. Examples include a result appearing after navigation, a checker sample in a network request, an accepted vocabulary entry outside the local list or executable markup from a support response.

Report ordinary layout or navigation issues through **Contact and support**. Use the private address above when a visual or accessibility defect could reveal information, such as a screen reader announcing a masked result.

## Security boundaries

| Area        | Control                                                                   | Remaining exposure                                                                                          |
| ----------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Generation  | Browser Web Crypto, bounded rejection sampling and rule validation        | Anyone who controls the browser or delivered code can influence results.                                    |
| Display     | Masking, explicit reveal, clearing on departure and neutral notifications | A visible result can be observed or captured.                                                               |
| Analysis    | Local worker, bounded input, rejection of stale responses                 | A pattern estimate cannot establish uniqueness or exposure history.                                         |
| Network     | Explicit integrations and restricted production connections               | Hosting and provider services receive network metadata. A user can type private information into a message. |
| Persistence | Limited preference storage, explicit copy and confirmed export            | Clipboard managers, synced folders and backups can retain copies.                                           |

JavaScript cannot guarantee erasure of every string from process memory. A worker separates work from the UI thread. It shares the trust placed in the application. No local control protects a user from malicious extensions, a compromised device or a modified release.

## Maintainer response

1. Reproduce the issue on an isolated local build using synthetic values. Record affected versions and whether the standalone and hosted builds differ.
2. For a possible data leak, limit further exposure first. Disable the affected integration or restore a reviewed build while investigating. Keep reproduction details out of public CI logs.
3. Correct the underlying rule or data path and add a regression test for both failure and recovery. Check the [generation model](docs/04-generation.md) and [network boundaries](docs/05-privacy-and-support.md) for related cases.
4. Run the [release checks](docs/06-testing.md) on a clean checkout. Inspect compiled files and the exported HTML as well as source. Rotate any exposed credential at its provider.
5. Record the impact, affected builds and recovery steps in the [changelog](CHANGELOG.md) when disclosure is appropriate. Confirm the published build after rollback or remediation.

No response deadline, bounty or supported-version schedule is specified. Use the latest reviewed release when reproducing a report and identify older affected releases if known.
