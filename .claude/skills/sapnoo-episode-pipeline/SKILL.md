---
name: sapnoo-episode-pipeline
description: How a Sapnoo item goes from idea to master file — script format, storyboard, voice, 2D/3D animation, render specs, captions and file names. Use when writing, voicing, animating or rendering.
---

# Episode pipeline

## Script (→ scripted)

Each script is JSON plus a readable screenplay:

```json
{"itemId": "S-0001", "type": "short | episode | song | compilation", "title": "working title",
 "source": "Panchatantra: The Elephants and the Mice (public domain), retold",
 "lesson": "Nobody is too small to help", "ageBand": "2-7", "durationSec": 50,
 "beats": [{"t": 0, "visual": "Pip lands on Sapnoo's trunk and sneezes", "line": {"who": "Pip", "text": "Achoo-choo!"}, "sfx": "sneeze"}],
 "songLyrics": null}
```

- **Shorts:** 90–120 spoken words, 6–10 beats, an ending that loops into frame 1.
- **Episodes:** 700–1,000 words in three "doors" (setup, problem, turn); Nani narrates about 60% of the lines.
- **Songs:** our own lyrics, two verses and a chorus sung three times, actions kids can copy; or a logged pre-1929 public-domain rhyme.
- Write simple English first; other languages are adapted by `sapnoo-localize`.

## Storyboard

One panel per beat: framing (wide, medium, close), characters and poses, background (a Sky Train carriage or the world behind a door), camera move. Keep Sapnoo's trunk over his mouth when he talks.

## Voice (→ voiced)

Per language, one WAV per line at 48 kHz mono, trimmed, named `<itemId>_<lang>_<beat>_<who>.wav`, made with the engine `sapnoo-localize` names for that language (Kokoro-82M by default). Stems: dialogue, music, effects. Master at –14 LUFS integrated, –1 dBTP true peak. Voice keys live only in environment variables or a local `.env`; never print them. Never voice an item while its notes still flag a problem to fix before voicing.

## Animate

- **2D (default):** Remotion compositions `Short` (1080×1920) and `Episode` (1920×1080) at 30 fps; characters as layered SVG rigs; mouths from Rhubarb shapes A–H and X, per language.
- **3D (specials):** Blender 5.2 LTS through Blender MCP with the blender-* and three-d-* skills; EEVEE with toon shading in the 2D palette.

## Render (→ rendered)

H.264 High, yuv420p, CRF 18, AAC 48 kHz 320 kb/s. Long-form 1920×1080, Shorts 1080×1920 and 60 s or less, both 30 fps. Files: `<itemId>_<format>_master.mp4`, `<itemId>_<lang>_audio.wav` per dub, thumbnails 1280×720 PNG per language.

## Captions

An SRT per language from the final timing: uploaded as captions on long-form, burned in on Shorts.
