# Sapnoo voice cast (Kokoro-82M)

Measured by `python3 cast_check.py` on 13 Dec 2026 (48 kHz, median F0 by pYIN, semitones relative to 100 Hz).
Settings for each character live in `CAST` in `sapnoo_tts.py`; rerun the check after any change.

Targets the check enforces:
- Taara, Sapnoo and Pip at least 2 semitones apart in each language (they share scenes).
- Pip's pitch shift at most +7 semitones.
- Nani about 140 words a minute in English (125–155), and 3.0–4.0 syllables a second elsewhere.
- No clipping.

| Lang | Who | Median F0 | Words/min | Syllables/s |
|---|---|---|---|---|
| en | Nani | 181.6 Hz (+10.3 st) | 135 | 2.81 |
| en | Taara | 275.2 Hz (+17.5 st) | 226 | 4.56 |
| en | Sapnoo | 184.7 Hz (+10.6 st) | 160 | 3.49 |
| en | Pip | 331.1 Hz (+20.7 st) | 378 | 7.2 |
| hi | Nani | 166.5 Hz (+8.8 st) | 187 | 3.9 |
| hi | Taara | 264.3 Hz (+16.8 st) | 269 | 5.38 |
| hi | Sapnoo | 203.8 Hz (+12.3 st) | 170 | 3.66 |
| hi | Pip | 320.7 Hz (+20.2 st) | 345 | 5.75 |
| es-419 | Nani | 164.6 Hz (+8.6 st) | 133 | 3.69 |
| es-419 | Taara | 259.7 Hz (+16.5 st) | 150 | 5.01 |
| es-419 | Sapnoo | 203.8 Hz (+12.3 st) | 129 | 4.51 |
| es-419 | Pip | 293.2 Hz (+18.6 st) | 273 | 7.27 |
| pt-BR | Nani | 167.5 Hz (+8.9 st) | 114 | 3.5 |
| pt-BR | Taara | 246.6 Hz (+15.6 st) | 176 | 5.88 |
| pt-BR | Sapnoo | 200.3 Hz (+12.0 st) | 133 | 4.66 |
| pt-BR | Pip | 287.4 Hz (+18.3 st) | 271 | 6.77 |

Notes:
- Nani and Sapnoo sit at about the same pitch in English. They are told apart by timbre (Sapnoo has a higher formant shift and a softer top end), not by pitch.
- Indonesian (id) has no Kokoro voice yet and is not cast.
