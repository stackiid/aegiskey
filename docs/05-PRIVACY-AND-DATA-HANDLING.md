# Privacy and data handling

| Data                                                | Location and lifetime                                           | Recipient                                                 |
| --------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------- |
| Settings, allowed alphabet, exclusions and estimate | Component state or derived value until a route change or reload | Current tab                                               |
| Current generated batch                             | Component memory until replaced, cleared or the page exits      | Current tab                                               |
| Explicit Copy                                       | Clipboard after an accepted user action                         | Operating system and clipboard history                    |
| Confirmed text download                             | Unencrypted local file                                          | Browser download destination                              |
| Checker entry                                       | Native input and temporary worker message during analysis       | Current tab and dedicated local worker                    |
| Strength report                                     | In-memory level, counts, category names and pattern labels      | Current tab                                               |
| Opt-in theme override                               | aegiskey:theme:v1, light or dark                                | Origin-local browser storage                              |
| Privacy choice                                      | aegiskey:notice-ack:v1, choice code                             | Origin-local browser storage                              |
| App files and request metadata                      | Normal HTTP requests and host/browser cache policy              | Hosting provider                                          |
| Contact message                                     | Temporary state until accepted, cleared by navigation or closed | On explicit Send message, Formspree and the site operator |
| External reference navigation                       | Only after a person follows a link, with referrer suppressed    | Destination site                                          |

The two storage keys are private implementation details behind a narrow preference API. Exceptions during reads or writes leave working in-memory behavior. Invalid stored values fall back to system preference or an unacknowledged notice. Clearing origin data resets saved choices. The application sets no cookies and registers no service worker.

The notice explains local processing. Essential only removes any saved theme. Remember theme enables saving the chosen theme. Neither choice permits analytics. The footer opens Privacy choices. A previous acknowledgement alone grants no optional consent.

The optional Plausible setting is available only on the configured HTTPS site. An explicit opt-in permits a pageview event containing the public hostname and a path from the fixed page list. The request omits query strings, fragments, referrers, credentials, form contents, results and generator settings. The provider still sees network metadata. Do Not Track and Global Privacy Control suppress this feature. Withdrawal stops future reports and does not delete previous totals. See [Plausible’s data policy](https://plausible.io/data-policy).

Normal host access logs are outside the application's control. Production operator identity, retention, deletion requests and rights contact depend on the chosen operator and jurisdiction.

## Generator and wordlist data

The current batch stays in its generator session. Hidden results are represented by a fixed mask. Show renders the text and Hide removes it. Changing controls, clearing, regenerating or leaving the tool drops the previous batch. The application does not automatically copy, download, transmit, analyze or keep a history of results. Explicit Copy and confirmed text export create copies the app cannot recall.

The single-file HTML embeds the built-in vocabulary. The hosted app loads it as a same-origin static asset. Only the hosted version offers online refresh, which defaults off. The vocabulary worker in **src/core/wordlist/validate.worker.ts** uses **download.ts** for a fixed GET to Random Word API. It sends no settings, checker input or generated output, omits credentials and referrer, disables caching and rejects redirects. The provider can observe the IP address and timing. A worker returns membership flags. Approved words and usage counters stay in memory.

## Checker data

The checker has no form, field name, submission endpoint or automatic clipboard action. It requests that browsers disable autofill, autocorrection and spellcheck. A browser or password manager may override those hints. The site loads one static dictionary module when the checker opens. Its address contains no input. The offline HTML already contains the module. There is no breach lookup.

The page replaces the grade on every edit and hides revealed text when the document becomes hidden. Clear empties and replaces the input, resets the report and terminates the worker. Leaving the route or a page-hide event also drops the check. JavaScript cannot guarantee the erasure of every transient string in browser memory. Keep live account credentials out of development checks.

## Contact data

A configured public Formspree action receives the six contact fields and an empty spam trap on explicit submission. It can also receive network metadata. Browser code omits cookies and referrer. The offline file and unconfigured builds support local draft review. Copy draft explicitly writes the draft to the clipboard. The operator must set and disclose retention terms, verify provider controls, and honor reply preferences.

Clipboard history, downloaded files and privileged browser extensions are outside the application's control.

The support address and portfolio URL are public links. Clicking the email address opens the visitor’s configured mail application. The portfolio is an external link with a suppressed referrer. The contact form remains a separate delivery channel. The support email shown on the page cannot change a Formspree recipient.
