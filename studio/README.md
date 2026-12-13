# Studio

The Remotion project for Sapnoo (2D characters as SVG rigs, Shorts 1080x1920 and episodes 1920x1080 at 30 fps) is built here next. See `.claude/skills/sapnoo-episode-pipeline`.

## Voices (`voice/sapnoo_tts.py`)

Kokoro-82M (Apache-2.0) through `kokoro-onnx`: one fixed voice per character per language, 48 kHz mono WAV per line. Needs `pip install kokoro-onnx soundfile` and ffmpeg with rubberband. Models download on first use to `~/sapnoo-models` (not in git).

`python3 voice/sapnoo_tts.py line --lang en --who Sapnoo --text "Ready, steady, kahani!" --out out.wav`
