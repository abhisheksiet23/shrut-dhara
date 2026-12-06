# Shrut Dhara content editor

Planning proposal · 2 December 2026

Complete one shastra at a time. Ācārāṅga Sūtra is first, and the next shastra starts after the owner accepts its completion. The program should show what each section still needs and let the editor take a batch through drafting, review, and preview. Measure coverage by book and section and track whether each change can be traced to its source. Baseline and targets for editorial time are open.

## Decisions

| Rank | Decision | Decider and timing | Proposed default | What changes with another choice | Standing |
| --- | --- | --- | --- | --- | --- |
| 1 · CI-D1 | In what order do we add shastras? | Owner | Work on one shastra at a time, completing Ācārāṅga before starting the next. | The program may use section batches within that shastra. | Confirmed by owner |
| 2 · CI-D2 | Who needs to edit from day one? | Owner, before implementation | One local editor prepares changes. Reviewers can receive a focused review packet. | Concurrent remote editing changes storage, identity, permissions and conflict handling. | Proposed |
| 3 · CI-D3 | What can go live? | Owner, before the first content release | Preview drafts locally. For the first live batch, have a qualified reviewer resolve flagged differences and record which units they reviewed, then obtain owner acceptance of the exact batch and its disclosed statuses. | Requiring qualified review of every changed unit would add reviewer time and change batch eligibility. | Proposed for new material |
| 4 · CI-D4 | What counts as Ācārāṅga complete? | Owner, before content sign-off | Cover Books I and II of the selected source. Require sourced original and Hindi meaning where available, resolve or disclose source gaps, and treat explanations as optional and audio as a separate milestone unless requested for completion. | A Book I-only release would be a checkpoint. Required explanations or audio would add a separate body of work. | Proposed |

| Fact | Needed from | Needed by |
| --- | --- | --- |
| CI-N1 · Exact sutra references, or source pages, for the first real batch and evidence that the source can be used | Owner and editor | Real content intake |
| CI-N2 · Qualified reviewer for disputed text and the first batch, with a way to record their decision | Owner | Review and live submission |
| CI-N3 · Source list and reference mapping for Book II, and an edition crosswalk for Book I numbering differences | Editor and qualified reviewer | Before adding new book coordinates or declaring coverage complete |

## Proposed first release of the editor

Start by mapping the source and current coverage for both books. Rehearse one section batch in Book I, then complete Book I section by section. Add Book II to the same shastra and support navigation between the two books while preserving existing Book I references. Sign off on Ācārāṅga as a whole before opening the next shastra.

[Findings](findings.md) · [Use cases](use-cases.md) · [Technical design](design.md)
