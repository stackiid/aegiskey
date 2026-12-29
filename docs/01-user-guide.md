# Using AegisKey

[README](../README.md) · [Interface guide](03-interface.md) · [How generation works](04-generation.md)

## Start with the destination

Check the length limit and accepted characters on the site or device where you will use the result. If the destination accepts a long random password and you use a password manager, the home page is the shortest path. Adjust **Password length** and select **Generate password**. The quick tool draws from 62 uppercase letters, lowercase letters and digits. It can produce a value with no digits because the setting makes digits eligible.

Open **Customize password settings** or **Generators** when a service checks particular rules. Set the quantity before generation. Editing a setting replaces the working session and clears existing results.

## Match the generator to the rules

### Character password

Choose a length from 1 to 74. Enable the groups the destination permits. With **Capitalize first letter**, an uppercase letter occupies the first position and later letters are lowercase. Turn capitalization off to allow capitals elsewhere.

For a service that requires both letters and numbers, select the appropriate groups and enable **Include every selected group**. This reserves space for the requirements. If each of four groups is required, a three-character result is impossible. Increase the length or remove a requirement the service does not need.

### Passphrase

Start with five locally selected words. Adjust the count, case and separator to suit the available input field. **Prevent repeated words** applies within one phrase. Choose a separator of up to eight spaces or ASCII punctuation characters, or join the words. Joined words can have ambiguous boundaries, so the tool omits the estimate for a joined multiword phrase.

You can add one to four digits and one to four symbols. Placement controls how often the group appears. With five words, two digits between every pair add eight digits in total. A single random gap adds just two. Between-word options require at least two words. Check the resulting character count against the destination's maximum.

The built-in vocabulary works locally. See [Privacy and support](05-privacy-and-support.md) before enabling online refresh. A fallback notice means the app used its bundled list.

### Numeric PIN

Choose the exact number of digits required. The default is six. A leading zero is a valid digit and remains in the result. Avoid pasting PINs into fields or spreadsheets that convert text to numbers.

The identical-digit rule rejects a PIN made of a single repeating digit. The adjacent-repeat rule also rejects equal neighbors inside an otherwise varied sequence. Neither option guarantees that a digit occurs only once.

### Custom password

Enter the actual characters the service accepts. The string `A-Z` supplies three possible characters, including the hyphen. To include all capital letters, enter the letters individually. Duplicate entries have no extra weight. Exclusions take priority and may leave an empty group. Review the remaining pool and any warnings before generating.

## Handle the results

1. Select **Generate** on the chosen tool. The list starts masked. With several results, **Show all** reveals the entire list.
2. Copy a specific row while it remains masked, or use **Copy all** when you need every result. If the browser blocks clipboard access, reveal the value in private and copy it manually.
3. Save the chosen credential in its intended secure location. **Save .txt** writes an unencrypted file after confirmation. Anyone with access to that file can read the contents.
4. Select **Clear**. AegisKey has no recovery history. Clearing the screen leaves existing downloads and clipboard copies under your control.

## Interpret the checker

Open **Strength checker** and try a made-up phrase. Change a repeated part and compare the pattern feedback. The checker uses local dictionaries and has a 256 UTF-16 code unit limit. Some characters occupy two units. Over-limit input receives no score.

A generator's bit estimate describes the choices that produced a result. The checker sees only its input and looks for recognizable patterns. Neither measurement verifies that a service will accept the result or that nobody else has used it.
