# Ācārāṅga batch OCR

Jacobi’s 1882 edition has 139 numbered text pages. Book I ends at page 48 and Book II spans pages 49–139. The batch fetches the historical scan images and runs the Latin-script model in Tesseract locally. Each page record retains the scan URL, scan hash, OCR confidence and raw output. The reader links to the scans and loads Prakrit only from its checked source packets. [Book I scan](https://jainqq.org/explore/011127/15) · [Book II scan](https://jainqq.org/explore/011127/63) · [Final page](https://jainqq.org/explore/011127/153)

Both CPU OCR models extracted all 139 pages. The audit verified continuous numbering, 139 unique scan hashes, the expected viewer URL for every page and a non-empty IAST record whose hash matches the same scan used for the general Latin comparison. The IAST output is in `docs/content-intake/evidence/raw-ocr/iast`.

## Run and resume

Run from `rebuild-v2` in PowerShell. These commands set up the IAST model in the ignored evidence directory. The full batch resumes from existing page records and verifies each corresponding cached image hash. The batch can also take an inclusive printed-page range at the end of the command.

```powershell
$ocrEngine = 'docs/content-intake/evidence/ocr-engine'
$ocrOutput = 'docs/content-intake/evidence/raw-ocr/iast'
npm install --prefix $ocrEngine --no-audit --no-fund tesseract.js@6.0.1
New-Item -ItemType Directory -Force "$ocrEngine/iast" | Out-Null
curl.exe --fail --location https://raw.githubusercontent.com/Shreeshrii/tesstrain-Sanskrit-IAST/main/tessdata_fast/IASTuned_0.088000_1951804_15423100.traineddata --output "$ocrEngine/iast/latn.traineddata"
node tools/ocr-acharanga.mjs $ocrOutput "$ocrEngine/iast"
node tools/measure-acharanga-ocr.mjs $ocrOutput
```

The batch requires internet access for pages absent from the local cache. Recognition runs on the local machine and uses zero language-model tokens. A saved OCR folder contains both the raw text and the scan needed to check it. [Tesseract model documentation](https://tesseract-ocr.github.io/tessdoc/Data-Files.html)

The IAST model had SHA-256 `af42a2fe3d64902063e61b4112bb0b0e1ed650b421a7800d09625a7d223b0541`. The general Latin comparison model had SHA-256 `cf7216998bf7f363f18e3def04cc6b28ae954d2a5a3bdad09f743c9d3538ef35`. Use a separate output folder to test another model or settings.

## Accuracy check

| Checked passage | Letter edits to match the draft transcription |
| --- | ---: |
| Book I, first sutra of lesson 1.2, printed page 2 | 12 of 87 (13.8%) |
| Book II, first sutra of its opening lesson, printed page 49 | 67 of 312 (21.5%) |

The check uses the best matching passage on each page and folds the three printed vowel circumflexes into macrons. It ignores whitespace, punctuation and digits. These two comparisons include differences from editorial normalization and do not measure sutra numbering or overall accuracy. In the raw pages, `ṇ` can become `ņ`, some vowel lengths change, and section delimiters and footnote symbols can be confused. Keep the raw text in the editorial workspace and apply the checked source packets to the reader corpus.

For a comparison with a hosted specialist, Mistral OCR 4.1 lists US$4 per 1,000 pages, about US$0.56 for 139 pages at that published rate. Compare the exact same scan passages and check section markers before using either engine’s output as transcription input. [Mistral OCR 4.1 pricing](https://docs.mistral.ai/models/ocr-4-1)

### CPU-only model comparison

The Apache-2.0 IAST model `IASTuned_0.088000_1951804_15423100` ran on the same Tesseract.js engine with one CPU worker and the original scans. The model file is 454,137 bytes. The Node process reported 126 MiB resident memory at the final sample, and the three pages took 2.5–3.6 seconds each after initialization. [Model and license](https://github.com/Shreeshrii/tesstrain-Sanskrit-IAST)

| Checked passage | General Latin model | IAST model |
| --- | ---: | ---: |
| Printed page 2, first sutra | 12/87 (13.8%) | 8/87 (9.2%) |
| Printed page 49, first sutra | 67/312 (21.5%) | 42/312 (13.5%) |

The IAST output still corrupts sutra end markers. Printed page 51, for example, renders the first sutra’s marker as `|[¹/|`. Confirm boundaries against the printed pages and the numbered English lesson before adding units to the reader.

## Reader coverage

| Book | Draft Hindi units | Draft Prakrit units |
| --- | ---: | ---: |
| I | 283 | 21 |
| II | 21 | 21 |

Book I has draft Prakrit for its first three lessons. Book II has 14 draft Hindi and Prakrit units in its first lesson and seven in its second. The second lesson’s sutras 3 and 7 cross page boundaries at 51–52 and 52–53. The intake packet retains the printed shorthand and links each sutra to its scan. The draft Hindi meanings and Prakrit transcriptions await qualified review. [Lesson 2 scan](https://jainqq.org/explore/011127/65) · [Lesson 2 English](https://sacred-texts.com/book/jaina-sutras-part-i/book-ii-lecture-1-lesson-2)

Book II’s English contents cover 34 sections across 16 lectures. Lectures 1–7 have 11, 3, 3, 2, 2, 2 and 2 lessons respectively. Lectures 8–16 each have a single entry. The site labels one link as Lecture 5, Lesson 2 even though its closing line identifies it as the end of Lecture 6. Use the printed headings, page numbers and adjacent lessons to confirm these mappings. [Lecture 6, Lesson 2](https://sacred-texts.com/book/jaina-sutras-part-i/book-ii-lecture-5-lesson-2-2)
