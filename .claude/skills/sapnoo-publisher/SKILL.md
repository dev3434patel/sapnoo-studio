---
name: sapnoo-publisher
description: Uploads and schedules Sapnoo videos in YouTube Studio through Claude in Chrome in the Sapnoo profile, with language titles, descriptions, captions and audio tracks. Use only on Dev's computer (his Mac from 12 Dec 2026), only when autoPublish is true.
---

# Publisher

## Preconditions

- Item is `rendered`, its QA result is `pass`, and packaging exists for every active language.
- The channel record has `autoPublish: true`, set by Dev. Otherwise stop and leave the item `rendered`.
- **Not held.** Read `data/studio/holds/<itemId>` on the dashboard with `db_get` right before uploading. If it exists with `held: true`, don't upload; leave the item `rendered`. Holds are Dev's veto and win over everything else here.
- At the start of every publishing session, list `data/studio/holds`: for every held item that is already scheduled, open it in Studio and set Visibility to **Private**, then note it in the runlog. Never delete hold documents.
- Browser: the Chrome Dev chose for all YouTube work, named in RUNBOOK section 2 and in the channel settings row `youtubeBrowser`. Select it by its device id and check that Studio opens the Sapnoo channel. If it isn't connected or shows another account, stop and report; never choose another one yourself.

## Steps

1. studio.youtube.com → Create → Upload videos → the master file.
2. **Details:** English title and description from packaging; thumbnail (needs a phone-verified channel); playlist for the format; Audience: **Yes, it's made for kids**.
3. **Show more:** tags; video language English; title and description language English; category Film & Animation; licence Standard; embedding on.
4. **Video elements:** none (end screens and cards aren't available on made-for-kids videos).
5. **Checks:** wait for the copyright check. Any claim → stop and mark the item `blocked`.
6. **Visibility: Schedule** at the item's slot in IST, at least 24 hours ahead. Never "Publish now".
7. After saving, Studio → Content → the video → **Languages:** add each language's title and description, its audio track when "Add audio" is offered, and captions.
8. Record the video ID, scheduled time and languages done; mark the item `scheduled`.

## Limits

Stop after 15 uploads in a day. From this skill, never change channel settings, delete videos, or reply to anything.
