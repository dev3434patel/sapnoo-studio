"""Cast check: render each character's test line with the CAST in sapnoo_tts.py and measure it.

Usage:
  python3 cast_check.py                      # every language in CAST
  python3 cast_check.py --lang en hi --out ~/sapnoo-voice/cast

Per line it prints median F0 (Hz and semitones re 100 Hz), spectral centroid, words per minute,
syllables per second, longest internal gap, peak and clipping. Per language it checks the casting
targets and exits 1 if any fail:
  - Taara, Sapnoo and Pip are at least 2 semitones apart in median F0 (they share scenes)
  - Pip's pitch shift is at most +7 semitones (more sounds like a chipmunk)
  - Nani's pace: 125-155 words a minute in English (show bible: about 140); other languages pack
    words differently, so they are held to 3.0-4.0 syllables a second, the same calm pace
  - no clipped samples
Writes <out>/<lang>_<who>.wav, a casting reel <out>/reel_<lang>.wav and <out>/cast_report.json.
"""
import argparse, json, os, re, sys
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sapnoo_tts as tts  # noqa: E402

# One test line per character per language, typical of how each one speaks in a Short.
LINES = {
    "en": {
        "Nani":   "Once upon a time, high above the clouds, a little train went chugging through the sky.",
        "Taara":  "Sapnoo, look! The stars are waving at us. Can we stop and say hello?",
        "Sapnoo": "Ready, steady, kahani! Let's be gentle, and take it slowly, one step at a time.",
        "Pip":    "Hello hello! Choo choo! Pip can do it too, Pip can do it too!",
    },
    "hi": {
        "Nani":   "बहुत समय पहले, बादलों के ऊपर, एक छोटी सी रेलगाड़ी आसमान में चलती थी।",
        "Taara":  "सपनू, देखो! तारे हमें हाथ हिला रहे हैं। क्या हम रुककर नमस्ते कहें?",
        "Sapnoo": "Ready, steady, kahani! चलो धीरे धीरे, प्यार से, एक एक कदम चलते हैं।",
        "Pip":    "नमस्ते नमस्ते! छुक छुक! पिप भी कर सकता है, पिप भी कर सकता है!",
    },
    "es-419": {
        "Nani":   "Había una vez, muy arriba de las nubes, un trencito que viajaba por el cielo.",
        "Taara":  "¡Sapnoo, mira! Las estrellas nos saludan. ¿Podemos parar a decir hola?",
        "Sapnoo": "¡Ready, steady, kahani! Vamos con calma, despacito, paso a paso.",
        "Pip":    "¡Hola hola! ¡Chu chu! ¡Pip también puede, Pip también puede!",
    },
    "pt-BR": {
        "Nani":   "Era uma vez, bem acima das nuvens, um trenzinho que passeava pelo céu.",
        "Taara":  "Sapnoo, olha! As estrelas estão acenando pra gente. Vamos parar e dizer oi?",
        "Sapnoo": "Ready, steady, kahani! Vamos com calma, devagarinho, passo a passo.",
        "Pip":    "Oi oi! Piuí piuí! O Pip também consegue, o Pip também consegue!",
    },
}

TRIO = ("Taara", "Sapnoo", "Pip")
MIN_APART_ST = 2.0
PIP_MAX_SHIFT = 7.0
NANI_WPM = (125, 155)
NANI_SYL = (3.0, 4.0)
VOWELS = re.compile(r"[aeiouyæɑɐɒɔəɛɜɪʊʌøœɨʉɯɤɘɵɞɶ]+[ːˑ]?")


def st(hz):
    return 12 * np.log2(hz / 100.0)


