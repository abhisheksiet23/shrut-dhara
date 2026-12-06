# Ācārāṅga content pipeline feasibility

2 December 2026 · Investigate this before building the editor. Start with Ācārāṅga and use the same process for later shastras after its completion.

## What already works without an LLM

I ran the existing [Book I builder](../../../baseline/docs/content/book1/build_book.py) against the checked-in chapter inputs using Python 3.12. It emitted 283 units over nine chapter slots. The output SHA-256 matched the current production corpus exactly, `b4270b03c3e2028d3d151997ec3fa2529835be02093214f536a90862b7eba15c`. The build consumed existing text. The experiment establishes reproducible packaging and says nothing about how the original drafts were produced or their accuracy.

The [first-lesson extraction](../../../baseline/docs/sources/acharanga-1-1.sources.json) contains 13 Agamodaya rows linked to seven app references. Two source rows link to more than one app reference, and ten have OCR notes. A reusable import must preserve this many-to-many mapping and the page evidence. The checked-in notes are working observations awaiting scan verification. [Source policy](../../../baseline/docs/sources/README.md)

## Proposed pipeline

| Stage | Default without an LLM | What still needs judgment |
| --- | --- | --- |
| Acquire | Prefer an authorized machine-readable transcription or a usable PDF text layer. Record edition, source-use basis, page and artifact checksum. Run one batch for an image-only edition and retain raw output beside each scan. | Source eligibility and scan readings. The local Latin-script model needed 12 edits in an 87-letter sample and 67 in a 312-letter sample. [Batch and benchmark](acharanga-batch-ocr.md) |
| Map | Enter the page ranges and explicit source-to-app mappings in structured rows, then validate that every source range and app reference is accounted for. Preserve overlapping and split references. | Where an edition divides or combines passages differently, an editor records the alignment and flags doubts. |
| Prepare | Import existing Hindi drafts as-is with their recorded standing. A knowledgeable human supplies new Hindi meanings or approves intake from a source whose use and reuse are permitted by the project policy. Keep the original and explanation in separate fields. | Meaning, omissions, doctrinal ambiguity and exact readings remain editorial decisions. Missing or uncertain material stays pending. |
| Validate and build | Check identifiers, ordering, source locators, evidence and status. Produce a source-linked change report and deterministic reader JSON. Preview in the actual reader. | A human records the review and accepts the exact version. |

Keep provider calls out of the core pipeline. If a pilot identifies a costly class of exceptions, make assistance optional and local to the flagged passage. Examples are proposing candidate scan readings, highlighting possible omissions in an existing Hindi draft, or suggesting draft wording for a missing Hindi meaning. Store suggestions in a separate review file with the supplied citations and the model identity. The editor chooses whether to copy a suggestion into a draft. The rule checks and the editorial review apply in both modes.

## First experiment

1. Reuse the first seven sutras as a calibration set. Obtain the corresponding scanned pages and establish a qualified, scan-checked reference for the original and source-to-app mapping. Preserve the two known boundary ambiguities as explicit review cases.
2. Pick one short Book I section beyond that set with existing Hindi drafts and missing Prakrit. After confirming the source-use basis, run text extraction or local OCR, map the units, record corrections and export to an isolated reader build. Keep the scan comparison and Hindi review in the human workflow.
3. Record hands-on minutes per accepted unit by stage, corrected characters and flagged substantive errors, unresolved mappings, and coverage in the reader. Hold English, Sanskrit or Prakrit source references fixed when comparing approaches.
4. Add a bounded assisted run only for the bottleneck the no-LLM run exposes. Use comparable passages and the same reviewer criteria. Retain assistance only if it reduces total editor and reviewer time without more unresolved substantive issues. Record calls and tokens when used.

The current proof covers packaging from prepared inputs, source-linked draft intake and a local OCR benchmark. Qualified review and Hindi authoring effort still need to be measured. The Book II draft demonstrates how to preserve its printed abbreviations and distinguish its references from Book I. [Coverage and remaining work](acharanga-batch-ocr.md)
