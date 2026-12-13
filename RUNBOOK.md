# Runbook

Every item moves through: `idea → scripted → qa_passed → packaged → voiced → rendered → scheduled → live`, or `blocked` with a reason.

State lives on the Sapnoo Studio dashboard as files: `pipeline` (items), `trends`, `growth`, `channel`, `setup`, `runlog`, `handbook`. Dev's holds (the Hold button) live in `data/studio/holds/<itemId>`, shown by the `holds` dataset; runs read them and never write or delete them. Each run reads the latest file, changes it, uploads the new version and points the dataset at it (never edit by hand-copying old output).

## 1. Daily studio run — cloud, 02:21 IST (PC can be off)

1. **Load:** handbook, channel record, pipeline, yesterday's trends, runlog.
2. **Fix flags first:** an item whose notes flag a problem to fix before voicing (an overlap with another item, a weak beat) gets that part rewritten and goes through `sapnoo-kids-qa` again. Update its packaging wherever a title, description or thumbnail text depends on the change, then mark the flag fixed in the notes with the date.
3. **Scout** (`sapnoo-trend-scout`): live autocomplete for today's seed rotation with curl from the shell (Dev allowed suggestqueries.google.com); WebFetch only if the shell is refused. Write trends rows; flag new phrases; add up to 5 scored ideas.
4. **Plan** (`sapnoo-growth`): keep the calendar filled 14 days ahead of today or the first-upload date, whichever is later — 3 Shorts + 1 long video per day, in the target mix. Give each slot an item.
5. **Write:** script the next 6 unscripted items in calendar order (`sapnoo-episode-pipeline` §Script). Shorts can be cut from an episode's best moment. If the runlog has no `Sapnoo daily run` row from the day before, that run was missed: catch up with up to 12.
6. **QA:** run `sapnoo-kids-qa` on each new script; fix, or mark `blocked` with the reason.
7. **Package** (`sapnoo-packaging`): for each `qa_passed` item, write native title, description, hashtags and thumbnail text for every active language; mark `packaged`.
8. **Publish to dashboard:** upload the new pipeline and trends files, update their datasets with `updated.at` and `by: "Sapnoo daily run"`, and add one row to the `runlog` file saying what changed.
   Then push the same pipeline to the live agent dashboard: `python3 tools/studio_status.py sync-pipeline <pipeline file>` (see section 4).
9. **Report:** only if something needs Dev (a block, a missing credential, a policy question), say so in one short message.

Time box: stop starting new items after about 60 minutes and leave every file consistent.

## 2. Studio session — Dev's computer (Mac), when on

1. Load the dashboard files, and the holds Dev set with the dashboard's Hold button: `db_list` on `data/studio/holds` (one document per item id, `{held, at, by}`; a missing document means not held). Any held item that is already `scheduled` on YouTube: set it to **Private** in Studio first and add a runlog row saying so.
2. **Voice** `packaged` items in every active language (`sapnoo-localize`, `sapnoo-episode-pipeline` §Voice).
3. **Animate and render** (`sapnoo-episode-pipeline` §Animate, §Render).
4. **Upload** rendered items through YouTube Studio in the Sapnoo Chrome profile (`sapnoo-publisher`): Scheduled at the calendar slot, language titles and descriptions, audio tracks; record video IDs. Only when `autoPublish` is true, and never for an item whose hold has `held: true`.
5. **Measure:** read subscribers and views from YouTube Studio; add today's row to the `growth` file.

Report to the live agent dashboard as you go (section 4): `mac-session` running at the start and done at the end, and each item's stage after voicing, rendering and scheduling.

**Which Chrome:** on 13 Dec 2026 Dev chose one Chrome on the Mac for all YouTube work: Claude in Chrome device `f1b4c93e-61a1-461b-9f49-7b66028fd9d5` (the same value is the `youtubeBrowser` row of the channel settings). Select that device; display names such as "Browser 3" change between sessions, the id doesn't. Before any YouTube action, check that YouTube Studio opens channel `UCvFi9mjy-DGQh0ygnpsdgLg`. If that device isn't connected, or it shows another account, stop and ask Dev; never pick another browser yourself.

**Where files go:** the Mac's studio folder is `~/Developer/SapnooStudio` (`renders/`, `audio/`, `thumbnails/`). It must be connected to the session before files can be written there.

## 3. Weekly growth review — Mondays, cloud

Compare subscribers with the sprint checkpoints; rank videos by subscribers gained per 1,000 views; shift next week's mix toward what works (`sapnoo-growth` §Weekly review). Write the decisions into the `runlog` file.

## 4. Live agent dashboard (Vercel)

A live window on the studio, separate from the claude.ai dashboard (which stays the source of truth). Setup and the full command list: `dashboard/README.md`.

- Every run reports itself with `tools/studio_status.py`: `agent <id> running --task "..."` when it starts, `done` when it ends, `error --error "..."` when it fails. Use the agent ids from `.claude/agents` and `daily-run`, `backup`, `mac-session`, `weekly-review` for the runs.
- When an item changes stage or a step starts or ends, report it: `item <itemId> --stage <stage> --step <step>=<state>`.
- Wrap long commands (renders, voicing) in `studio_status.py run <agent> --task "..." -- <command>` so failures show up with their error.
- It needs `SAPNOO_DASHBOARD_URL` and `SAPNOO_DASHBOARD_TOKEN` in the environment. If they're missing or the dashboard is down, the tool warns and carries on; never let reporting stop a run, and never print the token.

