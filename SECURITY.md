# Security policy

## Report a vulnerability privately

Email [iubaidahmad303@gmail.com](mailto:iubaidahmad303@gmail.com) with **AegisKey security report** in the subject. Start with a brief description of the impact. Arrange a suitable way to share confidential evidence before sending it.

Include enough information to reproduce the issue.

- The affected tool and whether you used the website, a local build or the offline file
- Browser, operating system and commit identifier if available
- The smallest set of steps that triggers the behavior with invented input
- What you expected, what happened and whether you could repeat it

Leave credentials, generated values, recovery codes, tokens and private keys out of reports. Remove identifying details from logs and URLs. Keep sensitive findings out of public issues and build logs.

If a real credential may have been exposed, replace it at the service that issued it. **Clear** only affects the current AegisKey session.

## What belongs in a security report

Report unexpected disclosure, changes to the distribution of generated values, or behavior that could cause someone to rely on an incorrect result. Examples include a checker sample appearing in a request, a masked result being announced by a screen reader, or generation continuing after the random source fails.

Use [Support](SUPPORT.md) for general usage questions and display problems that do not expose private data.

## Scope of protection

The [random source](src/core/crypto/random.ts) requires a secure browser context and Web Crypto. The application stops generation if either is unavailable. The [result panel](src/features/generators/ResultPanel.tsx) masks new results and discards incomplete batches. The [checker](src/features/checker.ts) ignores replies to superseded requests.

These controls depend on the browser, device and delivered code. Extensions with page access, screen capture, clipboard history and readable downloads can expose values independently of the application. The strength estimate cannot establish whether a password has appeared in a breach.

## Maintainer response

1. Reproduce the report privately with synthetic input. Determine which routes and build outputs are affected.
2. If disclosure is ongoing, limit further exposure. Restore a reviewed build or disable the affected integration as appropriate.
3. Add a regression test that covers the failure and recovery. Inspect both the static site and standalone export using the [test guide](docs/TESTING.md).
4. Verify the correction on the affected surface. Document the impact and any action users need to take when the details can be shared safely.

See [Privacy](PRIVACY.md) for storage and network behavior and [Generation and estimates](docs/GENERATION.md) for the assumptions behind the displayed values.
