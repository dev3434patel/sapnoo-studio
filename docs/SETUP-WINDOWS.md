# Setting up this PC (one time)

Only needed for voices, rendering, Blender and uploads; the cloud studio runs without this PC.

1. **Claude desktop app** signed in as Dev, and **Claude in Chrome** in the *Sapnoo* Chrome profile (done).
2. **Node.js 22 LTS** — https://nodejs.org
3. **Git for Windows** — https://git-scm.com
4. **FFmpeg** — `winget install Gyan.FFmpeg`
5. **Blender 5.2 LTS** — https://www.blender.org/download/lts/
6. **uv** (runs Blender MCP) — `winget install astral-sh.uv`. In Blender, install the Blender MCP add-on (`addon.py` from ahujasid/blender-mcp) and press *Connect*. Telemetry is switched off in `.mcp.json`.
7. **Rhubarb Lip Sync** — the Windows zip from github.com/DanielSWolf/rhubarb-lip-sync/releases, added to PATH.
8. **Voice key** (if Dev picks a paid voice service): put it in a `.env` file in this folder, e.g. `ELEVENLABS_API_KEY=...`. `.env` is ignored by git; never paste keys into chat.
9. Open this folder in Claude Code; the skills in `.claude/skills` and roles in `.claude/agents` load automatically.
