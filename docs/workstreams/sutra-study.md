# Workstream: sutra-by-sutra study (Ācārāṅga)

## Current checkpoint · 2 December 2026

- [Production](https://shrutdhara.vercel.app/) runs the Angular rebuild in [rebuild-v2](../../rebuild-v2/README.md) at source commit `75980f8`. The existing app remains the historical comparison. [Deployment and verification](../implementation-checks.md)
- Book I has 283 draft Hindi meanings and 21 draft Prakrit transcriptions in its first three lessons. Book II has 21 draft Hindi meanings and Prakrit transcriptions across its first two lessons, with individual scan links. The reader identifies the draft status. Qualified review and matching audio remain pending.
- CPU OCR has extracted all 139 printed pages. The retained local OCR output is in the sibling rebuild workspace at `docs/content-intake/evidence/raw-ocr/iast`. The committed workflow can regenerate it, and the committed source packets retain the scan references and checked page mappings used by the importer. [OCR method and coverage](../../rebuild-v2/docs/content-intake/acharanga-batch-ocr.md)
- Resume at Book II, Lesson 1.3. Confirm the next numbered boundaries against Jacobi’s scans and English edition before adding draft Hindi and Prakrit. The other Book II lessons and the remaining Book I original Prakrit still need intake.

## Historical checkpoint · 22 November 2026

Recovered 3 Dec 2026: local `main` and remote `main` both resolve to `7c217c1`; working tree was clean before context upkeep. Whole-book reading and swipe navigation are committed. Runtime checks below remain historical, not proof for this candidate. Update when the candidate, decisions or blockers change.

Owner reports newer office work from 2 Dec 2026. It has not been recovered: remote head listing exposes only `main` at `7c217c1`, and the available recent chat listing has no matching office-work chat. Locate that work before resuming the older checkpoint's implementation tasks.

| Item | Current fact |
| --- | --- |
| Objective / boundary | Reading: whole first Śrutaskandha (chapters 1–9, 283 units, chapter 7 lost) in source order, Hindi meaning per unit, Contents → chapter → uddeshaka → sutra. Listening: none now (earlier sample retired; text changed). Draft status kept in data only, never shown in the app. |
| Candidate | `7c217c1` on local/remote `main`: whole-book catalogue and generalized app committed in `a961d51`; swipe/wheel boundary navigation committed in `7c217c1`. Catalogue: `web/public/content/acharanga-book1/book.json`, generated from `docs/content/book1/`. Plus, uncommitted (5 Dec): rewritten `web/e2e/sutra.e2e.mjs`. App source unchanged. Deployment identity not checked. |
| Accepted decisions | SJ-D1 (22 Nov): sutra-by-sutra Hindi meaning replaces storification; English chrome, Hindi content. Owner (22 Nov): public-domain sources only, no contact with Padma Prakashan; owner is not a Prakrit reviewer. Links: [change plan](../sutra-journey-change-plan.md), [design](../sutra-journey-design.md), [source ledger](../sources/README.md) |
| Provisional | SJ-G2 Prakrit recitation; SJ-G3 audio on Read-this-sutra; SJ-G6 continuous vs pause; Agamodaya 1916 as primary source (rights likely PD, unconfirmed) |
| Proof | Unit counts per lesson match Jacobi 1884 (checked in script). Meanings are written from Jacobi's English, not from Prakrit; Prakrit shown only for ch1 lesson 1 (Agamodaya 1916). 5 Dec on `7c217c1` (build `main-L66XNPPW.js`): `npm test` 21+5 pass; `npm run e2e` 13/13 pass in Chrome headless on Windows. Covers the 283-unit contents, swipes across uddeshaka and chapter boundaries (skipping lost ch7), stops at both ends of the book, wheel, saved place and bookmark, audio-being-prepared state ([checks](../implementation-checks.md)). Touch was synthetic. No qualified review. |
| Content findings | Revision 1 (live, with audio) has two errors: 1.1.2 "बहुत से" should be "कुछ"; 1.1.4 "जानना चाहिए" should be "जान लेता है". Unit numbering differs by edition. Revision 2 drafts: [docs/content](../content/acharanga-1-1.draft-r2.md), status draft, not wired in |
| Not proved | Real Android, screen-off, offline, screen reader, dark theme; Prakrit proofreading; any qualified review; rights confirmation |
| Next | Owner to review and commit the e2e rewrite. Explain the "An app update is ready" notice in a fresh profile and one flaky saved-record timeout (both seen 5 Dec). Content follow-ups remain gated by the first-lesson comparison and owner decision: OCR repair, source comparison and any new audio. Ch6 lesson 3 was taken from a secondary copy (page missing on sacred-texts); check it. No new content/audio or deployment authorized by this recovery. |
| Context gaps | Codex loading of AGENTS.md unverified (start in this folder); per-sutra status not yet a field in study.json |
