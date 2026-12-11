---
name: sapnoo-trend-scout
description: Daily research of what kids and parents type and get suggested on YouTube in every channel language, turned into scored topic ideas. Use for the daily run and calendar planning.
---

# Trend Scout

YouTube's autocomplete shows what people are typing right now. Read it daily per language and turn it into topics.

## How to fetch

Dev allowed suggestqueries.google.com for Claude on 12 Dec 2026, so fetch from the shell for live answers:

`curl -s "https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=<hl>&gl=<gl>&q=<url-encoded seed>"`

It returns JSON: `[seed, [suggestion, ...]]`. Budget: 60 requests a run at most, one at a time with a 1-second pause. Rotate seeds so each one is read at least every 3 days; English and Tier 1 every day.

If the shell is refused, fall back to the **WebFetch tool** with the same URL and the prompt "List every suggestion string returned, exactly as written, in order." WebFetch can answer from a stored copy and says so with a `retrieved_at` date: record that date as the row's `date`, never today's, and treat copies older than 3 days as stale.

| Lang | hl | gl | Seeds |
|---|---|---|---|
| en | en | US | kids stories · moral stories for kids · bedtime stories for kids · short stories for kids · nursery rhymes · kids songs · counting song · brush your teeth song · panchatantra stories |
| hi | hi | IN | बच्चों की कहानी · नैतिक कहानियां · सोने से पहले की कहानी · पंचतंत्र की कहानियां · बच्चों के गाने · हिंदी बालगीत |
| es-419 | es | MX | cuentos infantiles · cuentos para dormir · cuentos cortos para niños · canciones infantiles · fábulas para niños |
| pt-BR | pt | BR | historinhas infantis · historinha para dormir · músicas infantis · fábulas infantis |
| id | id | ID | cerita anak · dongeng anak · dongeng sebelum tidur · lagu anak |
| ar | ar | EG | قصص اطفال · قصص اطفال قبل النوم · اغاني اطفال · حكايات اطفال |
| fr | fr | FR | histoires pour enfants · histoire pour dormir · comptines · contes pour enfants |
| ja | ja | JP | 絵本 読み聞かせ · 寝る前 お話 · 童謡 · 昔話 |
| de | de | DE | Kindergeschichten · Gute-Nacht-Geschichten · Kinderlieder · Märchen für Kinder |
| te | te | IN | పిల్లల కథలు · నీతి కథలు · తెలుగు కథలు |
| ta | ta | IN | சிறுவர் கதைகள் · நீதிக் கதைகள் · தமிழ் கதைகள் |
| gu | gu | IN | બાળ વાર્તા · ગુજરાતી વાર્તા · બાળગીત |

## Record (trends file rows)

`{date, lang, seed, rank, suggestion, isNew}`. `isNew` is true when the suggestion wasn't in the last file for that seed.

## From signals to topics

1. Group suggestions into intents: format (bedtime, short, song, read-aloud), theme (animals, kindness, counting), occasion (season, festival).
2. Drop anything against the house rules: horror, religion, other brands' characters, requests for AI-made stories.
3. Score each idea 1–5 for **demand** (in 2+ languages, or new today), **fit** (show bible), and **gap** (a quick WebSearch finds few high-quality animated results). Total = demand × fit × gap.
4. Add the top 5 as `idea` items, each with the phrase and language that inspired it.
