# Hand-off to the Sapnoo Studio project (13 Dec 2026)

The studio was built in a separate chat. Status when it was handed over:

- **Done:** channel, brand, dashboard (with Hold button), house rules and skills, nightly cloud run (02:21 IST) and backup (03:07 IST), Mac mini linked (~/Developer/SapnooStudio, Chrome device in RUNBOOK section 2). 12 videos packaged; calendar full to 4 Jan. First upload target 22 Dec.
- **Unfinished, stopped mid-way (review before use):**
  - `studio/` Remotion project: Sapnoo rig and Sky Train set started; Short and Episode templates not finished; no test render yet.
  - `studio/voice/sapnoo_tts.py`: Kokoro-82M cast for en/hi/es-419/pt-BR being retuned so characters sound distinct. Indonesian voice not solved. Sting music (`studio/voice/make_sting.py`, `studio/public/audio/`) may be incomplete.
- **Open problems:** the 02:21 scheduled run has not started by itself on 12 or 13 Dec (hand-fired runs work); uploading large video files needs the Mac's file picker, since the Chrome extension uploads at most 3.8 MB.
- **Next:** finish rig + voices, render the "Ready, steady, kahani!" sting, first Shorts voiced and rendered for 22 Dec, test the upload path with Dev present.

## Added at hand-off (13 Dec 2026, 14:06 IST)

- **Mac paths:** studio folder `/Users/devpatel/Developer/SapnooStudio` (29 repo files copied, no `.claude/`). Mac Chrome for YouTube: Claude in Chrome device `f1b4c93e-61a1-461b-9f49-7b66028fd9d5`. Blender is installed on the Mac.
- **Voice work in progress:** `studio/voice/sapnoo_tts.py` CAST was being retuned (target ≥2 semitones apart between Taara, Sapnoo and Pip; Pip shift ≤ +7). `studio/voice/cast_check.py` makes test lines and prints median F0 and words per minute. Models: kokoro-onnx v1.0 from the GitHub release, cached in `~/sapnoo-models`.
- **Remotion work in progress:** `studio/src/` (rig, set, scenes, lib); the Short and Episode templates were next; no render yet.
- **Dashboard:** Hold button stores holds in `data/studio/holds/<itemId>` `{held, at, by}`; the `holds` dataset shows them. Growth row for 13 Dec: 0 subscribers, 0 views (YouTube Studio).
- **Upload path:** the Chrome extension uploads at most 3.8 MB. Plan: copy renders to `/Volumes/ssd12/SapnooStudio/renders/`, then pick them in YouTube Studio's macOS file dialog with computer use. The Claude app itself can't be controlled by computer use.
- **Scheduled reminder from the old chat:** "Check Sapnoo nightly run and backup" fires 03:45 IST on 14 Dec into the old chat; it fires the daily run only if nothing ran. Left as is.
- **Was about to do next:** finish the voice cast and the sting music (`studio/voice/make_sting.py`, `studio/public/audio/sting_en.wav`), finish the rig and the Short template, render the 4 s sting test, then send Dev the casting reel and the clip.

- **Studio folder moved (13 Dec 2026, 14:20 IST):** Dev moved the Mac studio folder to `/Volumes/ssd12/SapnooStudio` on the external SSD. The old `~/Developer/SapnooStudio` stays as a copy until the new one is confirmed working.
