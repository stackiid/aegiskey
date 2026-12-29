# Interface and accessibility

[README](../README.md) · [User guide](01-user-guide.md) · [Test scenarios](06-testing.md)

## Keep the main action visible

The home page pairs a short explanation with a quick password generator. **Generate password** is the main action. The settings link leads to the complete generator without competing with the button. The home panel shows the model for the selected length before it shows a result.

The heading uses two sentences, with the second sentence in italic type. It scales to the width of the text column. When changing the wording, check the narrowest phone and the point at which the page switches from a single column to two columns. A wider screen can leave less room for the heading at that transition.

The [shared layout](../src/components/Layout.tsx) keeps the navigation fixed above the content. The footer groups tool links, resources, support, policies and preference controls. The developer link is labeled **About the developer** in both locations. The contact form ends with one full-width action. Provider details remain in the privacy policy.

## Navigation and motion

Below 850 CSS pixels the main links move into the mobile menu. Opening and closing are separate transitions. The menu can reverse direction when someone activates the toggle twice quickly. Keyboard focus must stay on an available control during a reversal. Escape dismisses the menu. Following a link must leave the new page usable as the panel settles.

The startup indicator uses the project shield inside rotating rings. Its [critical styles](../scripts/loader.css) are embedded in the document. The app dismisses it when the initial screen is ready. There is no minimum display time or simulated progress percentage. A delayed route import gets feedback after 160 ms. At 12 seconds a stalled screen offers a retry.

[Theme handling](../src/app/useTheme.ts) coordinates the visual transition and preference storage. The normal theme change runs for about 760 ms where the animated transition is supported. The fallback uses a shorter color change. Test the system reduced-motion setting with both the menu and theme button. All controls need to work without waiting for an animation event.

## Shared dropdowns

[Select.tsx](../src/components/Select.tsx) supplies a labeled combobox, listbox and active option. [choices.css](../src/styles/choices.css) covers the popup and scroll areas. The same interaction applies to result quantity, passphrase rules and the support topic.

| Key                  | Expected behavior                                   |
| -------------------- | --------------------------------------------------- |
| Enter or Space       | Open the list or commit the highlighted option      |
| Up or Down           | Open the list or move one option                    |
| Home or End          | Highlight the first or last option                  |
| Page Up or Page Down | Move up to five positions                           |
| Printable letters    | Find a label by prefix                              |
| Escape               | Close without applying a new choice                 |
| Tab                  | Commit the highlighted option and move focus onward |

A long list must keep the highlighted row visible. Check a popup near the lower viewport edge, then scroll its parent and resize the window. Verify that the trigger, popup and results panel use distinct focus and selection states in each theme. Platform scrollbar preferences can override styling.

## Feedback and privacy

A masked result uses the accessible label **Hidden result**. Keep the underlying value out of titles, descriptions and live announcements. A successful copy should announce the action. A denied copy should explain the manual alternative. The text export dialog should name the risk before presenting the final action.

Form errors belong to their controls. Check that the first invalid input receives focus and that correcting it makes the next step clear. Test the privacy controls with blocked storage and with a keyboard alone.

## Brand assets

The approved tagline is **Protection You Can Feel. Privacy You Can Trust.** The two parts live in [pages.ts](../src/app/pages.ts). Keep the [initial document](../index.html), home page, share card, alternative text and README aligned.

The [SVG shield](../public/favicon.svg) supplies the scalable mark. The [icon directory](../public/icons/) contains 16, 32, 180, 192 and 512 pixel PNGs. Check small icons at native size. Inspect the [1200 by 630 share card](../public/social-preview.jpg) at full size and as a thumbnail. Automated metadata checks cannot detect incorrect text drawn into an image.
