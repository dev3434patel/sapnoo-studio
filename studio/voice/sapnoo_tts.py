"""Sapnoo voices: Kokoro-82M (Apache-2.0) through kokoro-onnx, one fixed voice per character per language.

Usage:
  python3 sapnoo_tts.py line --lang en --who Sapnoo --text "Ready, steady, kahani!" --out out.wav
  python3 sapnoo_tts.py batch lines.json      # [{"lang","who","text","out"}, ...]

Each line is written as 48 kHz mono 16-bit WAV, trimmed, peak -3 dBFS, with a .json beside it
holding phoneme timings (seconds) for lip sync when the model provides them.
Models live outside the repo in $SAPNOO_MODELS (default ~/sapnoo-models) and are fetched from the
kokoro-onnx GitHub release on first use. No API keys are involved.

Cast, measured F0 and pace per character and language: CAST.md beside this file.
"""
import json, os, re, subprocess, sys, tempfile, urllib.request
import numpy as np
import soundfile as sf

MODELS = os.environ.get("SAPNOO_MODELS", os.path.expanduser("~/sapnoo-models"))
RELEASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {"kokoro-v1.0.onnx": 325532387, "voices-v1.0.bin": 28214398}

# espeak-ng codes for our Kokoro languages (others use Chatterbox or Indic Parler, see sapnoo-localize).
# es-419 uses espeak's Latin American Spanish (seseo: "cielo" = sjelo, not Castilian θjelo).
KOKORO_LANG = {"en": "en-us", "hi": "hi", "es-419": "es-419", "pt-BR": "pt-br", "fr": "fr-fr", "ja": "ja"}

# One fixed voice per character per language (all Kokoro-82M voicepacks, Apache-2.0; no cloned voices).
#   voices:    Kokoro style blend (weights are normalised). Every blend is at least 60% a voice
#              from the same language family (for es-419/pt-BR Taara, Italian if_sara, the closest
#              Romance voice, carries 60%) so the accent stays native.
#   speed:     speaking rate of the finished line.
#   semitones: pitch shift of the finished line.
#   formant:   optional formant (vocal-tract size) shift in semitones; defaults to `semitones`.
#              Formants move by clean resampling; only the rest of the pitch move (semitones -
#              formant) goes through rubberband with preserved formants. A child voice played by
#              an adult is about +4..5 st of pitch but only +2..3 st of formant, which avoids the
#              chipmunk sound of shifting both together.
#   tone:      optional high-shelf gain in dB at 3 kHz (negative = softer, positive = brighter).
CAST = {
    "en": {
        "Nani":   {"voices": {"af_heart": 0.7, "af_sarah": 0.3},   "speed": 0.70, "semitones": -1.0, "formant": -0.5},
        "Taara":  {"voices": {"af_bella": 0.6, "af_jessica": 0.4}, "speed": 0.98, "semitones": 5.0, "formant": 2.5, "tone": 2.0},
        "Sapnoo": {"voices": {"am_puck": 0.7, "af_nicole": 0.3},   "speed": 0.84, "semitones": 7.0, "formant": 4.5, "tone": -4.0},
        "Pip":    {"voices": {"af_jessica": 1.0},                  "speed": 1.30, "semitones": 7.0, "formant": 5.0, "tone": 2.0},
    },
    "hi": {
        "Nani":   {"voices": {"hf_beta": 1.0},                     "speed": 0.78, "semitones": -1.0, "formant": -0.5},
        "Taara":  {"voices": {"hf_alpha": 1.0},                    "speed": 1.06, "semitones": 4.0, "formant": 2.5, "tone": 3.0},
        "Sapnoo": {"voices": {"hm_psi": 0.7, "af_nicole": 0.3},    "speed": 0.92, "semitones": 6.0, "formant": 4.5, "tone": -4.0},
        "Pip":    {"voices": {"hf_alpha": 0.6, "af_jessica": 0.4}, "speed": 1.30, "semitones": 7.0, "formant": 5.0, "tone": 2.0},
    },
    "es-419": {
        "Nani":   {"voices": {"ef_dora": 1.0},                     "speed": 0.62, "semitones": -1.0, "formant": -0.5},
        "Taara":  {"voices": {"if_sara": 0.6, "ef_dora": 0.4},     "speed": 0.92, "semitones": 4.5, "formant": 2.5, "tone": 2.0},
        "Sapnoo": {"voices": {"em_alex": 0.7, "af_nicole": 0.3},   "speed": 0.95, "semitones": 6.5, "formant": 4.5, "tone": -4.0},
        "Pip":    {"voices": {"ef_dora": 0.6, "af_jessica": 0.4},  "speed": 1.30, "semitones": 7.0, "formant": 5.0, "tone": 2.0},
    },
    "pt-BR": {
        "Nani":   {"voices": {"pf_dora": 1.0},                     "speed": 0.62, "semitones": -1.0, "formant": -0.5},
        "Taara":  {"voices": {"if_sara": 0.6, "pf_dora": 0.4},     "speed": 0.94, "semitones": 3.5, "formant": 2.5, "tone": 2.0},
        "Sapnoo": {"voices": {"pm_alex": 0.7, "af_nicole": 0.3},   "speed": 0.95, "semitones": 6.0, "formant": 4.5, "tone": -4.0},
        "Pip":    {"voices": {"pf_dora": 0.6, "af_jessica": 0.4},  "speed": 1.30, "semitones": 7.0, "formant": 5.0, "tone": 2.0},
    },
}