def measure(y, sr, text, ph):
    import librosa
    y = y.astype(np.float32)
    dur = len(y) / sr
    f0, voiced, _ = librosa.pyin(y, fmin=70, fmax=900, sr=sr, frame_length=2048)
    f0 = f0[voiced & ~np.isnan(f0)] if f0 is not None else np.array([])
    med = float(np.median(f0)) if len(f0) else float("nan")
    cent = float(np.median(librosa.feature.spectral_centroid(y=y, sr=sr)))
    # split on whitespace: \w drops Devanagari vowel signs and viramas and would split Hindi words
    words = sum(1 for w in text.split() if any(c.isalnum() for c in w))
    syll = len(VOWELS.findall(ph))
    # longest internal gap: frames 35 dB below peak RMS
    rms = librosa.feature.rms(y=y, frame_length=1024, hop_length=256)[0]
    quiet = rms < rms.max() * 10 ** (-35 / 20)
    gap = run = 0
    for q in quiet[5:-5]:
        run = run + 1 if q else 0
        gap = max(gap, run)
    peak = float(np.max(np.abs(y)))
    return {"durationSec": round(dur, 2), "f0Hz": round(med, 1), "f0St": round(float(st(med)), 2),
            "centroidHz": round(cent), "wpm": round(words / dur * 60), "syllPerSec": round(syll / dur, 2),
            "maxGapSec": round(gap * 256 / sr, 2), "peakDb": round(20 * np.log10(peak or 1e-9), 2),
            "clipped": int(np.sum(np.abs(y) >= 0.999))}


def reel(clips, sr, path):
    gap = np.zeros(int(0.6 * sr), dtype=np.float32)
    parts = []
    for c in clips:
        parts += [c, gap]
    sf.write(path, np.concatenate(parts) if parts else gap, sr, subtype="PCM_16")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", nargs="*", default=list(tts.CAST))
    ap.add_argument("--out", default=os.path.expanduser("~/sapnoo-voice/cast"))
    ap.add_argument("--tag", default="")  # kept for older callers
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    report, failures = {}, []
    for lang in a.lang:
        report[lang] = {}
        clips = []
        for who, text in LINES[lang].items():
            if who not in tts.CAST[lang]:
                continue
            out = os.path.join(a.out, f"{lang}_{who}.wav")
            meta = tts.synth(text, who, lang, out)
            y, sr = sf.read(out, dtype="float32")
            m = measure(y, sr, text, meta["phonemes"])
            report[lang][who] = m
            clips.append(y)
            print(f"{lang:7} {who:7} F0 {m['f0Hz']:6.1f} Hz ({m['f0St']:+6.2f} st)  centroid {m['centroidHz']:5d}  "
                  f"{m['wpm']:3d} wpm  {m['syllPerSec']:4.1f} syl/s  gap {m['maxGapSec']:.2f}s  "
                  f"peak {m['peakDb']:.1f} dB  clip {m['clipped']}")
            if m["clipped"]:
                failures.append(f"{lang} {who}: {m['clipped']} clipped samples")
        reel(clips, 48000, os.path.join(a.out, f"reel_{lang}.wav"))
        trio = [w for w in TRIO if w in report[lang]]
        for i, p in enumerate(trio):
            for q in trio[i + 1:]:
                d = abs(report[lang][p]["f0St"] - report[lang][q]["f0St"])
                if not d >= MIN_APART_ST:
                    failures.append(f"{lang} {p}/{q}: {d:.2f} st apart (need {MIN_APART_ST})")
        if tts.CAST[lang].get("Pip", {}).get("semitones", 0) > PIP_MAX_SHIFT:
            failures.append(f"{lang} Pip: shift above +{PIP_MAX_SHIFT} st")
        nani = report[lang].get("Nani")
        if nani and lang == "en" and not NANI_WPM[0] <= nani["wpm"] <= NANI_WPM[1]:
            failures.append(f"{lang} Nani: {nani['wpm']} wpm (want {NANI_WPM[0]}-{NANI_WPM[1]})")
        if nani and lang != "en" and not NANI_SYL[0] <= nani["syllPerSec"] <= NANI_SYL[1]:
            failures.append(f"{lang} Nani: {nani['syllPerSec']} syl/s (want {NANI_SYL[0]}-{NANI_SYL[1]})")
    json.dump({"report": report, "failures": failures}, open(os.path.join(a.out, "cast_report.json"), "w",
              encoding="utf-8"), ensure_ascii=False, indent=1)
    print("\n" + ("PASS" if not failures else "FAIL\n  " + "\n  ".join(failures)))
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
