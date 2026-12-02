# Shrut Dhara · Independent Angular trial

The local app reads the supplied 283 Hindi meanings in source order. It saves reading progress, bookmarks and text size on this device, and offers a JSON export and reviewed replacement. A successful online visit prepares the book for offline reopening. The available source text and editorial standing are carried through from the input packet.

**Current Hindi meaning audio is unavailable.** The supplied recordings belong to an earlier text revision. The main app shows this availability and preserves any unresolved listening references from a backup. The developer transport lab uses those retired recordings under their own revision, on a different port.

## Run locally

The development environment used Node 26.14.0, Angular 21.2.19 and Chromium. Dependencies are pinned in the npm lockfile.

| Surface | Command from this directory | Address |
| --- | --- | --- |
| Production bundle | `npm ci`, `npm run build`, then `npm run serve` | [127.0.0.1:4291](http://127.0.0.1:4291/) |
| Experience prototype | `npm run prototype` | [127.0.0.1:4290](http://127.0.0.1:4290/) |
| Retired audio lab | `npm run transport` | [127.0.0.1:4292](http://127.0.0.1:4292/) |
| Development UI | `npm run dev` | [localhost:4293](http://localhost:4293/) |

The production and prototype modes have `#read`, `#browse`, `#listen`, `#bookmarks` and `#settings`. The prototype can preview [this sample file](prototype/sample-backup.json). Use an exported file or the version 1 schema in [personal.ts](src/personal.ts) for production. The local production server provides static assets from `dist/browser`; an unknown asset gets a 404. Angular's production service worker is required for the offline behavior. Browser checks start and close their own localhost servers. Set `SHRUT_CHROMIUM` if the bundled test path differs on your machine.

## Evidence and limits

- [Owner brief](analysis/owner-brief.md), [findings](analysis/findings.md), and [use cases](analysis/use-cases.md)
- [Prototype choices and review](design/prototype.md)
- [Production and transport checks](evidence/results.md)
- [Requirements](input/requirements.md) and [data provenance](input/provenance.md)

Reading resumes at the selected sutra, starting at the top. Offline data is held by browser storage. Eviction may require another online visit. The implemented backup format is specific to this trial, and compatibility with earlier backups is open. Wider work includes a cooperative one-window handoff, verification of a real update across versions, current media integration and safe removal, interruption and external-control behavior, and physical Android Chrome and Firefox validation. Exact resume and comprehension acceptance thresholds and qualified content review remain open.