# Names and words the default phonemizer gets wrong, as IPA. Sapnoo = "SUP-noo", Nani = "NAA-nee".
# The catchphrase "Ready, steady, kahani!" stays as it is in every language.
LEXICON = {
    "en": {"kahani": "kəhˈɑːni", "sapnoo": "sˈʌpnuː", "taara": "tˈɑːɾɑ", "nani": "nˈɑːni"},
    "es-419": {"ready": "ɹˈɛdi", "steady": "stˈɛdi", "teddy": "tˈɛdi", "kahani": "kahˈani",
               "sapnoo": "sˈapnu", "taara": "tˈaɾa"},
    "pt-BR": {"ready": "ɹˈɛdi", "steady": "stˈɛdi", "teddy": "tˈɛdi", "kahani": "kahˈani",
              "sapnoo": "sˈapnu", "taara": "tˈaɾa", "nani": "nˈani"},
}

_kokoro = None


def _ensure_models():
    os.makedirs(MODELS, exist_ok=True)
    for name, size in FILES.items():
        p = os.path.join(MODELS, name)
        if not os.path.exists(p) or os.path.getsize(p) != size:
            print(f"downloading {name} ...", file=sys.stderr)
            urllib.request.urlretrieve(RELEASE + name, p + ".part")
            os.replace(p + ".part", p)


def engine():
    global _kokoro
    if _kokoro is None:
        _ensure_models()
        from kokoro_onnx import Kokoro
        _kokoro = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
    return _kokoro


def style(voices):
    k = engine()
    total = sum(voices.values())
    return sum(k.get_voice_style(v) * (w / total) for v, w in voices.items()).astype(np.float32)


_FLAGS = re.compile(r"\([a-z]{2,3}(?:-[a-z0-9]+)?\)")


def phonemes(text, lang):
    k = engine()
    kl = KOKORO_LANG[lang]
    ph = k.tokenizer.phonemize(text, kl)
    for word, ipa in LEXICON.get(lang, {}).items():
        for variant in {word, word.capitalize()}:
            default = _FLAGS.sub("", k.tokenizer.phonemize(variant, kl)).strip(" .!?,")
            if default and default != ipa:
                ph = ph.replace(default, ipa)
    # espeak's language-switch flags such as "(en)" are not speech; the model would read them out
    ph = _FLAGS.sub("", ph)
    if lang == "hi":
        # espeak writes the Hindi flap (ड़, ढ़) as "r."; the dot would be read as a full stop mid-word
        ph = ph.replace("r.h", "ɽʰ").replace("r.", "ɽ")
    return " ".join(ph.split())


