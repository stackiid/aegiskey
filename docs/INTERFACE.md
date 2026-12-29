# Interface and keyboard controls

[README](../README.md) · [User guide](USER_GUIDE.md) · [Testing](TESTING.md)

## Navigation and focus

Press **Tab** at the start of the page to reach **Skip to content**. Activating it moves focus to the main region. Following a link to another tool also moves focus there. Choosing the active page again returns to the top and keeps that tool's settings.

Below 850 CSS pixels, the header uses a menu button. **Escape** closes the menu and returns focus to the button. Moving focus outside the header or selecting a different page also closes the menu.

Long articles with at least three section headings include an **On this page** index. Selecting a heading moves focus to that section and scrolls it into view beneath the fixed header. The route stays the same.

## Choosing a value

The length control is a native slider. Use arrow keys to adjust one step at a time. **Home** and **End** move to its limits. On a dedicated generator, zero displays a validation message and disables generation.

The [shared list control](../src/components/Select.tsx) keeps keyboard focus on its button. The open list scrolls to the active option and can move above the button when space below is limited.

| Key                  | Behavior                                                       |
| -------------------- | -------------------------------------------------------------- |
| Enter or Space       | Open the list or accept the highlighted option                 |
| Up or Down           | Open the list or move one option                               |
| Home or End          | Highlight the first or last option                             |
| Page Up or Page Down | Move by five options within the list                           |
| Printable characters | Find an option by the start of its label                       |
| Escape               | Close without committing a change                              |
| Tab                  | Accept the highlighted option and continue to the next control |

## Reading results

A hidden row contains a lock and a fixed mask. Its accessible name is **Hidden result**. The actual text appears in the row only when you choose **Show** or **Show all**. Selecting **Copy** works in either state.

Status messages announce completion, cancellation and errors without reading the generated text. **Clear** moves focus back to the generation button. In the strength checker, **Clear** replaces the field and focuses the empty input.

Print styles hide the generator's result panel and the checker's input and report. They cannot prevent screenshots or screen recording.

## Color and motion

The [theme hook](../src/app/useTheme.ts) starts with a permitted saved theme or the system color scheme. The header switch changes the current theme. Use **Privacy choices** in the footer to control whether the browser remembers it.

The [selection styles](../src/styles/selection.css) pair a forest green highlight with pale text in light mode and a mint highlight with dark text in dark mode. When forced colors are active, the browser controls the highlight. These styles also apply during startup and on the static error page.

With reduced motion enabled, the theme changes directly, the loading dial stays still and article links move without smooth scrolling. On narrow screens, generator settings and results stack so each panel can use the available width.
