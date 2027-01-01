#!/usr/bin/env python3
"""Check a folder of clips before they enter the daily calendar.

Usage: python3 tools/check_clips.py FOLDER OUT.csv
Flags: wide (not vertical), long (over 3 min, so not a Short), short (under 8 s),
lowres (short side under 720), silent (no audio track), duplicate (same bytes).
"""
import csv, hashlib, json, pathlib, subprocess, sys

def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
        "format=duration:stream=codec_type,width,height:stream_side_data=rotation",
        "-of", "json", str(p)], capture_output=True, text=True)
    if r.returncode:
        return None
    d = json.loads(r.stdout)
    v = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), None)
    if not v:
        return None
    w, h = v["width"], v["height"]
    rot = next((x["rotation"] for x in v.get("side_data_list", []) if "rotation" in x), 0)
    if abs(int(rot)) % 180 == 90:
        w, h = h, w
    audio = any(s.get("codec_type") == "audio" for s in d["streams"])
    return w, h, float(d.get("format", {}).get("duration", 0)), audio

def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()

def main(folder, out):
    seen, rows = {}, []
    for p in sorted(pathlib.Path(folder).rglob("*")):
        if p.suffix.lower() not in {".mp4", ".mov", ".m4v", ".webm"} or p.name.startswith("._"):
            continue
        info, flags = probe(p), []
        if info is None:
            rows.append([str(p), "", "", "", "", "unreadable"]); continue
        w, h, sec, audio = info
        if w >= h: flags.append("wide")
        if sec > 180: flags.append("long")
        if sec < 8: flags.append("short")
        if min(w, h) < 720: flags.append("lowres")
        if not audio: flags.append("silent")
        k = sha(p)
        if k in seen: flags.append("duplicate of " + seen[k])
        seen.setdefault(k, p.name)
        rows.append([str(p), w, h, round(sec, 1), audio, "; ".join(flags) or "ok"])
    with open(out, "w", newline="") as f:
        c = csv.writer(f); c.writerow(["file", "width", "height", "seconds", "audio", "result"]); c.writerows(rows)
    print(f"{len(rows)} clips, {sum(r[5] == 'ok' for r in rows)} ok -> {out}")

if __name__ == "__main__":
    if len(sys.argv) != 3: sys.exit(__doc__)
    main(*sys.argv[1:])
