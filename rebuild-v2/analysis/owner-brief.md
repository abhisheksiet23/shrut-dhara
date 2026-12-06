# Shrut Dhara trial owner brief

An individual learner should be able to study a source unit in Hindi and return to the right passage, with a clear account of what is available for reading, listening and offline use. Observe whether a learner selects the intended unit, distinguishes the two study locations and understands when audio is unavailable. Baseline and target are open. The independent comparison is the trigger. No release date is established.

## Decide now and later

| Rank and decision | Decider | Needed by | Blocks | Default | Effect of choosing differently | Standing |
| --- | --- | --- | --- | --- | --- | --- |
| 1 · D-1 How does a learner open a chapter? | Trial builder (delegated) | Prototype | Browse and Read | Browse expands chapter and section context, then a unit opens the reader. | Immediate chapter entry would shorten the first visit and make browsing a saved location more ambiguous. | Delegated, 2026-12-02, local trial |
| 2 · D-2 How precise is the saved reading place for this trial? | Trial builder (delegated) | Core candidate | Read | Reopen at the unit start and retain the complete scrollable passage on screen. | Paragraph or pixel restoration would add a distinct persistence and reflow check. | Delegated trial default, 2026-12-02 |
| 3 · D-3 What if a backup refers to material unavailable here? | Trial builder (delegated) | Core candidate | Personal backup | Keep exact references and show unresolved counts in review and after replacement. | Dropping missing references would prevent recovery when the correct edition or recording returns. | Delegated trial default, 2026-12-02 |
| 4 · D-4 What belongs in later device and update work? | Owner | Before release planning | Device, update and migration acceptance | Keep cooperative single-window handoff, user-directed updates, legacy migration and physical Android verification open after the core trial. | A wider trial needs current audio and physical device availability earlier. | Proposed |

## Facts we need

| ID | Fact | Supplier | Needed by |
| --- | --- | --- | --- |
| N-1 | Matching current recordings, revision mappings, and confirmed rights and review status. | Content owner and qualified reviewers | Before current listening can be accepted |
| N-2 | Physical Android browser and external-control support and acceptable interruption behavior. | Owner and device testers | Before device acceptance |
| N-3 | Resume precision and comprehension acceptance thresholds. | Owner and learner testers | Before release acceptance |
| N-4 | Legacy backup format and safe migration or rejection behavior. | Baseline maintainer | Before compatibility can be accepted |

## Trial cut

| When | Flow | Relative size | Value |
| --- | --- | --- | --- |
| Core | Browse, read, bookmark and reopen with current material | Medium | High |
| Core | Export and review personal backup before replacement | Medium | High |
| Core | Offline reading after preparation and truthful audio availability | Medium | High |
| Core, conditional on N-1 | Listen, seek, resume, save and remove matching media | Large | High |
| Next, proposed | Cooperative window handoff, controlled updates and old backup migration | Large | High |
| Later, proposed | Hands-free flows, interruption recovery and physical device matrix | Large | High |

Build time and cost for a wider release are unknown and need an engineering estimate. Trial authority covers local implementation and evaluation. The owner controls release, the source packet controls the content, and qualified readers control review standing.
