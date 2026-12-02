# Local verification

The local comparison candidate builds the Angular app from `src/`, shared styles from `design/`, and the unchanged current corpus from `input/book.json`. The production server only exposes `dist/browser`. Prototype and lab test servers use separate roots and browser origins.

| Check | Result |
| --- | --- |
| `npm run build` | Passed Angular production compilation with strict templates and a generated service worker. |
| `npm run check:prototype` | Passed narrow first viewport, bundled font, 44 CSS px Next, keyboard route/focus, invalid file recovery, valid preview cancellation and retained bookmark. The first meaning starts at y=325 and ends at y=414. |
| `npm run check` | Passed production keyboard and visible states, explicit reading navigation across a section boundary, original availability, bookmarks, backup validation, selection A → B, pending cancellation, quota failure followed by a successful retry, stale-window confirmation protection, export payload and offline reopening with bundled font. |
| `npm run check:transport` | Passed real retired-sample hash and size validation, play/pause, seek, replay, sequential playback, stop on the immediate gap, chapter boundary scenario, failed download recovery, paused offline reopen with saved position, removal cancellation and confirmed removal retaining position. |

The production check restores a distinct listening reference with an 8.25 s position, advances reading from 1.1.7 to 1.2.1, reopens offline and verifies that the saved listening data is unchanged. No current audio element renders. The lab buffers each small supplied MP3 before attaching it to the native player. A developer-only scenario exposes the chapter-end boundary after the last actual sample. Current playback, external controls and physical devices need separate evidence.

The input and distributed book files have the same SHA-256 hash, `B4270B03C3E2028D3D151997EC3FA2529835BE02093214F536A90862B7EBA15C`. Token pairs measured 14.02:1 for reading text, 6.14:1 for muted text on paper, 12.12:1 for text on the status background and 11.22:1 for header text. Focus colors measured 5.91:1 on paper and 7.26:1 on the header. These measures cover the stated pairs. Full accessibility and assistive-technology testing remain open.

## Screenshot index

All images are Chromium viewport captures on Windows. Backup preview was scrolled into view.

| Surface | Viewport | Screenshot |
| --- | --- | --- |
| Prototype first reader | 390 × 844 | [Reader](prototype-390-read.png) |
| Prototype replacement preview | 390 × 844 | [Backup](prototype-390-backup.png) |
| Prototype unavailable audio | 768 × 1024 | [Listen](prototype-768-listen.png) |
| Prototype long meaning | 1440 × 900 | [Reader](prototype-1440-read.png) |
| Production first reader | 390 × 844 | [Reader](production-390-read.png) |
| Production restored preference, offline | 390 × 844 | [Enlarged reading](production-390-offline-enlarged.png) |
| Production replacement preview | 390 × 844 | [Backup](production-390-backup.png) |
| Production saved listening position and current availability | 768 × 1024 | [Listen](production-768-listen.png) |
| Production long meaning | 1440 × 900 | [Reader](production-1440-read.png) |
| Retired developer transport | 390 × 844 | [Saved sample](transport-390-saved.png) |

## Restore code path

The file input calls `chooseBackup` in [study.ts](../src/study.ts). The handler identifies its read attempt, captures the raw local-store revision and parses the selected file through [personal.ts](../src/personal.ts). If the read still owns the preview, the template shows the canonical payload and unavailable references. Confirm calls `replaceBackup`, which checks the captured revision while holding the store's Web Lock where available, then performs one local storage write. Newer data requires a fresh preview. Failed writes keep the preview available for retry and leave both prior stored data and in-memory progress intact. Successful replacement clears the transient reader state. Playback is unavailable, so the retained listening position stays paused. The browser tests compare both the visible result and persisted values. Source readability was walked through along this path. Owner readability and learner comprehension have no observed result.

Desktop Chromium alone is the verification environment. Concurrent restore protection was exercised there. Native device support, browser storage eviction recovery, actual version handover, compatibility with older backups, and cooperative one-window ownership remain open.
