# Vetting record

Every third-party repo was cloned at a fixed commit and scanned for: piped installers (curl|sh, iex), base64 payloads, credential-path reads, prompt-injection phrases, destructive commands, shell=True and eval. Installed skills are copied at exactly these commits; licences are in `docs/third-party-licenses` and each skill's `THIRD_PARTY_LICENSE.txt`.

| Repo | Commit | Licence | Decision |
|---|---|---|---|
| anthropics/skills | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 | Installed: skill-creator |
| remotion-dev/skills | `95b307d6c8b2de01548b5c8f8a1e396c18c83bbd` | none at root (official Remotion) | Installed: 12 skills (skipped remotion-maps, remotion-saas) |
| Jakeschincariol/youtube-agent-skill | `a2feb2104981a375ffd4f87ee04f4f5344ac43c6` | MIT | Installed: all 11 yt-* skills; local Python tools use only the standard library |
| AgriciDaniel/claude-youtube | `84c3fa6805200632fadb4fe2795ef265511271c7` | MIT | Installed: claude-youtube (its install.sh pipes curl to sh; never run it) |
| fahniazz/claude-shorts-skills | `a40095fcc78212956e11fb8a742fe028e1f6f7ac` | MIT | Installed: cartoon-3d-short, captions |
| EL4CTEO/blender-skills | `6a3a46fe136f07a00f27ac961d6cb3762057e7a0` | MIT | Installed: 22 skills (skipped addon-development, export-pipelines, game-optimization, hardsurface-modeling, retopology-uv, texture-baking) |
| LottieFiles/motion-design-skill | `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb` | MIT | Installed: motion-design |
| remi-kailli/blender-procedural-animation-skill | `0b13fe9cdc30b79fc08aee9e1c29b2e395c67ede` | MIT | Installed: all 10 |
| ahujasid/blender-mcp | `—` | GPL-3.0 | Used as a tool via .mcp.json (uvx blender-mcp) with DISABLE_TELEMETRY; install.ps1 uses iex, never run it. Its asset integrations call outside services; leave them off |
| mvanhorn/last30days-skill | `—` | MIT | Rejected: its code keeps secret-shaped environment reads away from install-time scanners; ~700 files with many network calls. Replaced by sapnoo-trend-scout |
| nateherkai/herk-edit-kit | `—` | MIT | Rejected: talking-head / HyperFrames editing, 406 MB |
| artemnovitckii/claude-animation-skills | `—` | MIT | Rejected: styles imitate real creators and studios |
| haidrrrry/claude-remotion-skill | `—` | MIT | Rejected: duplicates the official Remotion skills |
| samuelgursky/davinci-resolve-mcp | `—` | MIT | Optional later (14 skills); may need DaVinci Resolve Studio |
| eat-pray-ai/yutu | `—` | Apache-2.0 | Deferred: needs a Go binary and OAuth; YouTube API uploads from unaudited projects are locked private |
| squall01337/mixamo-llm-mocap | `—` | MIT | Optional reference; GPU ML, no SKILL.md |
| awesomeguy2323/keep-warm | `—` | none | Reference only: 20 s Claude-written Blender 5.1 short; no licence, macOS Apple Silicon only, ~500 MB downloads |
| JLFN/blender-mcp-rs | `—` | MIT | Fallback only: Rust port of Blender MCP with telemetry removed; 1 star, Windows not documented |

Re-vet before updating any of these to a newer commit.
