# Support

Use the [contact form](https://aegiskeygen.vercel.app/contact/) for help with the generators, feedback or accessibility issues. You can also email [iubaidahmad303@gmail.com](mailto:iubaidahmad303@gmail.com). For a possible vulnerability, follow the [private reporting instructions](SECURITY.md).

## Common questions

### Why did my result disappear?

Changing a rule, changing the quantity, generating again or leaving a generator discards the current batch. AegisKey has no history to restore. If you only switched tabs, return to the generator and look for **Show**.

### Why is Generate unavailable?

Read the message below the button. Check that the length can accommodate every required group and that exclusions leave eligible characters. For **Custom password**, type each allowed character literally. The text `A-Z` contributes just three characters.

If the message mentions secure randomness, open [AegisKey over HTTPS](https://aegiskeygen.vercel.app/) or use the local development server. A browser with Web Crypto is required.

### Why does a passphrase have no bit estimate?

With **No separator**, different word combinations can produce the same joined text. Choose a visible separator to restore the estimate for multiple words. With online refresh enabled, read the pool size and estimate beside each result after generation.

### Why did the offline word list appear?

The standalone file always uses the bundled vocabulary. The hosted generator also falls back to it if a refresh times out or returns too few eligible words. You can continue generating locally while the service waits to retry.

### Why is the checker unavailable?

A first visit loads the dictionary bundle and starts a worker. Reconnect and reload if the module failed to load. For **Entry too long**, shorten the invented sample. The checker accepts at most 256 UTF-16 units and never scores a truncated entry.

### Why did copying fail?

Check the browser's clipboard permission for this page. If necessary, reveal the result in private and select the text manually. AegisKey cannot clear a copy already in your clipboard history.

### Did my message reach support?

**Review draft** prepares a message on the device. To send it, copy the draft into your email client or use the hosted form. **Message submitted** means the form provider accepted the request. If delivery times out, check for confirmation before retrying.

## Send a useful report

Include the page name, the action that caused the problem, the visible error and what you expected. Identify the browser, operating system and whether you opened the website or the offline file. For layout problems, include the viewport width or zoom level if known.

Use made-up examples. Never include real passwords, PINs or recovery codes. Developers can find setup and build checks in [Testing](docs/TESTING.md) and [Deployment](docs/DEPLOYMENT.md).
