# Shrut Dhara: basic requirements for an independent trial

This packet is the entire product input to the blind builder. It intentionally excludes the current application's layout, code, architecture and design artifacts. Product rules were extracted from repository instructions, product requirements and confirmed owner direction at baseline revision `7c217c1ef168fb185d23c69b51b6ecd6e4fcabb9` on 2026-12-01. This is an experimental rebuild, not an authorized replacement or deployment.

## Purpose and audience

An individual learner reads and listens to Jain shastras in Hindi, primarily on an Android phone. Interface controls and messages are English; scripture/meaning content is Hindi. No account, registration, advertising, subscription, mandatory cloud database or paid API. Web delivery/PWA and Angular are owner-selected platform constraints. Desktop/tablet should remain usable.

## Essential behavior

1. Find available scripture/chapter material and understand what can be read, played, or used offline. Keep chapter, section and numbered source-unit orientation visible and source information accessible.
2. Read unit by unit in the chosen source edition's order; move previous/next without losing long text. Keep original text, Hindi meaning and explanation distinguishable when those components actually exist.
3. Remember reading location independently of listening location. Browsing content or changing modes does not overwrite the other journey. Opening an explicit reading destination may update reading location; explicit playback selection may update listening location. Reopening remains paused.
4. Bookmark a source unit, revisit it, and remove its bookmark. Stable source identities matter more than screen position.
5. Listen to real supplied Hindi meaning audio for the selected unit, pause/resume, seek, replay and navigate adjacent units. Display the reference that matches the recording. Stop at unavailable material or the chapter boundary; never silently skip missing audio or fabricate playback. No cross-chapter autoplay.
6. Save available audio for offline use, distinguish saved from online-only media, report download/playback failure truthfully, and remove saved media deliberately. Personal references survive audio removal. Reading and saved audio should work after reopening offline.
7. Export personal progress/bookmarks/preferences to JSON without content/audio bytes. Restore validates, previews and explicitly confirms replacement; cancel/invalid files leave personal state unchanged. Successful restore stays paused. Unresolved content/recording references are retained or explicitly reported; never guess timestamp migration.
8. Comfortable long-form Hindi reading, readable enlarged type, keyboard operation, visible focus, accessible labels, and responsive phone/tablet/desktop layouts. Empty, unavailable, loading, failure and recovery states must match actual behavior.

## Content integrity and shared fixtures

- The agreed current learning model is Hindi meaning **sutra by sutra** in source order. Do not recreate storified narration, invented connecting stories, thematic reordering or chapter summaries as the meaning.
- Use supplied public-domain-source-derived content/audio only. Preserve its real attribution and review status. Do not invent scripture or mark drafts reviewed/approved.
- Original Prakrit availability/recitation and qualified editorial/pronunciation review remain unresolved. Missing original text must remain missing.
- Each unit has draft/compared/reviewed/approved standing; only a qualified reader establishes reviewed. The owner is not the Prakrit reviewer.
- Public-domain source boundary: Agamodaya 1916, Jacobi 1882/1884. The 1999 Padma Prakashan source is comparison-only and cannot be copied.
- No new meanings, new recordings, bulk content generation, publication or contacting publishers/scholars in this trial. Reuse supplied fixtures and label their status.
- Source IDs belong to an edition; positions belong to a recording revision. Changed recordings never inherit timestamps without a valid mapping.

## Full-product obligations to retain visibly

The core trial does not erase the wider product obligations: one active study window and safe cooperative handoff; user-directed updates that preserve progress; compatibility/backup migration; prepared offline hands-free listening and supported external media controls; interruption/disconnect pause/recovery; safe media removal; physical Android Chrome/Firefox validation. Implement where within the chosen scope and report omissions as gaps, not successes. Do not claim driving safety or device support from a desktop simulation.

## Trial authority and unknowns

The owner authorized an independent local rebuild and comparison using app-analyze, app-prototype, app-frontend. Reversible design/implementation details may be chosen for the experiment and marked provisional; retain the requirements above. No release, deployment, replacing the baseline, commit, push or spending is authorized. Success thresholds for comprehension, exact resume tolerance, device support and content approval are unknown. Do not invent them.

Deliver a working core candidate and honest analysis/design/implementation artifacts. The experiment protocol owns the comparison tasks; it is not a desired UI design.
