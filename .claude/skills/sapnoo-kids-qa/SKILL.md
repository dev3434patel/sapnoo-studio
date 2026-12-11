---
name: sapnoo-kids-qa
description: Pass/fail quality and safety gate for every Sapnoo script, storyboard, render and package before upload. Use on every item; any fail blocks it.
---

# Kids QA gate

Run every check. Any **fail** blocks the item: record the reason on its pipeline row, then fix it or drop it.

## A. YouTube's signals of quality for kids — hit at least two

- Looking after yourself and others (kindness, sharing, honesty, feelings)
- Learning and curiosity
- Creativity, play and imagination
- A complete story with a clear lesson
- Shows kids the world

## B. Fail on any of YouTube's low-quality signals

- Heavily promotional or commercial; pushes products, toys, apps or purchases.
- Encourages negative behaviour: meanness, rewarded lying, disrespect, dangerous acts kids could copy.
- Deceptively educational: claims to teach but doesn't, or teaches wrong facts.
- Hard to follow: no story, random scenes, too fast, too much on screen.
- Sensational or misleading: clickbait title or thumbnail, fake urgency, shock.
- Strange use of children's characters, ours or anyone's; gross-out body humour; fear.

## C. Safety

- No violence or death on screen. Soften fables: the lion runs off instead of drowning; the crocodile learns a lesson instead of losing.
- No dangerous imitation: train doors and tracks, heights, fire, water without an adult, small objects in mouths.
- No flashing faster than 3 flashes a second; no large saturated red flashes.
- No real people, brands, religion, politics or news.
- Respectful, inclusive portrayal of every culture; no stereotyped accents or looks.

## D. Policy

- Original work, or a logged public-domain source; music licence logged.
- Not repetitive or mass-produced: each video has a distinct story, scene or song. No near-duplicate uploads.
- Made for kids is set; no comments, end screens or cards are planned.
- AI disclosure isn't needed for animation; flag only if something looks like real footage of real people or places.

## E. Craft

- Fits ages 2–7: sentences of 12 words or fewer, one idea at a time.
- Pace: a new visual idea every 3–6 s in Shorts; calmer in bedtime content.
- Hook in the first second (Shorts) or first 5 s (long-form).
- The lesson is said once, simply, by a character. Never preachy.
- Loudness –14 LUFS ±1; dialogue clearly above the music.

## Output on the item

`qa: {result: "pass" | "fail", fails: [reasons], hits: [A-signals], checkedAt, by}`
