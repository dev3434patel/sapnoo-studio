---
name: sapnoo-packaging
description: Writes each video's title, description, hashtags, tags and thumbnail text natively for every channel language, aimed at what that language's audience searches. Use for every Sapnoo upload.
---

# Packaging: a native title and description for each language

Dev's rule: the description can be in any language, but it must grow from that language's title, and the title must target that language's audience. So the English package is never translated. For each language, start from what that audience searches, write the title, then write the description to deliver the title's promise.

## Steps for each language

1. **Pick the target phrase.** From the latest trends file and the seeds in `sapnoo-trend-scout`, take the strongest phrase that honestly matches the video (es: "cuento infantil", hi: "बच्चों की कहानी", id: "dongeng anak"). Save it as `targetPhrase`.
2. **Write the title** in that language.
   - Long-form: 60 characters or fewer. The story hook first (the question or picture that makes a parent tap), then the target phrase, then `| Sapnoo`.
   - Shorts: 45 characters or fewer. Hook plus at most one emoji; the brand is optional.
   - Natural word order. No ALL CAPS, no "!!!", no promise the video doesn't keep, no other brands.
3. **Write the description** in the same language, built from the title.
   - Line 1, 150 characters or fewer: the title's promise, the target phrase used naturally, and the lesson. Search and previews show this line.
   - Lines 2–3: what happens, in two or three short sentences, without giving away the ending.
   - The lesson, with a localised label ("Lesson:", "सीख:", "Moraleja:").
   - For parents: age range (2–7), length, and one gentle native line meaning "A new Sapnoo story every day. Subscribe for more."
   - Long-form only: chapters, starting at 00:00, each at least 10 s, titled in that language.
   - Three hashtags in that language; the first is the target phrase.
   - No keyword lists, repeated phrases, tag dumps or links to other channels: YouTube treats them as spam.
4. **Thumbnail text** (long-form): 0–3 words in that language; none on toddler songs. The art is the same in every language; only the words change.
5. **Check** against `sapnoo-kids-qa` §B (no clickbait) and the length limits.

## Shared fields (one set per video)

- Tags: 15 at most and 450 characters in total. The English phrase first, then the top phrase of each Tier 1 language, then Sapnoo and Sky Train.
- Category Film & Animation · Made for kids: Yes · Original language: English · Playlist by format and language.

## Output on the item

```json
{"packaging": {"en": {"targetPhrase": "", "title": "", "description": "", "hashtags": [], "thumbText": ""}, "hi": {}}, "tags": []}
```

## Worked example: "Too Small to Help?" (The Elephants and the Mice)

| Lang | Target phrase | Title |
|---|---|---|
| en | moral stories for kids | Too Small to Help? 🐘 Moral Story for Kids \| Sapnoo |
| hi | बच्चों की कहानी | छोटा दोस्त, बड़ी मदद \| बच्चों की कहानी \| Sapnoo |
| es-419 | cuento infantil | Nadie es pequeño para ayudar \| Cuento infantil \| Sapnoo |
| pt-BR | historinha para dormir | Pequeno demais para ajudar? \| Historinha para dormir \| Sapnoo |
| id | dongeng anak | Terlalu Kecil untuk Membantu? \| Dongeng Anak \| Sapnoo |
| ar | قصص اطفال قبل النوم | صغير جدًا لتساعد؟ \| قصص اطفال قبل النوم \| Sapnoo |

Description line 1:

- en: A gentle moral story for kids: Sapnoo the little elephant meets tiny mice who prove nobody is too small to help.
- hi: बच्चों की कहानी: सपनू हाथी और नन्हे चूहों की प्यारी सीख — कोई भी मदद करने के लिए छोटा नहीं होता।
- es-419: Un cuento infantil sobre Sapnoo, el elefantito, y unos ratoncitos valientes: nadie es demasiado pequeño para ayudar.
- pt-BR: Uma historinha para dormir sobre o Sapnoo, o elefantinho, e ratinhos corajosos: ninguém é pequeno demais para ajudar.
- id: Dongeng anak tentang Sapnoo si gajah kecil dan tikus-tikus pemberani: tidak ada yang terlalu kecil untuk membantu.
- ar: من قصص اطفال قبل النوم: سابنو الفيل الصغير والفئران الشجاعة، لأنه لا أحد صغير جدًا ليساعد.

## Tier 2 and 3 languages

Write them the same way. A native reviewer checks the first 10 packages in each new language; after that it runs without review unless QA flags it.
