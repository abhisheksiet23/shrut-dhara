# Trial findings

The [brief](owner-brief.md) owns decisions and unknowns. The [specification](use-cases.md) owns observable rules.

## Problem, people and evidence

The owner seeks an account-free study experience for an individual Hindi-speaking Jain scripture learner, primarily on Android, with English controls. The learner needs to recognize the source unit they are reading or hearing, then return to it accurately. Qualified editorial reviewers determine review standing. The candidate follows the owner's Angular and PWA constraints. A type scale and navigation structure are delegated design decisions.

Observed in the packet at baseline `7c217c1ef168fb185d23c69b51b6ecd6e4fcabb9`: `book.json` is current revision `hindi-meaning-r2`. The chapter slots include chapter 7 with a lost-chapter note. Unit fields are number, meaning, status and optional Prakrit. The historical manifest is keyed to `hindi-meaning-draft-v1`; the packet gives two examples where the text changed and provides no audio mapping. This inventory was examined locally. The running baseline and its private data were outside the fresh-room evidence boundary.

## Jobs and journey

| Job and evidence | Stage and evidence | Decision and obstacle | Use case |
| --- | --- | --- | --- |
| Find and study Hindi scripture · owner-stated | Discover · owner-stated | Decide where to start and see what is available before opening a passage. | Browse |
| Find and study Hindi scripture · owner-stated | Read · owner-stated | Follow source order and recognize meaning and available original while reading long units. | Read |
| Return to work · owner-stated | Resume · owner-stated | Distinguish the latest reading place from a listening selection and from deliberate bookmarks. | Read, Bookmarks, Listen |
| Plan offline study · owner-stated | Prepare · owner-stated | Determine whether the book and the desired media can actually be used offline. | Offline |
| Plan offline study · owner-stated | Recover after interruption · inferred | A learner might reopen at the same reference after losing reception. The frequency and current workarounds are unknown. | Listen, Offline |
| Keep personal study history · owner-stated | Move or recover local study state · owner-stated | Read what will be replaced and which references cannot resolve before confirming. | Personal backup |

## Tensions and increment

The requested listening journey needs matching audio. The supplied historical audio would misrepresent two revised units at a minimum. Represent the unavailable current state honestly and use retired recordings only in a marked transport check. An inferred usability hypothesis is that one clear route to read and one distinct listening context will make the two places recognizable. The cheapest test is to observe a learner switch after opening a different reference and ask where each journey will resume. Another inferred hypothesis is that visible chapter and section context helps with unfamiliar numbering. Test by asking a learner to open a specified later unit on a phone-width viewport without coaching.

Detail the single learner study increment. Keep the wider obligations visible for later verification. The packet neither establishes current preview/restore compatibility nor supplies reviewer or physical device evidence.
