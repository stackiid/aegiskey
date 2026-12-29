# Privacy and support

[README](../README.md) · [Security reporting](../SECURITY.md) · [Deployment](07-deployment.md)

## What stays in the browser

Generating a result and analyzing a checker sample use local code. The page can download its own application assets, including a dictionary worker when someone opens the checker. Those requests do not contain the sample. A static host may still observe the address, browser information and timing of ordinary asset requests.

Generated values, checker input and contact drafts live in the current page session. The app does not maintain a password database. Copying and exporting create separate copies that the page cannot later recall. A visitor can also enter arbitrary information into the contact message. Keep all examples fictional.

## Preferences and analytics

[preferences.ts](../src/features/preferences.ts) uses two local storage keys.

| Key                      | Purpose                                                                |
| ------------------------ | ---------------------------------------------------------------------- |
| `aegiskey:notice-ack:v1` | Remembers the visitor's privacy choices, including essential-only mode |
| `aegiskey:theme:v1`      | Stores `light` or `dark` when theme persistence is allowed             |

The app sets no tracking cookies. Visitors can reopen **Privacy choices** from the footer. Disabling theme storage removes the saved theme. If storage is blocked, the interface can still apply a selection for the current visit.

Analytics are off by default. A maintainer can configure the public site in Plausible, set the repository variable `AEGIS_ANALYTICS` to `plausible` and rebuild with `SITE_URL`. [analytics.ts](../src/features/analytics.ts) requires permission, HTTPS, a matching site root and a known route. It suppresses reporting for Do Not Track set to 1 or Global Privacy Control set to true.

A permitted pageview sends the event name, site hostname and a URL built from the public route catalog to `https://plausible.io/api/event`. The request omits credentials and the referrer. It excludes query strings, fragments, form content and generator values. Revoking permission stops future reports. Remove the repository variable and rebuild to disable measurement for the site.

## Optional word refresh

Selecting online vocabulary permits a worker to request `https://random-word-api.herokuapp.com/word?number=100000`. The fixed GET request contains no chosen words, results or generator settings. The service receives normal network metadata and can affect which eligible words are available.

The [download code](../src/core/wordlist/download.ts) requires a successful HTTP 200 JSON response and limits decompressed content to 2 MiB. [Validation](../src/core/wordlist/validation.ts) accepts at most 100,000 string entries. It folds eligible ASCII words to lowercase and returns a membership mask against the bundled list. Repetition and remote ordering add no weight. At least 2,048 distinct approved words must remain.

A refreshed pool serves up to seven successful results. The eighth triggers another request, even within a batch. Concurrent callers can share a refresh. Canceling the last waiter abandons the request. A failed or timed-out refresh falls back to the local list after a maximum wait of ten seconds. The retry delay starts at 30 seconds and doubles to a five-minute cap. The standalone file always uses local words.

## Formspree configuration

The hosted form in [Contact.tsx](../src/pages/Contact.tsx) uses the public action `https://formspree.io/f/mnpvdnvd`. To change the destination, edit that literal action as the first attribute of the form. [vite.config.ts](../vite.config.ts) reads it to configure the production connection policy. Rebuild and rerun the integration checks after changing it. Never put a private provider key in the client.

The [public email and developer link](../src/app/contactDetails.ts) control the visible links. Configure and verify the recipient separately in Formspree. The offline preview only reviews and copies a draft. The development server can send a real message, so intercept requests when testing.

### Validation and delivery

| Field      | Rule                                                                  |
| ---------- | --------------------------------------------------------------------- |
| `name`     | Required, single line, up to 80 characters                            |
| `email`    | Required address with a domain, up to 254 characters                  |
| `category` | One of the topics defined in [contact.ts](../src/features/contact.ts) |
| `subject`  | Single line, 3-120 characters                                         |
| `message`  | 10-3,000 characters                                                   |
| `consent`  | Optional request for an email reply, submitted as `Yes` or `No`       |
| `_gotcha`  | Must stay empty                                                       |

The form focuses the first invalid field. It blocks a filled spam trap, a changed destination and duplicate clicks during submission. The request sends only the allowed form fields using POST, requests JSON and omits credentials and the referrer. Keep provider-side filtering active because client checks can be bypassed.

A successful JSON reply must have no `errors` field and include `ok: true` or, when `ok` is absent, a string `next`. The UI clears the draft after confirmation. It explains rejected fields for HTTP 400 or 422 and rate limiting for 429. A 15-second timeout leaves delivery uncertain. Check the provider before retrying. An accepted submission still needs a real inbox check before launch.
