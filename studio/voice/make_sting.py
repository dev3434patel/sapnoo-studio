"""Build the "Ready, steady, kahani!" sting audio: Sapnoo's line plus an original music bed and effects.

Usage:
  python3 make_sting.py [--lang en] [--out ../public/audio/sting_en.wav]

Everything here is generated from code (no samples, no third-party music), so it is ours to use
on a monetised channel. The output is 4.0 s, 48 kHz stereo 16-bit, mastered to -14 LUFS integrated
and -1 dBTP true peak, and lines up with the Sting composition (studio/src/scenes/Sting.tsx):

  0.00-1.20  train glides in: soft two-note whistle, rail clicks that slow to a stop
  1.00-2.80  Sapnoo: "Ready, steady, kahani!"; marimba pickup under "Ready, steady"
  2.07       "kahani!": a gentle trunk toot, a bright music-box arpeggio and a chime shimmer
  2.80-4.00  calm settle: warm pad chord that fades out

It also prints the word onsets it measured in the voice line, for the Sting's TitleLine words.
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sapnoo_tts as tts  # noqa: E402

SR = 48000
DUR = 4.0
VOICE_AT = 1.0
LINE = "Ready, steady, kahani!"
HERE = os.path.dirname(os.path.abspath(__file__))


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def env(n, a, d, sustain=0.0, r=None):
    """Attack (s), exponential decay time constant (s); optional linear release at the end."""
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-4)) * (sustain + (1 - sustain) * np.exp(-np.maximum(0, t - a) / d))
    if r:
        k = int(r * SR)
        e[-k:] *= np.linspace(1, 0, k)
    return e


def marimba(f, length=0.9):
    n = int(length * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * env(n, 0.003, 0.28)
    y += 0.35 * np.sin(2 * np.pi * f * 4 * t) * env(n, 0.002, 0.05)  # wooden "tok"
    y += 0.15 * np.sin(2 * np.pi * f * 10 * t) * env(n, 0.001, 0.015)
    return y


def musicbox(f, length=1.4):
    n = int(length * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * env(n, 0.002, 0.55)
    y += 0.3 * np.sin(2 * np.pi * f * 2.0 * t) * env(n, 0.002, 0.25)
    y += 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * env(n, 0.001, 0.08)  # tine
    return y


def pad(freqs, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for i, f in enumerate(freqs):
        for det in (-0.12, 0.12):  # gentle chorus
            ff = f * 2 ** (det / 12)
            y += np.sin(2 * np.pi * ff * t + i) + 0.25 * np.sin(2 * np.pi * 2 * ff * t)
    a = np.minimum(1, t / 0.35)
    r = np.clip((length - t) / 0.9, 0, 1)
    return y / (2 * len(freqs)) * a * r


def whistle(f1, f2, length=0.55):
    """Soft train whistle: two breathy flute-like tones a fourth apart, with a little pitch scoop."""
    n = int(length * SR)
    t = np.arange(n) / SR
    scoop = 1 - 0.03 * np.exp(-t / 0.05)
    noise = np.random.default_rng(7).standard_normal(n) * 0.05
    y = sum(np.sin(2 * np.pi * np.cumsum(np.full(n, f) * scoop) / SR) for f in (f1, f2)) / 2
    return (y + noise * y) * env(n, 0.04, 10, 1.0, r=0.18)


def rail_clicks(start, end, n0=6):
    """Clickety-clack that spaces out as the train slows, as soft filtered ticks."""
    out = np.zeros(int(DUR * SR))
    rng = np.random.default_rng(3)
    t, gap = start, 0.12
    while t < end:
        k = int(0.03 * SR)
        tick = rng.standard_normal(k) * env(k, 0.0005, 0.006)
        tick = np.convolve(tick, np.ones(6) / 6, mode="same")
        i = int(t * SR)
        out[i:i + k] += tick[: len(out) - i]
        t += gap
        gap *= 1.18
    return out


def toot(length=0.5):
    """Sapnoo's gentle trunk toot: a soft rounded brass-like tone with a small upward bend."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f = hz(67) * (1 + 0.04 * (1 - np.exp(-t / 0.08)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph) + 0.08 * np.sin(4 * ph)
    vib = 1 + 0.06 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.2)
    return y * vib * env(n, 0.03, 10, 1.0, r=0.2) / 1.7


