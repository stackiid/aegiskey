# Design system

The overview offers quick generation and a link to custom settings. Turning the range changes both the numerical estimate and the length indicator. The circular ticks represent position within the slider range. The numerical readout describes theoretical entropy. The diagram carries no unique information for a screen reader.

| Token     | Light   | Dark    | Use                               |
| --------- | ------- | ------- | --------------------------------- |
| Canvas    | #FAFBF7 | #101D19 | Page background                   |
| Surface   | #FFFFFF | #192A23 | Cards and inputs                  |
| Text      | #172C23 | #EDF6EB | Primary copy                      |
| Secondary | #4E6257 | #B4C7B9 | Supporting copy                   |
| Brand     | #275B42 | #ABE2AC | Actions and navigation            |
| Focus     | #087B87 | #89E6DF | Three-pixel visible focus outline |

Manrope is self-hosted. Georgia and a system monospace face distinguish the tagline and measurements. A system sans-serif fallback remains immediately available. Cards group one choice, its explanation and a single link. Browser-native semantics underpin the custom visuals.

## Interaction patterns

- Keep the range label separate from its live numeric value. Zero-length settings show an explanation and withhold results.
- Use labeled checkboxes and switches. The select-only combobox controls a themed listbox. Use a native dialog for expanded explanatory text, including Escape dismissal and focus restoration.
- The narrow header uses a disclosure button with an expanded state. Following a route moves focus to main. The skip button bypasses navigation.
- Keep the strength progress bar labeled with an adjacent text stage and a visible level number. Use a live status for loading, copy feedback and errors. Never place a secret in a live announcement.
- Keep dismissible feedback available long enough to read. Disable unavailable operations and provide the reason beside the control. The initial support page provides information while no recipient is configured.

Spacing adapts through CSS custom properties and clamp expressions. The page uses a single column on phones. At 700px the main content can share rows. The fixed header uses its full menu from 850px. At 1000px the four model cards share one row. Test 320, 360, 390, 430, 768, 1024, 1280 and 1440px. Body text wraps and cards shrink without requiring horizontal scroll. Reduced motion suppresses animation and transitions. Print styles exclude designated sensitive content.

The application follows the system theme until the visitor chooses a theme. Changing routes must preserve that choice even if browser storage is blocked. The first-visit notice is inline so it neither traps focus nor covers the controls.

## Shared controls

The select button keeps focus while the menu appears above or below it. Arrows, Home, End, Page Up, Page Down and typing move the highlight. Enter, Space and Tab accept the highlighted option. Escape and outside clicks dismiss without committing. A check identifies the current choice. Scroll tracks and thumbs use separate colors on result panels. System-managed overlay scrollbars can follow device settings.

The footer groups generator, resource and support links. Back to top focuses the brand. The article index keeps section headings below the fixed header. Shared notifications accept predefined keys only, include a close button, and pause their timer on keyboard focus. The theme starts from the permitted saved choice or system setting before styles load. A 760 ms feathered diagonal reveal brings in the new theme. Browsers without view transitions animate surface colors for 460 ms. Reduced motion skips both effects. A new interaction can finish the reveal immediately. The home page uses a single filled Generate password button with text links for customization and comparison.

## Motion

The overview dial sweeps to the selected length in 820 ms and the lock closes once. A single SVG mask reveals both scales. The pointer tracks the outer edge of the lit arc. The four format dials show the selected count and maximum in their centers. These indicators encode length only. The adjacent result gives the entropy estimate.

The dial follows slider changes in 190 ms. A change during the first sweep redirects it immediately. Only the number inside a stable live region is replaced. The input stays focused and the new value is available throughout. The character bar redistributes its four segments within a fixed footprint over 260 ms, alongside labeled counts.

Page entry uses translation to keep text legible. Navigation, cards, switches, the theme button, dialog and FAQ use brief one-time responses. The motion rules in **src/styles/motion.css** apply only when the device allows animation. No operation waits for an animation to finish. The final drawing and text work without animation, including when the device preference changes mid-session.

## Generator workspace

Four tabs switch routes. On wide displays, the settings and output appear side by side. A narrow layout places Generate near the top so a visitor can use the defaults immediately. A blocked action has a visible explanation. Changing a setting invalidates the result.

The result panel keeps the batch masked and announces non-sensitive feedback. Show renders the requested text, allowing long results to wrap. Hide removes that text from the rendered page. Clear restores focus to Generate. Leaving the page clears the batch. Hiding the tab masks it. Saving plain text requires confirmation. Print styles suppress the whole panel.

The animated dial tracks length. Group counts and the colored bar describe the eligible alphabet. The passphrase example uses fixed placeholders to illustrate case, separator and random additions. The actual words appear only after generation and reveal. Long examples summarize middle positions. The word count is distinct from the generated character count.

## Strength checker

The sample field is masked initially. Its Show or Hide button describes the next action. Clear remains available during analysis. On narrow screens the report follows the input and meter in one column. Both parts are hidden in print. The whole field has a visible focus outline and the reveal action has its own keyboard focus.

The result uses six segments with one active color for each level, progressing from deep red through red-orange, amber, yellow-green and green to deep green. The level and denominator accompany the text. A polite status announces the assessment without reading the sample. An active segment fills in 230 ms, staggered by 32 ms per position. Reduced motion skips the sweep. Forced colors use the system foreground. Text and controls never wait for motion.

## Startup and navigation motion

The startup shell uses a centered SVG shield, two rotating tracks and a small status line. It follows the selected theme and offers Reload if a download stalls or fails. A failed request stops the dial. The shield remains still for reduced motion. A page is usable immediately once ready, even during the 300 ms fade. The loader is removed from the accessibility tree when the fade begins.

Under 850 px the header stays mounted across routes. The panel opens in 440 ms and closes in 320 ms. Links enter in sequence and the hamburger becomes a close icon. A second tap reverses an unfinished transition. Closed links become inert immediately. Escape returns focus to the trigger. Selecting a page keeps focus on the new main content.
