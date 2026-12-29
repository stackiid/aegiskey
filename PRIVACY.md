# Privacy in AegisKey

[README](README.md) · [Integration details](docs/INTEGRATIONS.md) · [Report a concern](SECURITY.md)

AegisKey generates values and evaluates samples in the browser. You can use all four generators and the checker without an account. You can also open the standalone HTML with the network disconnected.

## What stays on the device

| Data              | Where it lives                                         | When AegisKey discards it                                               |
| ----------------- | ------------------------------------------------------ | ----------------------------------------------------------------------- |
| Generated results | The active generator's memory                          | Clear, regeneration, a settings or quantity change, or leaving the page |
| Checker input     | The input field and a temporary worker during analysis | Clear or leave the checker                                              |
| Checker report    | The active checker screen                              | Edit the sample, clear it or leave the screen                           |
| Contact draft     | The active contact screen                              | Confirmed submission or departure from the page                         |
| Privacy choice    | Browser local storage when available                   | Replaced when you save a new choice, removed when you clear site data   |
| Preferred theme   | Browser local storage with permission                  | Disable **Remember my theme** or clear site data                        |

Hiding a tab masks visible results and checker input. Returning to the tab can still reveal them through the controls. Use **Clear** when you finish. Removing a value from the interface cannot guarantee that every copy has disappeared from browser memory.

## Copies you create

**Copy** writes to the system clipboard. **Save .txt** creates a readable file with one result per line. Neither operation requires revealing the result first. Clipboard managers, backups, downloads and synced folders can retain their own copies. Clearing the generator has no effect on them.

## What leaves the browser

Opening the hosted site requests pages and assets from the host. This includes the strength dictionaries when you open the checker. The host receives ordinary request information, including your IP address. The app sets no cookies.

Three actions can involve additional services.

- **Refreshing the word list** can send a fixed vocabulary request to Random Word API. The request contains no phrase, generator settings or checker input.
- **Sending a message** submits the contact fields and reply preference to Formspree. The form does not attach results or checker reports. Omit any sensitive information from the message itself.
- **Allowing page counts** on a configured site permits Plausible to receive an event name, site domain and public route URL. The app strips query strings and fragments and omits the referrer. Do Not Track and Global Privacy Control suppress these events.

An external link opens the destination site. An email link opens your mail application. Those destinations handle any information you send through them.

## Change your choices

Open **Privacy choices** in the footer. **Essential only** records that choice and removes any saved theme. If browser storage is unavailable, preferences apply in the current tab. Revoking permission stops future analytics requests. It cannot recall earlier requests or submitted messages.

For questions about a support message or a deletion request, [contact the maintainer](mailto:iubaidahmad303@gmail.com) with the subject and approximate date. See the [site privacy policy](https://aegiskeygen.vercel.app/privacy-policy/) for provider links.
