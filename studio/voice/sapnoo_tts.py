"""Sapnoo voices: Kokoro-82M (Apache-2.0) through kokoro-onnx, one fixed voice per character per language.

Usage:
  python3 sapnoo_tts.py line --lang en --who Sapnoo --text "Ready, steady, kahani!" --out out.wav
  python3 sapnoo_tts.py batch lines.json      # [{"lang","who","text","out"}, ...]

Each line is written as 48 kHz mono 16-bit WAV, trimmed, peak -3 dBFS, with a .json beside it
holding phoneme timings (seconds) for lip sync when the model provides them.
Models live outside the repo in $SAPNOO_MODELS (default ~/sapnoo-models) and are fetched from the
kokoro-onnx GitHub release on first use. No API keys are involved.
"""
import json, os, subprocess, sys, tempfile, urllib.request
import numpy as np
import soundfile as sf

MODELS = os.environ.get("SAPNOO_MODELS", os.path.expanduser("~/sapnoo-models"))
RELEASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {"kokoro-v1.0.onnx": 325532387, "voices-v1.0.bin": 28214398}

# Kokoro language codes for our channel languages (others use Chatterbox or Indic Parler, see sapnoo-localize)
KOKORO_LANG = {"en": "en-us", "hi": "hi", "es-419": "es", "pt-BR": "pt-br", "fr": "fr-fr", "ja": "ja"}

# One voice per character per language. voices: Kokoro style blend; semitones: pitch shift with
# shifted formants (younger, smaller characters sound higher and brighter); speed: speaking rate.
CAST = {
    "en": {
        "Nani":   {"voices": {"af_heart": 1.0},                   "speed": 0.78, "semitones": 0.0},
        "Taara":  {"voices": {"af_bella": 1.0},                   "speed": 1.00, "semitones": 5.0},
        "Sapnoo": {"voices": {"af_nicole": 0.5, "af_heart": 0.5}, "speed": 0.90, "semitones": 6.0},
        "Pip":    {"voices": {"af_sky": 1.0},                     "speed": 1.15, "semitones": 8.0},
    },
    "hi": {
        "Nani":   {"voices": {"hf_alpha": 1.0},                   "speed": 0.90, "semitones": 0.0},
        "Taara":  {"voices": {"hf_beta": 1.0},                    "speed": 1.00, "semitones": 6.0},
        "Sapnoo": {"voices": {"hf_alpha": 0.5, "hf_beta": 0.5},    "speed": 0.90, "semitones": 3.5},
        "Pip":    {"voices": {"hf_beta": 1.0},                    "speed": 1.15, "semitones": 9.0},
    },
    "es-419": {
        "Nani":   {"voices": {"ef_dora": 1.0},                    "speed": 0.80, "semitones": 0.0},
        "Taara":  {"voices": {"ef_dora": 1.0},                    "speed": 1.05, "semitones": 6.0},
        "Sapnoo": {"voices": {"ef_dora": 1.0},                    "speed": 0.90, "semitones": 3.5},
        "Pip":    {"voices": {"ef_dora": 1.0},                    "speed": 1.15, "semitones": 9.0},
    },
    "pt-BR": {
        "Nani":   {"voices": {"pf_dora": 1.0},                    "speed": 0.80, "semitones": 0.0},
        "Taara":  {"voices": {"pf_dora": 1.0},                    "speed": 1.05, "semitones": 6.0},
        "Sapnoo": {"voices": {"pf_dora": 1.0},                    "speed": 0.90, "semitones": 3.5},
        "Pip":    {"voices": {"pf_dora": 1.0},                    "speed": 1.15, "semitones": 9.0},
    },
}

# Names and words the default phonemizer gets wrong, as IPA. Sapnoo = "SUP-noo", Nani = "NAA-nee".
LEXICON = {
    "en": {"kahani": "kəhˈɑːni", "sapnoo": "sˈʌpnuː", "taara": "tˈɑːɾɑ", "nani": "nˈɑːni"},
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


def phonemes(text, lang):
    k = engine()
    kl = KOKORO_LANG[lang]
    ph = k.tokenizer.phonemize(text, kl)
    for word, ipa in LEXICON.get(lang, {}).items():
        for variant in {word, word.capitalize()}:
            default = k.tokenizer.phonemize(variant, kl).strip(" .!?,")
            if default and default != ipa:
                ph = ph.replace(default, ipa)
    return ph


def synth(text, who, lang, out_wav):
    cast = CAST[lang][who]
    k = engine()
    ph = phonemes(text, lang)
    audio, sr, timings = k.create_timed(ph, voice=style(cast["voices"]), speed=cast["speed"],
                                        lang=KOKORO_LANG[lang], is_phonemes=True)
    with tempfile.TemporaryDirectory() as td:
        raw = os.path.join(td, "raw.wav")
        sf.write(raw, audio, sr)
        ratio = 2 ** (cast["semitones"] / 12.0)
        af = [f"rubberband=pitch={ratio:.5f}:pitchq=quality:formant=shifted"] if cast["semitones"] else []
        af += ["aresample=48000:resampler=soxr"]
        mid = os.path.join(td, "mid.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", ",".join(af), "-ac", "1", mid], check=True)
        y, sr2 = sf.read(mid, dtype="float32")
    peak = float(np.max(np.abs(y))) or 1.0
    y = y * (10 ** (-3 / 20) / peak)
    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)
    sf.write(out_wav, y, sr2, subtype="PCM_16")
    meta = {"text": text, "who": who, "lang": lang, "phonemes": ph, "durationSec": round(len(y) / sr2, 3),
            "cast": cast, "timings": [_timing(t) for t in (timings or [])]}
    json.dump(meta, open(os.path.splitext(out_wav)[0] + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return meta


def _timing(t):
    d = {}
    for f in ("phoneme", "phonemes", "text", "start", "end", "start_ts", "end_ts"):
        if hasattr(t, f):
            v = getattr(t, f)
            d[f] = round(v, 3) if isinstance(v, float) else v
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
