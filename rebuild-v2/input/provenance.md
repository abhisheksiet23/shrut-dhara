# Shared content fixtures

Copied without implementation code from baseline Git revision 7c217c1ef168fb185d23c69b51b6ecd6e4fcabb9 on 2026-12-01.

- `book.json`: CURRENT reading corpus, source file `web/public/content/acharanga-book1/book.json`. Revision `hindi-meaning-r2`, nine chapter slots (chapter 7 lost), 283 units. Preserve its source metadata, ordering, draft statuses, and available Prakrit. This is the reading corpus for the paired comparison.
- `study.json`: HISTORICAL superseded first-chapter draft revision `hindi-meaning-draft-v1`. Not current learning text. Historical text has known errors at 1.1.2 (quantity) and 1.1.4 (normative vs descriptive meaning). Do not reintroduce it as the current chapter.
- `narration/meaning-v1`: seven HISTORICAL AI audio samples corresponding only to `study.json`, with recording ID, byte/hash manifest and credits. Retired following text revision. No valid mapping to current `book.json` recordings is supplied. Do not use these recordings as current meanings. They may be retained as developer-only audio transport fixtures, explicitly not authoritative/current content.
- `fonts`: locally bundled fonts and licenses, reusable independently of prior app styling.

No supplied fixture proves qualified content/pronunciation review, accepted rights clearance, or physical device support. No new content or audio generation is authorized. Missing current audio is an honest product dependency, not a reason to invent playback or reuse incompatible timestamps.
