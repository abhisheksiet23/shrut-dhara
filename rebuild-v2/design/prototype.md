# Shrut Dhara experience prototype

Run `npm run prototype` and open `http://127.0.0.1:4290/`. The owner-stated job is to find and follow the correct Hindi source unit without confusing what a learner has read, saved or heard. The hardest choice is confirming a personal backup replacement. The representative path starts on a source unit, opens a later unit in Browse, bookmarks it, previews a proposed replacement, then cancels and finds the original bookmark again. See [findings](../analysis/findings.md) and [use cases](../analysis/use-cases.md).

The reader opens at a clear source coordinate, gives the Hindi meaning the largest uninterrupted area, and uses disclosure for original Prakrit. The header keeps navigation direct and secondary material below the text. On a wide display the rail leaves room for both saved study contexts. The ordinary interactions use native links, buttons, file input and disclosure. A component framework would add little to their existing semantics at this density.

Google Play Books documents a reading surface with text display controls and a contents jump. This trial keeps size and Browse visible because the reader often moves by sutra, and places edition details below the primary reading surface. YouVersion documents syncing the visible verse reference with playback and qualifying availability by edition. This trial retains the reference during an unavailable state and follows its own chapter-boundary rule. [Google Play Books](https://support.google.com/googleplay/answer/185545), [YouVersion Android Audio](https://help.youversion.com/l/en/article/q0f56wuz5c-android-audio-bible)

## Review evidence

| Viewport and state | Observed |
| --- | --- |
| 390 × 844, reader | The entire first Hindi meaning and the Next control fit. The font route initially failed the loaded-font check and was corrected. The initial title and controls left the first line at y=341 after that fix, so narrow-only spacing was tightened and reinspected. |
| 390 × 844, backup | An invalid file gets feedback. A valid file shows the proposed sutra and bookmark count. Cancel restores focus to the input, dismisses the preview and preserves the earlier bookmark. |
| 768 × 1024, audio unavailable | Reference, unavailable explanation and a return to the reading surface fit without subordinate player controls. |
| 1440 × 900, dense meaning | The entire long unit remains in the reading sheet with its source hierarchy and available next step. |

The prototype uses the supplied book, simulated session data and simulated backup replacement. It does not establish durable persistence, file-format compatibility, current audio, physical-device behavior or comprehension. Screenshots are viewport captures in `evidence/`. The test is `npm run check:prototype`.

## Design direction

Warm ivory (`#f8f5ed`) surrounds a lighter reading sheet (`#fffcf5`). Dark evergreen (`#253e39`) is reserved for navigation chrome and main actions. Ink (`#262b2a`), muted text (`#555e5b`) and copper focus (`#9b451e`) keep the reading rhythm and distinguish interaction. Containers use light outlines, shallow corner rounding and no reading-surface shadow. Spacing follows rem steps. Main targets are at least 44 CSS px high. Hindi and Prakrit use bundled Noto Serif Devanagari with a larger reading scale and generous line height. English uses system UI typography. The brand mark identifies the app. Directional arrows appear only beside written Previous and Next labels. The UI uses no animated transitions.

Production keeps the architecture of the inspected reader and uses its shared CSS. The production backup preview adds edition, unresolved references, audio place and saved preference. The production text size control cycles through three labeled sizes and persists the selection.
