# Core study use cases

Standard depth, trial revision 1, 2026-12-02. Scope is the local individual learner journey. Sources are the [requirements](../input/requirements.md) and [fixture provenance](../input/provenance.md) at baseline `7c217c1ef168fb185d23c69b51b6ecd6e4fcabb9`. Responsibility sits with the trial builder. See [findings](findings.md) and [owner brief](owner-brief.md).

| Reference | Effect on flows | Standing in this slice |
| --- | --- | --- |
| D-1 | Browse before explicitly opening a reading destination | Delegated |
| D-2 | Reference-level reading resume | Delegated |
| D-3 | Retain and expose unresolved references | Delegated |
| D-4 | Wider device, update and migration work | Proposed next |
| N-1 | Current audio and qualified content evidence | Open |
| N-2 | Physical device behavior | Open |
| N-3 | Acceptance thresholds | Open |
| N-4 | Legacy backup contract | Open |

## Model and shared rules

The individual learner owns the local study state. The corpus has an edition identity and numbered chapter, section and sutra coordinates. A unit reference contains both. The original, Hindi meaning and explanation remain distinct when supplied. Source attribution and unit standing follow the packet. The missing chapter and missing original have explicit states. No source unit, original, or approval is generated.

Reading place, listening position and bookmarks coexist independently. Listening references contain the edition-scoped unit, recording ID and revision, and a nonnegative elapsed time where supplied. Opening, restoring or reopening yields a paused player. Explicit read opening updates the reading place. Browsing, looking at availability and switching mode have no study-position write. Explicit selection of a matching recording may update listening. No mismatched revision inherits a time position. Personal backups include preferences and references only. No login, ads, cloud dependency or paid API.

Events: explicit navigation selects the named destination, reopening restores available state without playback, media end checks the immediate next recording within its chapter, file selection starts validation, cancellation abandons preview, confirmation commits the previewed candidate, and offline reopen uses prepared resources.

R1 through R8 refer to the numbered Essential behavior in the requirements packet: R1 discover and orient, R2 source-order reading, R3 independent places, R4 bookmarks, R5 playback and boundaries, R6 offline and media management, R7 personal backup, and R8 accessible and responsive behavior.

## Browse · UC-01 · learner · source R1

On delegated defaults. Open the book, inspect chapter and section labels with availability, and choose a source unit. Opening a reference by intent enters Read. Exploring the catalog alone preserves both positions. Done when choosing chapter 2, a section and a unit opens that coordinate and chapter 7 is shown as lost without offering an invented entry. On loading failure, offer retry and keep personal progress independent of the corpus load.

## Read · UC-02 · learner · source R2, R3

On delegated defaults. Show edition context, chapter, section and sutra alongside the meaning. Show original separately when supplied and expose the source information. Previous and Next traverse corpus order, preserving full text for each unit. Reopen at the unit start. First use displays the first available sutra; an unresolved saved reading place displays the same fallback with its unresolved reference identified and retained until explicit navigation. Done when the final unit of a section advances to the first unit of the next available section and reopening selects that new reference without altering a distinct seeded listening place. Missing original is distinguishable. At the corpus ends the absent direction is unavailable.

## Bookmarks · UC-03 · learner · source R4

On delegated defaults. Mark the open unit, find it in Bookmarks, then open it or remove its mark. Done when a saved bookmark survives reload, reopens the same edition and coordinates, and disappears when removed. An unresolved bookmark remains identifiable and can be removed intentionally.

## Listen · UC-04 · learner · source R5

Current unavailable flow on defaults. In the listening context identify the selected reference and its availability. On this corpus there is no playable current recording. Done when selecting a reference and visiting Listen explains the unavailable state, offers a path to read and creates no listening progress. Matching-media flow outline (N-1): select exact recording, pause, seek, replay and choose adjacent units. Natural end reaches the immediate next recording only within its chapter. Missing audio or chapter boundary stops playback. Playback failure keeps orientation and permits a meaningful retry. Retired recordings may check transport separately.

## Offline · UC-05 · learner · source R6

On delegated defaults for reading. Prepare reading resources during a successful online visit. Indicate offline readiness after checking the cached source, reader and essential typeface. Done when a reload without connection after confirmed preparation can read a second source unit, including bundled typography. Incomplete preparation remains visible. An evicted cache may require an online revisit. Matching-audio outline (N-1): explicit download reports success only when persisted, distinguishes online media, and reports failure with recovery. Explicit removal pauses/releases affected local media as needed and removes bytes without changing reference history.

## Personal backup · UC-06 · learner · source R7

On delegated defaults. Export the versioned personal state. Choose a JSON file, see pending validation, then review its reading reference, listening reference, bookmarks and type preference, including unresolved references. Confirm replacement or cancel. Done when confirmation persists the previewed data and reopening remains paused; an export after reload contains the same canonical personal references and preferences. Invalid input gives a visible retry path. A newer file B owns the preview after a slow file A, and cancellation invalidates a pending read. Both leave durable data intact until successful confirmation. If personal state changes after preview, require a new preview. If storage rejects the write, preserve prior visible and stored state and show retry. Older unsupported formats require explicit feedback. Migration depends on N-4.

## Quality and wider obligations

- NX-01 (R8) applies to UC-01 through UC-06. Keyboard-only operation, visible focus, meaningful labels and semantic reading sections survive narrow, intermediate and wide layouts and increased text size. Long Hindi text wraps without clipping.
- NW-01 applies to UC-02, UC-04, UC-05 and UC-06. References and version information govern persistence, recovery and rehearsal. Storage and loading failures remain distinguishable from success.
- NM-01 applies to UC-02 and UC-04 through UC-06. One active study window with cooperative handoff, user-directed updates preserving state, legacy compatibility, physical Android Chrome and Firefox, external media controls and interruptions remain full-product obligations (D-4, N-2 and N-4). No driving or physical support claim follows from desktop evidence.

| Flow | Priority basis | Status before implementation |
| --- | --- | --- |
| UC-01 Browse, UC-02 Read, UC-03 Bookmarks | Packet core | Specified |
| UC-04 Listen availability, UC-05 Offline reading, UC-06 Personal backup | Packet core | Specified |
| UC-04 Matching listening, UC-05 Matching audio offline | Packet core, conditional on N-1 | Identified |
| NX-01 and NW-01 | Packet quality | Specified |
| NM-01 | Wider obligation | Identified |
