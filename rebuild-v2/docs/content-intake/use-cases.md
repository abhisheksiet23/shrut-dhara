# Content intake use cases

Standard depth for the first editorial increment. The editor prepares content, a qualified reader reviews it and the owner approves release. The accepted order is Ācārāṅga first and one shastra at a time. See the [owner brief](owner-brief.md) for CI-D1 through CI-D4 and CI-N1 through CI-N3, and [findings](findings.md) for the existing workflow.

## Shared rules

- Select by edition, chapter, section and sutra. Preserve existing references and source order. The first increment may insert a source-backed sutra at a vacant canonical coordinate within an existing section. New sections, chapter fills and renumbering need a separate decision. A missing source chapter stays explicit. Record any source numbering difference as a cross-reference with evidence.
- Keep original Prakrit in Devanagari, independently written Hindi meaning, and optional explanation separate. Record edition, locator or page, source attribution, use basis and unresolved differences. Apply the [existing source policy](../../../baseline/docs/sources/README.md).
- A saved draft can be incomplete. Editorial standing follows the existing progression and the actual checks performed. In this proposed workflow, changing substantive content after review requires review again. The editor records who acted and the exact version acted on.
- Private draft records, review notes and raw source material stay outside reader packages. Selected draft text can appear in isolated previews. Production packages include only the eligible batch. Each package has an explicit change list and identifies its base corpus and candidate revision.

## CI-01 · Create or revise a sutra

The editor opens the current edition and selects a reference. The form shows the current version and its source context. The editor saves new text or a correction along with the source location, cross-reference if needed and any unresolved issues. A missing value can remain in a draft with its issue visible. An invalid or duplicate new reference produces a field-level error and preserves the editor’s work. **Done when** a saved draft survives reopening, and the same reference still opens the published version in the live reader.

## CI-02 · Record comparison and review

The editor prepares a focused review packet containing the unit, source citations, before-and-after text and any flagged questions. A qualified reviewer resolves the flagged differences and identifies which units they actually reviewed. Other changed units keep the standing supported by their evidence. If the text is sent back, the editor can revise it and regenerate the packet. **Done when** a recorded review identifies the exact version, a subsequent substantive edit invalidates its applicability, and unresolved questions stay visible for the next pass. The first real batch depends on CI-N1 and CI-N2.

## CI-03 · Preview a content batch

The editor selects the intended changes, including valid drafts, and checks the local preview. The program shows rejected items and keeps drafts available for correction. A stale base revision requires the editor to reconcile changes before regenerating. **Done when** the selected batch renders in the actual reader in source order, unrelated passages are unchanged, and an existing bookmark still opens the same sutra.

## CI-04 · Hand off an approved batch

Under CI-D3, the owner accepts the exact batch for release after flagged differences are resolved and each changed unit’s standing is disclosed. The program produces a validated artifact and a change summary. The deployment operator builds and verifies that artifact through the existing release process. If a build or deploy is interrupted, reconcile the actual served revision before retrying. **Done when** the deployed edition and revision are identifiable, the selected text is visible, and offline preparation serves the same revision after the reader updates.

## CI-05 · Follow coverage and complete Ācārāṅga

The editor maps each in-scope source section to its book, app reference or planned reference, text coverage and review standing. The program distinguishes absent source material, missing entries, drafts, unresolved flags and approved coverage. The owner reviews the resulting completion checklist against CI-D4. **Done when** every in-scope section is accounted for, any exceptions are recorded and accepted, and the owner can identify the exact revision that completes the shastra. Keep the next shastra pending until this acceptance.

## CI-06 · Browse both books of Ācārāṅga

When the Book II source map is established, expose both books under the same shastra. Opening a Book II passage uses its own reference namespace. Existing Book I links and bookmarks resolve as before. Verify both book selections and offline behavior before calling the complete text available. Detailed Book II navigation and order depend on CI-N3.

| Scope | Proposed priority | Status |
| --- | --- | --- |
| CI-01 and CI-03 | First editor prototype and build | Drafted |
| CI-02 and CI-04 | First approved content release | Drafted |
| CI-05 | Coverage tracking from the first batch through sign-off | Drafted |
| CI-06 | Book II addition before Ācārāṅga completion | Identified |
| Next shastra, current audio and concurrent remote editing | Separate increments | Identified |
