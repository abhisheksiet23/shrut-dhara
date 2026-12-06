# ShrutDhara — work breakdown structure

Date: 2026-12-06 · Baseline: candidate `7c217c1` (whole-book reader) · Shipped: new reading UI `2874e23`, all 283 units `live` (draft disclosure line kept), live at https://shrutdhara.vercel.app · Source: [use-case specification 0.5](use-case-specification.md), [checkpoint](workstreams/sutra-study.md), [change plan](sutra-journey-change-plan.md), [checks](implementation-checks.md)

Scope: take the whole first श्रुतस्कन्ध of the Ācārāṅga Sūtra (283 units, chapter 7 lost) from a built reader to a reviewed, publishable, phone-verified release. Out of scope: other Āgamas, topic search, sleep timer, gamified completion.

Rules this WBS obeys: no new meanings or audio beyond chapter 1 lesson 1 until WP 3.4 is decided; no deployment or commit without the owner (Codex redeploys, the owner commits); sources are public-domain only (Agamodaya 1916, Jacobi 1882/1884), and the 1999 Padma Prakashan book is comparison-only. No effort or duration is estimated, because no throughput evidence exists yet.

Done = Specified, Built or Verified as in the specification's tracking table. Owner column: O = owner, R = qualified reviewer (not yet named), A = agent/Codex.

## 0 Project control

| WBS | Work package | Deliverable / done when | Owner |
| --- | --- | --- | --- |
| 0.1 | Locate the 2 Dec office work (G-17) | Unpublished changes found or confirmed absent; checkpoint updated | O |
| 0.2 | Keep records current | Checkpoint, spec and checks refreshed after each consequential change; session assessment appended at closeout | A |
| 0.3 | Weekly status against this WBS | Status per WP; gates below tracked | O, A |

## 1 Requirements and records

| WBS | Work package | Deliverable / done when | Depends | Owner |
| --- | --- | --- | --- | --- |
| 1.1 | Reconcile spec to 7c217c1 | Spec 0.5 committed (this change); UC-04/05 marked deferred | – | A, O commits |
| 1.2 | Retire the storified direction in records | Narration brief and analysis findings carry a superseded banner | 1.1 | A |
| 1.3 | Resume tolerance and scroll recovery (G-04) | Measured tolerances written into UC-03/Q-04 | 5.2 | O, A |
| 1.4 | Define read/completed labels (G-08) | One label set, no comprehension implied | – | O |

## 2 Source and rights

| WBS | Work package | Deliverable / done when | Depends | Owner |
| --- | --- | --- | --- | --- |
| 2.1 | Confirm rights for Agamodaya 1916 (G-20) | Rights note in source ledger | – | O |
| 2.2 | Source ledger for all 9 chapters | Per unit: edition, ID, original, provenance, status; numbering concordance current | 2.1 | A |
| 2.3 | Fix ch6 lesson 3 (G-18) | Checked against a primary page, or flagged | 2.2 | A |
| 2.4 | Chapter 7 handling | Stays labelled Lost; no invented content | – | A |

## 3 Content

| WBS | Work package | Deliverable / done when | Depends | Owner |
| --- | --- | --- | --- | --- |
| 3.1 | Name the qualified reviewer (G-03) | Reviewer and method recorded | – | O |
| 3.2 | Repair Revision 1 errors | 1.1.2 "कुछ" and 1.1.4 "जान लेता है" corrected in data | 3.1 | A, R |
| 3.3 | OCR repair and Prakrit proofreading, ch1 lesson 1 | Flagged doubts checked against scans | 2.2 | A, R |
| 3.4 | First-lesson comparison and owner decision (gate) | Revision 2 vs Śīlāṅka for units 1.1.1–1.1.7; decision on wiring and audio | 3.3 | R, O |
| 3.5 | Prakrit for remaining units | Devanagari Prakrit per unit from Agamodaya | 3.4, 2.2 | A |
| 3.6 | Hindi meanings in our own words, chapters 1–9 | Each unit drafted in source order, no invented stories | 3.4 | A |
| 3.7 | Per-sutra status field (G-16) | draft / compared / reviewed / approved in study.json; only a qualified reader sets reviewed | 3.1 | A |
| 3.8 | Review of flagged differences only | Scholar asked only about flagged items; statuses set | 3.6, 3.7 | R |
| 3.9 | Coverage manifest | Every unit has source, meaning, status; counts match Jacobi 1884 | 3.6 | A |

## 4 Application (reading)

