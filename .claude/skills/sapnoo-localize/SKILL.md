---
name: sapnoo-localize
description: Adapting a Sapnoo script and audio into each channel language — translation for meaning, native review, voices, mixing and upload as YouTube audio tracks. Use after a script passes QA.
---

# Localize

## Languages and order

Tier 1 (launch): hi, es-419, pt-BR, id · Tier 2: ar (Modern Standard), fr, ja, de · Tier 3: te, ta · Home: gu. Add a tier only when the previous one runs smoothly.

## Steps

1. **Adapt for meaning, not word for word.** Rhymes, songs and jokes are rewritten natively. Names never change: Sapnoo, Taara, Nani, Pip. Keep lines as short as the English so timing still fits.
2. **Native check.** The first 10 items in each new language are checked by a native speaker before voicing; after that, only items QA flags.
3. **Voices.** Each character keeps one fixed voice per language, listed in the channel record. Taara is always a designed voice, never a cloned real child. Engines (free and licensed for commercial use; chosen 12 Dec 2026):
   - **Kokoro-82M** (Apache-2.0): en, hi, es-419, pt-BR, fr, ja. Fast on CPU; the main engine.
   - **Chatterbox Multilingual** (MIT): ar and de, and id through its Malay model, with a native check of every Indonesian dub. Slower on CPU, so Shorts first.
   - **Indic Parler-TTS** (Apache-2.0; needs a free Hugging Face account to unlock): gu, ta, te, when Tier 3 starts.
   - ElevenLabs remains an optional paid upgrade; never required.
4. **Mix** against the same music-and-effects stem as English, at –14 LUFS integrated and –1 dBTP.
5. **Upload** (publisher, on the PC): Studio → Content → video → Languages → add the audio track, title and description, and captions.

## Lip sync

One video carries every audio track, so mouths follow English. The show is staged so this doesn't show: Nani narrates, Sapnoo's trunk covers his mouth, Pip's beak and Taara's simple mouth shapes read in any language. A language that later gets its own channel is re-rendered with its own Rhubarb mouth track.

## Automatic dubbing

Stays off. YouTube's automatic dubs can't be edited and lose our character voices. It may be tested later on three videos for languages outside our list, previewing every dub before it goes live.
