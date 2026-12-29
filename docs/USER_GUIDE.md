# User guide

[README](../README.md) · [Keyboard controls](INTERFACE.md) · [Troubleshooting](../SUPPORT.md)

## Generate one password

On [Overview](https://aegiskeygen.vercel.app/), move **Password length** to the length the account accepts. **Generate password** creates one hidden result. Select **Copy** to use it without showing the text. Save the value where you intend to keep it, then select **Clear**.

The quick tool chooses independently from 62 letters and digits. A particular result can contain no digits. If a site requires a digit, open **Customize password settings** and set a requirement.

## Match a site's rules

### Require a mix of characters

In **Character password**, select the character groups the site allows. **Include every selected group** requires at least one member of each group. A length of three cannot cover four required groups.

**Capitalize first letter** puts a capital at the start and restricts later letters to lowercase. Switch it off to let uppercase letters appear throughout. **Exclude similar characters** removes `I`, `l`, `1`, `O`, `0` and `o`. Check the eligible counts again after adding your own exclusions.

### Enter an exact alphabet

Suppose a device accepts only the letters A through F and the digits 0 through 9.

1. Open **Custom password** and select **Empty list**.
2. Enter `ABCDEF0123456789` in the allowed list. An expression such as `A-F` would include the hyphen.
3. Set the required length. If the device requires both kinds of characters, check **Uppercase** and **Digits**.
4. Review the counts. Any character in the exclusion field has been removed, even if it also appears in the allowed list.

Duplicates have no extra weight. Each list accepts up to 512 visible characters, subject to the [Unicode input rules](GENERATION.md#custom-alphabets).

### Build a passphrase

Start with the five-word default. Choose **Letter case** and **Separator**. A custom separator can contain up to eight ASCII punctuation marks or spaces. Select **Prevent repeated words** to keep each word distinct within the phrase.

If you add digits or symbols, check **Placement**. For five words, placing two digits between every pair adds eight digits. Placing them in one random gap adds two. With a single word, additions go at the end. Use the character count below the result to check the site's limit.

The **Wordlist** control defaults to the 7,772 bundled words. The hosted site also offers **Refresh online when generating**. Each result identifies the list it used. The offline file always uses its own list.

### Keep a PIN at the required length

In **Numeric PIN**, set the number of digits the device expects. The first digit may be zero. Copy the PIN as text to preserve that zero.

**Prevent adjacent repeats** rules out consecutive equal digits. A digit may still reappear farther along. **Prevent all digits being identical** rejects a PIN made from one repeated digit and requires a length of at least two.

## Work with a batch

The four dedicated generators have a **Quantity** selector for 1 to 20 results. Set it before generating. The list appears when the full batch is ready.

| Action                       | Effect                                                               |
| ---------------------------- | -------------------------------------------------------------------- |
| **Show all** or **Hide all** | Reveal or mask the entire batch                                      |
| Copy button beside a row     | Copy that result, even while it is hidden                            |
| **Copy all**                 | Copy one result per line                                             |
| **Save .txt**                | Ask for confirmation, then save `AegisKey-results.txt` in plain text |
| **Generate again**           | Discard the current batch and draw another with the same settings    |
| **Clear**                    | Remove results from this screen while keeping the current settings   |

Changing the settings or quantity also removes the batch. A saved file and any clipboard copies remain outside AegisKey.

## Read a strength report

Open **Strength checker** and type an invented sample. Try repeating a block of letters, then changing one occurrence. Compare the **Pattern report** and the level above it. The checker can highlight several patterns in a single sample.

The report is an estimate. It cannot confirm acceptance by a particular site or detect account reuse. **Clear** removes the sample and report and returns focus to the entry field.

## Work offline

Open `release/AegisKey-Preview.html` from the extracted archive. Generation and checking work without a server. The contact page lets you review and copy a draft. External links still need a connection.