| WBS | Work package | Deliverable / done when | Depends | Owner |
| --- | --- | --- | --- | --- |
| 4.1 | Wire reviewed content into the catalogue | book.json generated from docs/content/book1; build passes | 3.4 | A |
| 4.2 | Show review state to readers | Labels shown once a reviewed lesson exists (G-16) | 3.7 | A |
| 4.3 | Explain "update ready" notice (G-19) | Cause found in a fresh profile; fixed or documented | – | A |
| 4.4 | Explain the saved-record timeout | Reproduced or ruled out; test hardened | – | A |
| 4.5 | Review and commit the e2e rewrite | Owner commits web/e2e/sutra.e2e.mjs | – | O |
| 4.6 | Accessibility fixes | Large Hindi text, focus order, screen-reader labels, dark theme issues fixed | 5.4 | A |
| 4.7 | Backup v2 and restore on the whole book | UC-07 re-run with 283-unit state | – | A |

## 5 Verification

| WBS | Work package | Deliverable / done when | Depends | Owner |
| --- | --- | --- | --- | --- |
| 5.1 | Automated suite per candidate | `npm test` and `npm run e2e` rerun and recorded in checks | each build | A |
| 5.2 | Real-phone reading checks | CMF Phone 1, Firefox and Chrome, exact versions: swipe, long sutra scroll, large text, reopen | 4.1 | O |
| 5.3 | Offline reading check | Install, airplane mode, reopen, saved place | 4.1 | O |
| 5.4 | Screen-reader and dark-theme pass | Findings logged | 4.1 | O, A |
| 5.5 | Update and restore on an old install | Cached-old to new activation; old backups restore | 4.3 | A |
| 5.6 | Independent review | No-history reviewer gets target, evidence and constraints only | 5.1 | A |
| 5.7 | Learner observation | Owner or learners find a sutra, read it, return, resume next day; friction logged | 5.2 | O |

## 6 Listening (gated, deferred)

Starts only after gate 3.4 and an owner decision (G-15).

Status 2026-12-06: the Listen tab is removed from the app while audio is paused; nothing in this section has started.

| WBS | Work package | Deliverable / done when | Depends | Owner |
| --- | --- | --- | --- | --- |
| 6.1 | Decide SJ-G2/G3/G6 | Prakrit recitation, continue-on-switch, continuous vs pause settled | 3.4 | O |
| 6.2 | One-lesson audio sample | Recorded, pronunciation checked by ear, owner approves | 6.1 | A, O |
| 6.3 | Identity and mapping contract | New recording IDs; no timestamp migration (SJ-R6) | 6.2 | A |
| 6.4 | Player on Listen pages | UC-04 flows built and tested; one player | 6.3 | A |
| 6.5 | Offline preparation | Saved readiness reflects complete files; corrupt and partial states honest | 6.4 | A |
| 6.6 | Hands-free on phone (UC-05, Q-03) | Screen-off, headset, calls, disconnect proved on device | 6.5 | O |
| 6.7 | Audio for remaining lessons | Only after the sample is accepted; no file count taken as fidelity | 6.2, 3.8 | A |

## 7 Release

| WBS | Work package | Deliverable / done when | Depends | Owner |
| --- | --- | --- | --- | --- |
| 7.1 | Release candidate | All Must reading flows Verified on a real phone; spec statuses current | 5.2, 5.3, 4.6 | A |
| 7.2 | Publication gate | Rights, review and source differences recorded (C-01) | 2.1, 3.8 | O |
| 7.3 | Deploy to Vercel | Owner authorizes; Codex redeploys; deployment identity checked | 7.1, 7.2 | O, A |
| 7.4 | Post-release check | Production origin reading, backup and update verified | 7.3 | O |
| 7.5 | Next-chapter intake method | Chapter intake skill reused for later texts; deferred scope kept | 7.4 | A |

## Gates and critical path

- Gate A: 0.1 finds the 2 Dec work, or it is declared lost. Do before any implementation.
- Gate B: 3.4 first-lesson comparison and owner decision. It blocks 3.5, 3.6, 4.1 and all of section 6.
- Gate C: 3.1 reviewer named. It blocks every `reviewed` status and 7.2.
- Critical path for a reading release: 0.1 → 2.1 → 3.1 → 3.3 → 3.4 → 3.6 → 3.7 → 3.8 → 4.1 → 5.2/5.3 → 7.1 → 7.2 → 7.3.
- Can start now, no gate: 0.1, 1.1, 1.2, 2.1, 2.3, 3.1, 4.3, 4.4, 4.5.

## Requirements trace

UC-01/C-01 → 2, 3, 7.2 · UC-02/03 → 4, 5.2 · UC-04/05/Q-03 → 6 · UC-06 → 5.5, 6.3 · UC-07 → 4.7 · UC-09/10 → 4.3, 5.5 · Q-01 → 4.6, 5.4 · Q-02 → 5.3 · Q-05 → 5.7 · Gaps G-01, G-04, G-15..G-20 map to 5.2, 1.3, 6, 3.7, 0.1, 2.3/3.3, 4.3/4.4, 2.1.
