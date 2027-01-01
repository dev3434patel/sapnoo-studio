#!/usr/bin/env python3
"""Check a batch of RozRush packages. Usage: rozrush_check.py batch.json  (exit 1 if anything fails)

batch.json is a list of {id, kind: short|long, phrase, originality: own|transformed|as-is,
title, thumbText, description, hashtags: [], tags: []}.
"""
import json, re, sys
from difflib import SequenceMatcher

HYPE = re.compile(r"gone wrong|100% real|not clickbait|gta ?6|must watch|!!|you won'?t believe", re.I)
STOP = set("a an the of for to in on and or is are with your you my this that it at his her he she".split())


def words(t):
    return [w for w in re.findall(r"[a-z0-9']+", t.lower()) if w not in STOP]


def check(v):
    bad, warn = [], []
    title, desc = v.get("title", "").strip(), v.get("description", "").strip()
    short = v.get("kind") == "short"
    limit = 45 if short else 60
    if v.get("kind") not in ("short", "long"): bad.append('kind must be "short" or "long"')
    if not title: bad.append("no title")
    if len(title) > 100: bad.append(f"title {len(title)} characters, YouTube's limit is 100")
    elif len(title) > limit: warn.append(f"title {len(title)} characters, aim for {limit}")
    if len([w for w in title.split() if len(w) > 3 and w.isupper()]) > 1: bad.append("more than one word in capitals")
    if HYPE.search(title): bad.append(f'hype or false-claim wording: "{HYPE.search(title).group()}"')
    line1 = desc.split("\n")[0]
    if not desc: bad.append("no description")
    elif len(line1) > 125: warn.append(f"first description line {len(line1)} characters, aim for 125")
    if len(desc.encode()) > 5000: bad.append(f"description {len(desc.encode())} bytes, YouTube's limit is 5000")
    phrase = v.get("phrase", "")
    if not phrase: bad.append("no search phrase")
    elif phrase.lower() not in (title + "\n" + line1).lower(): bad.append("phrase is in neither the title nor line 1")
    tags = v.get("hashtags", [])
    if not 1 <= len(tags) <= 3: bad.append(f"{len(tags)} hashtags, use 1 to 3")
    if sum(len(t) + 1 for t in v.get("tags", [])) > 500: bad.append("tags over 500 characters")
    o = v.get("originality")
    if o not in ("own", "transformed", "as-is"): bad.append("originality missing: own, transformed or as-is")
    elif o == "as-is": warn.append("posted as-is: may get less Shorts reach and not earn")
    thumb = v.get("thumbText", "")
    if len(thumb.split()) > (5 if short else 3): bad.append("too many words on the picture")
    if set(words(thumb)) & set(words(title)): warn.append("picture text repeats the title")
    text = " ".join([title, desc, thumb, *tags, *v.get("tags", [])])
    if any(c.isalpha() and ord(c) > 0x24F for c in text): bad.append("non-English script")
    return bad, warn


def alike(a, b):
    return SequenceMatcher(None, words(a), words(b), autojunk=False).ratio()


def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    items = json.load(open(sys.argv[1], encoding="utf-8"))
    res = [check(v) for v in items]
    for i, a in enumerate(items):
        for j in range(i):
            b = items[j]
            if alike(a.get("title", ""), b.get("title", "")) >= 0.75:
                res[i][0].append(f"title nearly copies {b.get('id', j)}")
            # the shared last line is allowed, so compare only the opening
            da, db = (x.get("description", "").split("\n")[0] for x in (a, b))
            if da and alike(da, db) >= 0.8:
                res[i][0].append(f"description opening nearly copies {b.get('id', j)}")
    for v, (bad, warn) in zip(items, res):
        print(f"{'FAIL' if bad else 'ok  '} {v.get('id', '?')}  {v.get('title', '')}")
        for m in bad: print(f"     x {m}")
        for m in warn: print(f"     - {m}")
    failed = sum(bool(b) for b, _ in res)
    print(f"\n{len(items) - failed} of {len(items)} pass")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
