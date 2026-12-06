# Ācārāṅga Prakrit intake pilot

2 December 2026 · Book I, शस्त्रपरिज्ञा, second lesson · reader units 1.2.1–1.2.6.

## Content and evidence

The [source packet](acharanga-1-2.json) holds the normalized Roman transcription, the local scan filenames and SHA-256 hashes, and the mapping to reader units. It uses the printed text of Hermann Jacobi’s public-domain 1882 edition, as classified in the [project source ledger](../../../baseline/docs/sources/README.md). Local page images are working evidence for checksum validation. The reader serves the transliteration and links to the scans. [Printed page 2](https://jainqq.org/explore/011127/16) · [Printed page 3](https://jainqq.org/explore/011127/17)

The 1884 numbering used by the reader assigns the opening of 1882 §4 to 1.2.3. The rest of §4 belongs to 1.2.4. Section 1.2.5 spans both pages. Its printed repetition marker is retained in the packet and expanded in the reader following the opening parallel. The packet joins split lines, removes footnote numbers, retains the editor's parenthetical readings and normalizes vowel-length typography and final nasals for Devanagari display. The meaning in 1.2.5 includes an interpretive clause supplied parenthetically in the English translation. The original pane follows the printed Prakrit. [1884 numbering and translation](https://tianmu.org/good-work-library/jain/akaranga-sutra-hermann-jacobi)

This is a draft transcription prepared with Codex assistance from the scans. A qualified reviewer still needs to check the reading and expansion in 1.2.5, the §3–§4 alignment, and the remaining normalized spellings against print. The pilot did not measure human review minutes or compare an independent human transcription with the assisted transcription.

## Run the intake

From the rebuild directory, run the first command to validate the packet and see the proposed changes. Run the second to apply it, then build and check the reader.

```powershell
node tools/import-prakrit.mjs docs/content-intake/acharanga-1-2.json
node tools/import-prakrit.mjs docs/content-intake/acharanga-1-2.json --apply
npm run build
npm run check
```

The importer checks the edition, ordered unit coverage, scan hashes, per-unit page references, and accepted transliteration characters before it writes. It refuses conflicting text or attribution on an already populated unit. The import and build make zero model calls. If the old Python builder is used to regenerate the baseline corpus, apply the source packet to that regenerated corpus before building the reader.

## Results and next section

- The app now contains Prakrit for **13 of its 283** Book I units. The six new ones have visible edition and page links. The existing Hindi meanings and sutra IDs match the baseline.
- The first application changed six records. The second reported zero changes and the SHA-256 of the reader file stayed the same.
- Chromium opened all six originals, checked their page links and review notice, and passed the existing regression for reader state, backups and offline reopening. [Mobile reader capture](evidence/evidence/acharanga-1-2-prakrit.png)

Use the same packet and reader check for the third lesson. Establish the scan-to-unit mapping before transcription because the 1882 and 1884 paragraph breaks also diverge there. Keep review time and unresolved readings per lesson so the project can see whether better source extraction or targeted assistance saves work.
