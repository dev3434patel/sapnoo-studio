"""Build a Short from an episode-pipeline script: voices, music bed, Remotion props, render, master.

Usage:
  python3 build_short.py script.json --lang en [--render] [--out ../../renders]

script.json follows sapnoo-episode-pipeline §Script: {"itemId", "type": "short", "beats": [{"t",
"visual", "line": {"who", "text"}, "sfx", "action"?}]}. Optional per beat: "action", one of
hop, wave, flap, trumpet, surprise, nod, sparkle (Short.tsx acts it out at the line's start).

Writes into studio/public/shorts/<itemId>/<lang>/: one WAV per line (<itemId>_<lang>_<beat>_<who>.wav,
48 kHz mono), bed.wav (original music made in code) and props.json. With --render it renders the
Short composition and masters the audio to -14 LUFS / -1 dBTP:
  <out>/<itemId>_short_<lang>_master.mp4 (H.264 High, yuv420p, CRF 18, AAC 48 kHz 320 kb/s).
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import sapnoo_tts as tts  # noqa: E402
import make_sting as ms  # noqa: E402

SR = 48000
GAP = 0.35  # silence between lines
LEAD = 0.25  # first line starts here (the hook is the first second)
TAIL = 1.0  # after the last line, before the loop point
ACTIONS = {"hop", "wave", "flap", "trumpet", "surprise", "nod", "sparkle"}


def shot_of(visual):
    v = (visual or "").lower()
    if v.startswith("close") or "close-up" in v[:20]:
        return "close"
    if v.startswith("wide") or "wide shot" in v:
        return "wide"
    return "medium"


def envelope(y, sr, fps=30):
    hop = sr // fps
    e = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y), hop)])
    e = e / (e.max() or 1)
    e = np.clip((e - 0.06) / 0.6, 0, 1)
    return [round(float(v), 3) for v in e]


def music_bed(dur, seed=1):
    """A gentle original bed: soft pad on I-vi-IV-V in C, a quiet marimba pulse at 96 bpm."""
    n = int(dur * SR)
    out = np.zeros(n)
    chords = [[48, 55, 64, 67], [45, 52, 60, 64], [41, 53, 60, 65], [43, 55, 59, 62]]
    bar = 60 / 96 * 4
    t, k = 0.0, 0
    while t < dur:
        L = min(bar + 0.6, dur - t)
        if L > 0.3:
            ms.place(out, ms.pad([ms.hz(m) for m in chords[k % 4]], L), t, 0.35)
        for b in range(4):
            tb = t + b * bar / 4
            if tb < dur - 0.3:
                ms.place(out, ms.marimba(ms.hz(chords[k % 4][2] + 12 * (b % 2))), tb, 0.08)
        t += bar
        k += 1
    # fade out over the last second into the loop point, fade in over 0.3 s
    f = int(SR)
    out[-f:] *= np.linspace(1, 0, f)
    out[: int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))
    return (out / (np.abs(out).max() or 1) * 0.5).astype(np.float32)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--lang", default="en")
    ap.add_argument("--sky", default="day")
    ap.add_argument("--render", action="store_true")
    ap.add_argument("--out", default=os.path.join(STUDIO, "..", "renders"))
    ap.add_argument("--no-captions", action="store_true")
    a = ap.parse_args()
    sc = json.load(open(a.script, encoding="utf-8"))
    item, lang = sc["itemId"], a.lang
    rel = f"shorts/{item}/{lang}"
    pub = os.path.join(STUDIO, "public", rel)
    os.makedirs(pub, exist_ok=True)

    lines, cast, t = [], [], LEAD
    for i, beat in enumerate(sc["beats"]):
        ln = beat.get("line")
        if not ln or not ln.get("text"):
            continue
        who = ln["who"]
        name = f"{item}_{lang}_{i + 1:02d}_{who}.wav"
        tts.synth(ln["text"], who, lang, os.path.join(pub, name))
        y, sr = sf.read(os.path.join(pub, name), dtype="float32")
        dur = len(y) / sr
        action = beat.get("action") if beat.get("action") in ACTIONS else ("flap" if who == "Pip" else "none")
        # keep the writer's pacing: a line starts at its beat time, or after the previous line
        t = max(t, LEAD + float(beat.get("t", 0)))
        lines.append({"who": who, "text": ln["text"], "startSec": round(t, 3), "durSec": round(dur, 3),
                      "audio": f"{rel}/{name}", "env": envelope(y, sr), "action": action,
                      "shot": shot_of(beat.get("visual", ""))})
        if who not in cast:
            cast.append(who)
        t += dur + GAP
    total = round(max(t - GAP + TAIL, float(sc.get("durationSec", 0))), 2)
    if total > 60:
        sys.exit(f"{item}: {total}s is over the 60 s Shorts limit; trim the script")
    sf.write(os.path.join(pub, "bed.wav"), music_bed(total), SR, subtype="PCM_16")
    props = {"sky": a.sky, "durationInSeconds": total, "cast": cast, "lines": lines,
             "captions": not a.no_captions, "bed": f"{rel}/bed.wav", "bedVolume": 0.22}
    pp = os.path.join(pub, "props.json")
    json.dump(props, open(pp, "w", encoding="utf-8"), ensure_ascii=False)
    print(json.dumps({"item": item, "lang": lang, "durationSec": total, "lines": len(lines), "props": pp}))
    if total < 35:
        print(f"note: {total}s is under the show bible's 35 s minimum for Shorts", file=sys.stderr)

    if not a.render:
        return
    os.makedirs(a.out, exist_ok=True)
    final = os.path.abspath(os.path.join(a.out, f"{item}_short_{lang}_master.mp4"))
    with tempfile.TemporaryDirectory() as td:
        raw = os.path.join(td, "raw.mp4")
        cmd = ["npx", "remotion", "render", "src/index.ts", "Short", raw, f"--props={pp}", "--crf=18",
               "--pixel-format=yuv420p", "--audio-bitrate=320k"]
        if os.path.exists("/opt/pw-browsers/chromium"):
            cmd.append("--browser-executable=/opt/pw-browsers/chromium")
        subprocess.run(cmd, cwd=STUDIO, check=True)
        p = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                            "-f", "null", "-"], capture_output=True, text=True)
        m = json.loads(p.stderr[p.stderr.rindex("{"):])
        af = ("loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:"
              f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
              f"measured_thresh={m['input_thresh']}:offset={m['target_offset']},aresample=48000")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-c:v", "libx264", "-profile:v", "high", "-crf", "18", "-pix_fmt", "yuv420p",
                        "-color_range", "tv", "-af", af, "-c:a", "aac",
                        "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", final], check=True)
    print(json.dumps({"master": final}))


if __name__ == "__main__":
    main()