def _trim(y, sr, floor_db=-50.0, pad_s=0.03):
    """Trim leading/trailing silence below floor_db relative to the peak, keeping a short pad."""
    a = np.abs(y)
    peak = float(a.max()) if len(a) else 0.0
    if peak <= 0:
        return y
    w = max(1, int(0.005 * sr))
    env = np.convolve(a, np.ones(w) / w, mode="same")
    idx = np.where(env > peak * 10 ** (floor_db / 20))[0]
    if not len(idx):
        return y
    pad = int(pad_s * sr)
    return y[max(0, idx[0] - pad): min(len(y), idx[-1] + pad)]


def render(text, lang, cast):
    """Synthesise text with one cast entry. Returns (audio float32 at 48 kHz, sr, phonemes, timings)."""
    k = engine()
    ph = phonemes(text, lang)
    semis = float(cast.get("semitones", 0.0))
    form = float(cast.get("formant", semis))
    r_f = 2 ** (form / 12.0)
    # Kokoro speaks at speed/r_f so the resample below (which speeds up by r_f) lands on `speed`
    k_speed = min(2.0, max(0.5, cast["speed"] / r_f))
    audio, sr, timings = k.create_timed(ph, voice=style(cast["voices"]), speed=k_speed,
                                        lang=KOKORO_LANG[lang], is_phonemes=True)
    af = []
    if form:
        af.append(f"asetrate={sr * r_f:.3f}")
    af.append("aresample=48000:resampler=soxr:precision=28")
    rest = semis - form
    if abs(rest) > 1e-6:
        af.append(f"rubberband=pitch={2 ** (rest / 12.0):.6f}:pitchq=quality:formant=preserved:window=standard")
    tone = float(cast.get("tone", 0.0))
    if tone:
        af.append(f"treble=g={tone:.2f}:f=3000:t=s:w=0.7")
    with tempfile.TemporaryDirectory() as td:
        raw = os.path.join(td, "raw.wav")
        sf.write(raw, audio, sr, subtype="FLOAT")
        mid = os.path.join(td, "mid.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", ",".join(af), "-ac", "1",
                        "-c:a", "pcm_f32le", mid], check=True)
        y, sr2 = sf.read(mid, dtype="float32")
    y = _trim(y, sr2)
    return y, sr2, ph, [_timing(t, 1.0 / r_f) for t in (timings or [])]


def synth(text, who, lang, out_wav):
    cast = CAST[lang][who]
    y, sr2, ph, timings = render(text, lang, cast)
    peak = float(np.max(np.abs(y))) or 1.0
    y = y * (10 ** (-3 / 20) / peak)
    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)
    sf.write(out_wav, y, sr2, subtype="PCM_16")
    meta = {"text": text, "who": who, "lang": lang, "phonemes": ph, "durationSec": round(len(y) / sr2, 3),
            "cast": cast, "timings": timings}
    json.dump(meta, open(os.path.splitext(out_wav)[0] + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return meta


def _timing(t, scale=1.0):
    d = {}
    for f in ("phoneme", "phonemes", "text", "start", "end", "start_ts", "end_ts"):
        if hasattr(t, f):
            v = getattr(t, f)
            if isinstance(v, float):
                v = round(v * scale, 3) if f in ("start", "end", "start_ts", "end_ts") else round(v, 3)
            d[f] = v
    return d or str(t)


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("line")
    a.add_argument("--lang", required=True); a.add_argument("--who", required=True)
    a.add_argument("--text", required=True); a.add_argument("--out", required=True)
    b = sub.add_parser("batch")
    b.add_argument("json")
    args = ap.parse_args()
    if args.cmd == "line":
        print(json.dumps(synth(args.text, args.who, args.lang, args.out), ensure_ascii=False)[:400])
    else:
        for row in json.load(open(args.json, encoding="utf-8")):
            m = synth(row["text"], row["who"], row["lang"], row["out"])
            print(row["out"], m["durationSec"])
