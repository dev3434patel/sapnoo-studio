# Sapnoo Studio · live agent dashboard

One page that shows every Sapnoo agent and every video as it moves through the studio, updated every 4 seconds:

- **Scheduled runs:** daily studio run (02:21 IST), nightly backup (03:07 IST), Mac studio session, weekly review. Each shows Running, Done, Error, *Missed run* (didn't start within 45 minutes of its time) or *No signal* (running, but silent for 15 minutes), plus last and next run.
- **Agents:** the 11 roles in `.claude/agents`, with the current task, video, step, progress bar and the latest error.
- **Coming up:** the next upload slots, each marked *On track*, *At risk* (under 72 h and not rendered) or *Too late to schedule* (under 24 h and not scheduled, since uploads must be scheduled 24 h ahead).
- **Production board:** every video by stage, with a 9-segment bar for script, QA, packaging, thumbnail, voice, animation, editing, render and posting. Filter Shorts or long videos.
- **Activity:** every start, finish and failure, newest first. Tap an agent to filter.

It only shows what the agents report. Nothing is invented: an agent that hasn't reported yet says so.

## How it fits together

```
cloud daily run ─┐                              ┌─> Vercel (this app) ─> Redis (Upstash)
Mac session ─────┼─ tools/studio_status.py ─────┤        ▲
any agent ───────┘   POST /api/ingest (token)   │        │ GET /api/state (login cookie)
                                                └────────┴─ you, in the browser
```

The claude.ai Sapnoo Studio dashboard stays the source of truth for the pipeline files. This app is a live window on top: agents send it short status reports, and the daily run pushes the whole pipeline after it publishes.

## Deploy on Vercel (about 10 minutes)

1. **Import:** vercel.com → Add New → Project → import `dev3434patel/sapnoo-studio`. Set **Root Directory** to `dashboard`. Framework preset: Next.js (detected). Don't deploy yet if it asks for variables; add them first.
2. **Storage:** in the new project → Storage → Marketplace → **Upstash for Redis** → create a free database and connect it to the project. That sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
3. **Variables:** Project → Settings → Environment Variables, for Production (and Preview if you use it):

   | Name | Value |
   |---|---|
   | `DASHBOARD_PASSWORD` | the password you'll type to sign in, 12+ characters (16+ is better) |
   | `SESSION_SECRET` | output of `openssl rand -base64 32` |
   | `STUDIO_INGEST_TOKEN` | output of `openssl rand -hex 32` |

4. **Deploy** (or Redeploy). Open `https://<project>.vercel.app/api/health`: it should say `{"ok":true,"storage":"redis","missing":[]}`. Then open the site and sign in.

Nothing is public except the login page, `/api/health` (says only whether setup is complete) and `/api/ingest` (needs the token). Search engines are told not to index it.

## Point the agents at it

Set these where the agents run, never in the repo:

```bash
export SAPNOO_DASHBOARD_URL="https://<project>.vercel.app"
export SAPNOO_DASHBOARD_TOKEN="<the STUDIO_INGEST_TOKEN value>"
```

- **Mac:** add both lines to `~/.zshrc` (or `~/Developer/SapnooStudio/.env`, which git ignores).
- **Cloud daily run and backup:** add both as environment variables of the cloud environment the scheduled runs use.

Test from either place:

```bash
python3 tools/studio_status.py --strict event info "Dashboard connected"
```

It appears in Activity within 4 seconds.

## Reporting cheat sheet

```bash
S=tools/studio_status.py

# agent status: idle | running | waiting | error | done
python3 $S agent story-writer running --task "Scripting next 6" --item S-021 --step script
python3 $S agent animator-2d running --task "Rendering master" --item S-021 --step render --progress 40
python3 $S agent story-writer done --task "Scripted 6 items"
python3 $S agent publisher error --error "Studio opened another channel"
python3 $S agent daily-run done --next-run 2026-12-15T02:21   # no offset = IST

# one video: stage idea|scripted|qa_passed|packaged|voiced|rendered|scheduled|live|blocked
python3 $S item S-021 --stage voiced --step thumbnail=done --step animation=doing
python3 $S item S-021 --stage scheduled --video-id dQw4w9WgXcQ
python3 $S item E-004 --stage blocked --blocked-reason "Copyright claim on the sting"

# activity line: info | success | warn | error
python3 $S event warn "Indonesian voice not solved" --agent voice-sound

# whole pipeline (list of items, or {"items": [...]}); replaces the board
python3 $S sync-pipeline pipeline.json

# wrap a long command: reports running, then done or the error and exit code
python3 $S run animator-2d --task "Render S-021" --item S-021 --step render -- \
  npx remotion render src/index.ts Short ../renders/S-021_short_master.mp4
```

Agent ids: `daily-run`, `backup`, `mac-session`, `weekly-review`, `trend-scout`, `story-writer`, `kids-qa-reviewer`, `packager`, `storyboard-artist`, `localizer`, `voice-sound`, `animator-2d`, `animator-3d`, `publisher`, `analyst`. Any other id shows up as an extra card.

Steps: `script qa packaging thumbnail voice animation editing render upload`, states `todo doing done failed skipped`. If an item reports no steps, the bar is filled from its stage.

The reporter never stops the studio: if the dashboard is down or the variables are missing it prints a warning and exits 0 (`--strict` exits 1, for testing).

## Ingest API

`POST /api/ingest`, header `Authorization: Bearer $STUDIO_INGEST_TOKEN`, JSON body with any of:

```json
{
  "agent": { "agentId": "animator-2d", "status": "running", "task": "Render", "itemId": "S-021",
             "step": "render", "progress": 40, "error": null, "nextRunAt": "2026-12-15T02:21:00+05:30", "where": "mac" },
  "items": [ { "itemId": "S-021", "title": "…", "type": "short", "stage": "rendered",
               "slot": "2026-12-22T09:00:00+05:30", "videoId": null, "blockedReason": null,
               "languages": ["en", "hi"], "steps": { "render": "done" }, "held": false } ],
  "replaceItems": false,
  "event": { "level": "info", "message": "…", "agentId": "animator-2d", "itemId": "S-021" }
}
```

Limits: 256 KB per request, 500 items, 400-character messages. Replies: `200 {ok}`, `401` bad token, `422` invalid body (with the reasons), `503` storage not connected.

## Local development

```bash
cd dashboard
npm ci
cp .env.example .env.local   # fill the three secrets; Redis is optional locally
npm run dev                  # http://localhost:3000
```

Without Redis, `next dev` keeps reports in memory (a banner says so). A production build without Redis refuses reports instead of pretending.

## Stack

Next.js 16 (App Router, `proxy.ts` login gate), React 19, Tailwind CSS 4, SWR polling, Upstash Redis, zod validation. Brand colours from `studio/src/lib/palette.ts`; display font Baloo 2 (OFL, `public/fonts`).
