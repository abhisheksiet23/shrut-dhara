# Content intake findings

The owner requested a new program to add data to Shrut Dhara and a plan for it. The findings below distinguish the live reader’s capabilities from proposed editorial behavior.

## Current system

- Observed in the initial rebuild release and its input. At that release the reader consumed one static book with 283 sutras in 44 sections across nine chapter slots, seven Prakrit entries, zero separate explanations and 283 draft labels. Existing content passed through the build and the public HTTPS bytes were verified. [Content provenance](../../input/provenance.md) · [Initial rebuild deployment](https://vercel.com/abhishek-9299/shrutdhara/7HCgXN2UTTTsxoepAT6uFmZze3ym)
- Observed in the local corpus and Jacobi’s printed contents. The live file is explicitly Book I. Jacobi includes a Second Book under the same shastra. The app numbers विमोक्ष and उपधानश्रुत as chapters 8 and 9, while Jacobi lists the corresponding lectures as 7 and 8. Record and verify the crosswalk before treating either sequence as a canonical key. [Current corpus](../../input/book.json) · [Jacobi’s 1884 contents](https://sacred-texts.com/book/jaina-sutras-part-i/contents)
- Observed in the runtime contract. The edition and three coordinates identify a sutra. Bookmarks and reading position use that reference. The reader displays the original and explanation when supplied. A fresh site build also regenerates the offline resource manifest. [Reader model](../../src/content.ts) · [Study use cases](../../analysis/use-cases.md) · [Offline manifest configuration](../../ngsw-config.json)
- Observed in the source policy. Jacobi 1884 numbering is the reader’s coordinate system. Agamodaya and Jacobi references can have different boundaries. The chapter intake procedure already defines source comparison, review and rights checks. The owner approves but does not perform qualified Prakrit review. [Source ledger](../../../baseline/docs/sources/README.md) · [Existing intake procedure](../../../baseline/docs/skills/shrutdhara-chapter-intake/SKILL.md)

| Coverage checkpoint | App chapter slots | Sections | Hindi meanings in the live file | Prakrit entries in the live file |
| --- | --- | ---: | ---: | ---: |
| Book I, शस्त्रपरिज्ञा | 1 | 7 | 48 | 7 |
| Book I, remaining available chapters | 2–6, 8–9 | 37 | 235 | 0 |
| Book I, महापरिज्ञा | 7, recorded as lost | 0 | 0 | 0 |
| Book II | No live entries. Verify the source map and edition before counting required units. | — | 0 | 0 |

## Editorial job and journey

The editor’s inferred job is to get a correct, traceable change into the reader without hand-editing the public corpus or losing notes when a reviewer sends it back. The reviewer’s inferred job is to resolve a specific textual doubt with enough context to check it. Confirm both with a first-lesson rehearsal.

| Stage and evidence | Need and proposed flow |
| --- | --- |
| Choose passage · inferred | Find the edition, chapter, section and sutra and record the source cross-reference. CI-01. |
| Prepare draft · inferred | Enter the original, Hindi meaning and explanation separately and retain uncertainties. CI-01. |
| Compare · observed procedure | Check the source order and differences before setting editorial status. CI-02. |
| Preview · inferred | See the resulting reader and the changed references before accepting the batch. CI-03. |
| Release · observed mechanism | Build the static site and promote the verified Vercel deployment after owner authorization. CI-04. |

The highest-risk mistakes are silently assigning a different edition’s numbering, overstating review status, and pairing historical audio with current text. A separate content editor can serve current-edition updates using the existing reader contract. A multi-edition catalog or first-class audio would add a reader feature. A structured source packet and a manual edit on one known section are enough to test the workflow before automating extraction.
