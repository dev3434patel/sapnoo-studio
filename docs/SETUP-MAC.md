# Dev's Mac (set up 13 Dec 2026)

The cloud studio keeps running whatever computer Dev uses. The Mac mini is needed for uploads through YouTube Studio, and is useful for fast local renders.

## What is set up

| | |
|---|---|
| Computer | Dev's Mac mini (Apple silicon), linked through the Claude desktop app |
| Studio folder | `~/Developer/SapnooStudio`: this repo's working files, plus `renders/`, `audio/`, `thumbnails/` |
| Chrome for YouTube | The Chrome Dev chose on 13 Dec 2026, signed in to the Sapnoo channel. Its Claude in Chrome device id is in RUNBOOK section 2 |

## If it ever has to be redone

1. **Chrome, Sapnoo profile.** In Chrome: profile icon → Add → sign in as sapnoo.studio@gmail.com (Google asks for the second step on Dev's phone) → turn on sync, which brings the dashboard bookmark.
2. **Claude in Chrome** in that profile (Chrome Web Store), signed in with Dev's Claude account.
3. **Claude desktop app for Mac**, signed in. Open the Sapnoo chat and say "Mac ready". Claude asks for access to the folder and asks which Chrome to use.

The house skills and agents (`.claude/`) are not copied to the Mac folder: sessions read them from this repo. To work in the folder with Claude Code on the Mac itself, clone the repo instead: `git clone https://github.com/dev3434patel/sapnoo-studio`.

## Optional, for local rendering and 3D (Homebrew)

```
brew install node ffmpeg git uv
brew install --cask blender
```

Blender: use the 5.2 LTS build to match the studio. Rhubarb Lip Sync: the macOS zip from github.com/DanielSWolf/rhubarb-lip-sync/releases, then allow it in System Settings → Privacy & Security on first run.

## Tidy the office laptop

- Chrome: sign out of the Sapnoo profile, or remove that profile.
- Remove Claude in Chrome from that profile.
- Claude desktop app: remove the connected Videos folder. Everything is safe in GitHub and on the dashboard.