def place(bus, clip, at, gain=1.0):
    i = int(at * SR)
    j = min(len(bus), i + len(clip))
    bus[i:j] += gain * clip[: j - i]


def onsets(y, sr, k=3):
    """Word onsets: the line's start plus the ends of its k-1 longest internal pauses."""
    hop = int(0.01 * sr)
    rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y) - hop, hop)])
    on = rms > rms.max() * 0.03
    first = int(np.argmax(on))
    gaps, run = [], 0
    for i in range(first, len(on)):
        if not on[i]:
            run += 1
        elif run:
            gaps.append((run, i))
            run = 0
    ends = sorted(i for _, i in sorted(gaps, reverse=True)[: k - 1])
    return [round(i * hop / sr, 2) for i in [first] + ends]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", default="en")
    ap.add_argument("--out", default=os.path.join(HERE, "..", "public", "audio", "sting_en.wav"))
    a = ap.parse_args()
    n = int(DUR * SR)

    with tempfile.TemporaryDirectory() as td:
        vpath = os.path.join(td, "voice.wav")
        tts.synth(LINE, "Sapnoo", a.lang, vpath)
        v, vsr = sf.read(vpath, dtype="float32")
    assert vsr == SR
    words = [round(VOICE_AT + s, 2) for s in onsets(v, SR)]

    voice = np.zeros(n)
    place(voice, v, VOICE_AT)

    music = np.zeros(n)
    # arrival: whistle and slowing rail clicks
    place(music, whistle(hz(76), hz(81)), 0.12, 0.22)
    music += 0.10 * rail_clicks(0.0, 1.25)
    # marimba pickup under "Ready, steady" (C major: G4 C5 E5 / G4 C5 E5), soft under the voice
    for t0, m in zip([words[0], words[0] + 0.25, words[1], words[1] + 0.25], [67, 72, 69, 74]):
        place(music, marimba(hz(m)), t0, 0.16)
    # "kahani!": music-box arpeggio C5 E5 G5 C6, trunk toot, chime shimmer
    k = words[2]
    for i, m in enumerate([72, 76, 79, 84]):
        place(music, musicbox(hz(m)), k + 0.05 + i * 0.09, 0.22)
    place(music, toot(), k + 0.12, 0.18)
    for i, m in enumerate([96, 100, 103, 108, 103]):
        place(music, musicbox(hz(m), 0.8), k + 0.35 + i * 0.06, 0.06)
    # calm settle: warm C major pad
    place(music, pad([hz(48), hz(55), hz(64), hz(67)], DUR - (k + 0.2)), k + 0.2, 0.22)

    # stereo: voice centred, music slightly wide (a short Haas offset on the right channel)
    d = int(0.006 * SR)
    left = voice + music
    right = voice + np.concatenate([np.zeros(d), music[:-d]])
    mix = np.stack([left, right], axis=1).astype(np.float32)
    mix /= max(1e-9, np.abs(mix).max()) / 0.5

    out = os.path.abspath(a.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        raw = os.path.join(td, "mix.wav")
        sf.write(raw, mix, SR, subtype="FLOAT")
        # two-pass loudnorm to -14 LUFS / -1 dBTP
        p = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af",
                            "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True)
        m = json.loads(p.stderr[p.stderr.rindex("{"):])
        af = ("loudnorm=I=-14:TP=-1:LRA=11:linear=true:"
              f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
              f"measured_thresh={m['input_thresh']}:offset={m['target_offset']},aresample=48000")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", af, "-t", str(DUR),
                        "-c:a", "pcm_s16le", out], check=True)
    print(json.dumps({"out": out, "wordOnsetsSec": dict(zip(["Ready,", "steady,", "kahani!"], words))}))


if __name__ == "__main__":
    main()
