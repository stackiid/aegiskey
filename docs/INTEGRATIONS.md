# Integrations

[README](../README.md) · [Privacy](../PRIVACY.md) · [Deployment](DEPLOYMENT.md)

The static host serves the pages, scripts, fonts, icons and dictionaries. Additional requests depend on a user action or a build setting. The standalone export embeds its assets and uses `connect-src 'none'`.

## Passphrase vocabulary

The [passphrase screen](../src/features/generators/PassphraseGenerator.tsx) starts with the local list. Selecting **Refresh online when generating** changes the next generation request. Selecting the option alone sends nothing to the provider.

When a refresh is due, a [dedicated worker](../src/core/wordlist/validate.worker.ts) makes a fixed GET request to Random Word API with `number=100000`. The [downloader](../src/core/wordlist/download.ts) omits credentials and referrer information, refuses redirects and limits the response to 2 MiB. It checks both a declared length, when present, and the bytes actually read.

[Validation](../src/core/wordlist/validation.ts) requires a nonempty JSON array with at most 100,000 strings. Entries must match a bundled word after case folding to participate. The worker returns a membership flag for each local word. Duplicates add no weight and provider order has no effect. The selected pool must contain at least 2,048 distinct eligible words.

The [service](../src/core/wordlist/service.ts) shares one pending refresh between callers and uses an accepted pool for up to seven phrases. A batch of eight may therefore use two different pools. The refresh deadline is ten seconds. A failed refresh falls back to the local list and delays the next attempt by 30 seconds. Repeated failures double that delay up to five minutes. Canceling the last waiting request stops the job without adding a delay.

## Contact form

[Contact.tsx](../src/pages/Contact.tsx) contains the public Formspree action. [Vite](../vite.config.ts) reads the same action when generating the connection policy. Rebuild after changing the destination. The offline file provides a draft for review and copying.

The [form handler](../src/features/contact.ts) trims the fields before validation and submission.

| Field            | Requirement                                 |
| ---------------- | ------------------------------------------- |
| Name             | One line, 1-80 characters                   |
| Email            | Address with a domain, up to 254 characters |
| Topic            | A listed topic, submitted as `category`     |
| Subject          | One line, 3-120 characters                  |
| Message          | 10-3,000 characters                         |
| Reply preference | `Yes` or `No` in `consent`                  |

The form focuses the first invalid field. A filled spam trap, a changed destination or a pending submission blocks another request. The POST body contains only the fields above and an empty `_gotcha` field. The request omits browser credentials and the referrer.

A successful JSON response must omit `errors` and contain either `ok: true` or a string `next` with no `ok` field. Confirmation clears the draft. The form asks the user to review the fields after HTTP 400 or 422, or to wait after HTTP 429. A timeout after 15 seconds leaves delivery uncertain, so check before resending.

## Optional page counts

The default build omits the analytics endpoint. Setting `AEGIS_ANALYTICS` to `plausible` adds a metrics origin and permits requests to the Plausible event endpoint. [The reporting module](../src/features/analytics.ts) requires all of the following conditions.

- The current HTTPS root matches the configured deployment URL, including its path.
- The visitor has allowed page counts.
- Neither Do Not Track nor Global Privacy Control is active.
- The route exists in the public page catalog.

A pageview contains the event name, domain and URL reconstructed from that catalog. Form contents, generator settings, checker input, query strings and fragments are excluded. The request uses no credentials or referrer. Withdrawal stops subsequent reports.

## Preferences

[preferences.ts](../src/features/preferences.ts) reads and writes two local storage keys. `aegiskey:notice-ack:v1` records the privacy choice. `aegiskey:theme:v1` holds the selected theme when remembering it is permitted. **Essential only** removes the theme entry. Blocked storage leaves the active tab usable.

Use the [browser tests](../tests/e2e/) to exercise integrations with intercepted traffic. A test of a private draft should never submit to the configured inbox.
