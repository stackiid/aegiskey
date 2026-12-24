# Privacy and data handling

| Data                                                 | Location and lifetime                                           | Recipient                    |
| ---------------------------------------------------- | --------------------------------------------------------------- | ---------------------------- |
| Length, eligible pool, word count and model estimate | Component state or derived value until a route change or reload | Current tab                  |
| Theme override                                       | aegiskey:theme:v1, light or dark                                | Origin-local browser storage |
| Notice acknowledgement                               | aegiskey:notice-ack:v1, yes                                     | Origin-local browser storage |
| App files and request metadata                       | Normal HTTP requests and host/browser cache policy              | Hosting provider             |
| External reference navigation                        | Only after a person follows a link, with referrer suppressed    | Destination site             |

The two storage keys are private implementation details behind a narrow preference API. Exceptions during reads or writes leave working in-memory behavior. Invalid stored values fall back to system preference or an unacknowledged notice. Clearing origin data resets saved choices. The application sets no cookies, analytics events or service worker.

The notice explains local processing and links to the full policy. Acknowledging it records that the message was seen. It grants no tracking permission. Normal host access logs are outside the application's control. Production operator identity, retention, deletion requests and rights contact depend on the chosen operator and jurisdiction.

## Future data flows

A vocabulary fetch may reveal a request time, IP address and browser metadata to its provider. The URL must be fixed, carry no secret or settings, and remain independent of the generated words. The eligible list is memory-only. Contact data requires a configured recipient, explicit user action, disclosed provider/retention information and a verified working opt-in for any optional follow-up.

The checker will process entered passwords locally. The generator will write to the clipboard only on request. No automatic breach lookups or password history are planned. An extension, compromised device or browser-managed clipboard may exist outside application control. Review these boundaries again when either feature becomes interactive.
