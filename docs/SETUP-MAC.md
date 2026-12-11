# Setting up Dev's Mac (from 12 Dec 2026)

The cloud studio keeps running whatever computer Dev uses. The Mac is needed for uploads through YouTube Studio, and is useful for fast local renders.

## Must have (about 10 minutes)

1. **Chrome, Sapnoo profile.** In Chrome: profile icon → Add → sign in as sapnoo.studio@gmail.com (Google will ask for the second step on Dev's phone) → turn on sync, which brings the dashboard bookmark.
2. **Claude in Chrome** in that profile (Chrome Web Store), signed in with Dev's Claude account.
3. **Claude desktop app for Mac**, signed in. Open the Sapnoo chat, then + → Add folder → create and choose `~/SapnooStudio`.
4. Tell Claude "Mac ready". Claude checks the link, asks Dev once to pick the Mac's Chrome, and copies the studio files into the folder.

## Studio files

- Easiest: github.com/dev3434patel/sapnoo-studio → Code → Download ZIP → unzip into `~/SapnooStudio`.
- Or in Terminal: `git clone https://github.com/dev3434patel/sapnoo-studio ~/SapnooStudio`.

## Optional, for local rendering and 3D (Homebrew)

```
brew install node ffmpeg git uv
brew install --cask blender
```

Blender: use the 5.2 LTS build to match the studio. Rhubarb Lip Sync: the macOS zip from github.com/DanielSWolf/rhubarb-lip-sync/releases, then allow it in System Settings → Privacy & Security on first run.

## After the Mac works: tidy the office laptop

- Chrome: sign out of the Sapnoo profile, or remove that profile.
- Remove Claude in Chrome from that profile.
- Claude desktop app: remove the connected Videos folder. Everything is safe in GitHub and on the dashboard.
