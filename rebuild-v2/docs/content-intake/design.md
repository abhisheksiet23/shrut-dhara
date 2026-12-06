# Content editor technical design

Provisional design for the Ācārāṅga workstream. Run the [content-pipeline feasibility pilot](pipeline-feasibility.md) before building the editor. See the [behavior specification](use-cases.md) and [decision register](owner-brief.md).

## Design decisions

| Decision | Recommendation and reason | Revisit when |
| --- | --- | --- |
| ADR CI-01 · Editor and storage | A separate local browser UI backed by a loopback Node process and local draft files. Reuse the existing Node workflow. The editor can open a known sutra and compare it side by side with the draft. A command-line-only tool would make validation easy but leave entry and review to external editors. | Several editors need shared data and enforceable role boundaries, or an existing admin system becomes an adequate fit. |
| ADR CI-02 · Reader boundary | Keep the static Book I contract for the first batches. For Book II, propose a small static shastra manifest listing the books in source order, with each book in its own versioned content file and reference namespace. Retain the current Book I ID and coordinates. The manifest lets the reader expose both books and verify offline preparation against the available content. | Confirm the manifest shape and offline behavior in a Book II prototype. |
| ADR CI-03 · Release | Preview the candidate through the actual reader. Hand off a content artifact and change list to the existing release process. Keep editorial tools outside the production site. | Publishing frequency justifies connecting the approved artifact to a maintained pipeline. |

## Responsibilities and recovery

| Boundary | Responsibility and proof |
| --- | --- |
| Editor and local store | Bind only to loopback and restrict mutation requests to the editor’s origin. Atomically save drafts and review records outside the reader assets. Check expected draft version before writing so a stale editor tab cannot overwrite a newer save. Reopen after interruption and verify the last complete save. |
| Validator and exporter | Use the existing book shape and edition-scoped keys. Verify unique coordinates, source order, allowed status and that the base digest still matches. Check editorial record versions and eligible changes. Build the candidate in a staging directory and verify it before handing it off. With identical base and batch inputs, regenerate the same content bytes. Test duplicate IDs, stale revisions, invalid review state, lost chapters and a deliberately interrupted export. |
| Reader preview | Use an isolated build and origin so drafts cannot overwrite the live artifact or use live browsing data. Run CI-03 with a real bookmark reference. Diff the candidate against the base and account for every changed passage. |
| Vercel release | Build from the exact exported book, regenerate the service worker, and record the public URL, deployment and content digest. Retain the last verified deployment for rollback. Verify an offline reopen and a previously cached profile picking up the new revision. |

The production rebuild is currently in a standalone workspace directory. Establish one versioned source of truth for the active reader and corpus before the first new content release. Use the production bundle and book digests to reconcile the starting point. The editor’s draft records can link to baselines without becoming part of the public payload.

## Delivery sequence

1. Map Book I and Book II coverage, including numbering differences, and build the prototype around one existing first-lesson coordinate.
2. Build draft saving, validation, change preview and the reader export. Add the review record and approved batch handoff. Use section batches to complete Book I.
3. Add the Book II content file and book selection under Ācārāṅga. Seed a Book I bookmark and verify it resolves before and after the change. Verify online and offline reading in both books.
4. Check both books against the agreed completion criteria, record the accepted revision, and leave the next shastra pending until that sign-off.

These are planned checks. Implementation, production content changes and deployment are outside this planning work.
