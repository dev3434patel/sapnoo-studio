# Sapnoo Studio: set up a new Claude project

Everything a new Claude project needs to run the Sapnoo studio. Do the steps in order; about 10 minutes.

## 1. Create the project
1. Claude → **Code** → **Projects** → **New project**.
2. **Name:** `Sapnoo Studio`
3. **What do you want to work on?** `Grow Sapnoo, a made-for-kids YouTube channel, to 100,000 subscribers by 28 Feb 2027 inside YouTube's rules.`
4. **Context → +:** add the GitHub repository `dev3434patel/sapnoo-studio`.
   - The Claude GitHub App must be installed on that repo (github.com/settings/installations → Claude → Repository access).

## 2. Project instructions
Project settings (gear) → **General → Project instructions** → paste the whole of `docs/PROJECT-INSTRUCTIONS.md` from the repo.

## 3. Skills and agents: nothing to install
They live in the repo and every thread gets them from its clone:
- **House skills (8):** `.claude/skills/sapnoo-*`: show-bible, kids-qa, trend-scout, packaging, localize, episode-pipeline, publisher, growth.
- **Vetted craft skills (60):** Remotion, Blender 5.x, three-d-*, yt-*, captions, motion-design, skill-creator. Sources and licences are in `docs/VETTING.md`.
- **Studio agents (11):** `.claude/agents`: trend-scout, story-writer, storyboard-artist, voice-sound, animator-2d, animator-3d, kids-qa-reviewer, localizer, packager, publisher, analyst.
- **Rules:** `CLAUDE.md` and `RUNBOOK.md`. The dashboard handbook is rebuilt from them with `tools/gen_handbook.py`.

## 4. Access to switch on
| Where | Setting | Why |
|---|---|---|
| claude.ai → Settings → Capabilities → Allowed domains | `suggestqueries.google.com`, `huggingface.co`, `api.elevenlabs.io` (already on); add `cas-server.xethub.hf.co` | Live YouTube search trends; voice models (the last one unblocks the Chatterbox voices for id, ar and de) |
| claude.ai → Settings → Capabilities | Memory on | The project keeps its own memory |
| Mac: Claude desktop app → Settings → Code → **Let your phone and claude.ai start sessions here** | Turn on, add folder `/Volumes/ssd12/SapnooStudio`, and turn on **Keep this computer awake for Remote Control** | Threads that render, voice or upload on the Mac |
| Mac: Claude desktop app → Settings → Computer use | On | Picking large video files in the macOS file dialog when uploading |
| Mac: Chrome signed in to the Sapnoo channel | Claude in Chrome installed (device `f1b4c93e-61a1-461b-9f49-7b66028fd9d5`) | All YouTube Studio work |
| GitHub | Claude GitHub App on `dev3434patel/sapnoo-studio` | Threads clone and push |

## 5. Already running; don't recreate
- Scheduled task **Sapnoo daily studio run** at 02:21 IST: trends, calendar, scripts, kids QA, packaging → dashboard.
- Scheduled task **Sapnoo nightly run backup** at 03:07 IST: starts the run if 02:21 wrote nothing.
- Dashboard: https://claude.ai/artifact/TXcycbztZQ8nspqRQ3LSmW (Hold button, pipeline, trends, growth, setup, run log).
- Brand kit: https://claude.ai/artifact/4VcbRQuLTCfrREu2bi8LcK · Blueprint: https://claude.ai/artifact/DiuV8ivskNtY7f2XEDPN4j

## 6. First message in the project
```
Take over the Sapnoo studio. Read CLAUDE.md, RUNBOOK.md and docs/HANDOFF.md in the repo, check the dashboard and both scheduled tasks, then tell me in a few lines what's done, what's unfinished, and your plan for the first upload on 22 Dec. Skip vidIQ and Windsor.ai.
```
