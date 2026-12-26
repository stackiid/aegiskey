# Design system

The overview leads with one action and a working instrument. Turning the range changes both the numerical estimate and the length indicator. The circular ticks represent position within the slider range. The numerical readout describes theoretical entropy. The diagram carries no unique information for a screen reader.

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
- Use labeled native checkboxes, radios, selects and switches for options. Use a native dialog for expanded explanatory text, including Escape dismissal and focus restoration.
- The narrow header uses a disclosure button with an expanded state. Following a route moves focus to main. The skip button bypasses navigation.
- Keep the strength progress bar labeled with an adjacent text stage and a visible level number. Use a live status for loading, copy feedback and errors. Never place a secret in a live announcement.
- Keep dismissible feedback available long enough to read. Disable unavailable operations and provide the reason beside the control. The initial support page provides information while no recipient is configured.

Spacing adapts through CSS custom properties and clamp expressions. The page uses a single column on phones. At 700px the header and main content can share rows. At 1000px the four model cards share one row. Test 320, 360, 390, 430, 768, 1024, 1280 and 1440px. Body text wraps and cards shrink without requiring horizontal scroll. Reduced motion suppresses animation and transitions. Print styles exclude designated sensitive content.

The application follows the system theme until the visitor chooses a theme. Changing routes must preserve that choice even if browser storage is blocked. The first-visit notice is inline so it neither traps focus nor covers the controls.

## Motion

The overview dial sweeps to the selected length in 820 ms and the lock closes once. A single SVG mask reveals both scales. The pointer tracks the outer edge of the lit arc. The four format dials show the selected count and maximum in their centers. These indicators encode length only. The adjacent result gives the entropy estimate.

The dial follows slider changes in 190 ms. A change during the first sweep redirects it immediately. Only the number inside a stable live region is replaced. The input stays focused and the new value is available throughout. The character bar redistributes its four segments within a fixed footprint over 260 ms, alongside labeled counts.

Page entry uses translation to keep text legible. Navigation, cards, switches, the theme button, dialog and FAQ use brief one-time responses. The motion rules in **src/styles/motion.css** apply only when the device allows animation. No operation waits for an animation to finish. The final drawing and text work without animation, including when the device preference changes mid-session.

## Passphrase planner

The left panel controls word count, list size, case, separators and optional additions. The right panel uses the common length dial and shows separate contributions from words and random additions. Fixed formatting never increases the estimate. The colored word pattern uses constant examples and an accessible text description. Beyond six words it summarizes the middle positions to keep small screens readable. The dial and estimates still use the selected count.

Zero words and invalid sizes remove the pattern and estimates. With one word the separator is disabled and additions appear at the end. Moving back above one word restores the previous placement. The hypothetical model withholds the character range because a list size alone gives no information about word length.

## Strength checker

The sample field is masked initially. Its Show or Hide button describes the next action. Clear remains available during analysis. On narrow screens the report follows the input and meter in one column. Both parts are hidden in print. The whole field has a visible focus outline and the reveal action has its own keyboard focus.

The result uses six segments with one active color for each level, progressing from deep red through red-orange, amber, yellow-green and green to deep green. The level and denominator accompany the text. A polite status announces the assessment without reading the sample. An active segment fills in 230 ms, staggered by 32 ms per position. Reduced motion skips the sweep. Forced colors use the system foreground. Text and controls never wait for motion.
