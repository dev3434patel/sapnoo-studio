#!/usr/bin/env python3
"""Report Sapnoo Studio agent status to the live dashboard (dashboard/ in this repo).

Standard library only. Reads two environment variables:

  SAPNOO_DASHBOARD_URL    e.g. https://sapnoo-studio.vercel.app
  SAPNOO_DASHBOARD_TOKEN  the STUDIO_INGEST_TOKEN set in Vercel (never print it)

Reporting must never break the studio: if the dashboard is down or the
variables are missing, this prints a warning to stderr and exits 0.
Pass --strict to exit 1 instead (useful when testing the setup).

Examples
  # an agent starts, makes progress, finishes or fails
  studio_status.py agent story-writer running --task "Scripting" --item S-021 --step script
  studio_status.py agent animator-2d running --task "Rendering master" --item S-021 --step render --progress 40
  studio_status.py agent story-writer done --task "Scripted 6 items"
  studio_status.py agent publisher error --error "Studio opened the wrong channel"

  # one video changes stage or step
  studio_status.py item S-021 --stage voiced --step voice=done --step animation=doing
  studio_status.py item E-004 --stage blocked --blocked-reason "Copyright claim on the sting"

  # free-form activity line
  studio_status.py event warn "Indonesian voice still not solved" --agent voice-sound

  # push the whole pipeline (the dashboard's `pipeline` file) after the daily run
  studio_status.py sync-pipeline pipeline.json

  # wrap any command: reports running, then done or error with the exit code
  studio_status.py run animator-2d --task "Render S-021" --item S-021 --step render -- npx remotion render ...
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import threading
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30))
STAGES = ["idea", "scripted", "qa_passed", "packaged", "voiced", "rendered", "scheduled", "live", "blocked"]
STEPS = ["script", "qa", "packaging", "thumbnail", "voice", "animation", "editing", "render", "upload"]
STEP_STATES = ["todo", "doing", "done", "failed", "skipped"]
AGENT_STATES = ["idle", "running", "waiting", "error", "done"]
TYPES = ["short", "episode", "song", "compilation"]
ID_RE = re.compile(r"^[A-Za-z0-9._:-]{1,64}$")
VIDEO_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
HEARTBEAT_S = float(os.environ.get("SAPNOO_HEARTBEAT_SECONDS", "300"))  # dashboard flags silence after 15 min


class Fail(Exception):
    pass


def iso(value: str | None) -> str | None:
    """Accept ISO 8601 with or without an offset; a bare time is taken as IST."""
    if not value:
        return None
    v = value.strip().replace("Z", "+00:00")
    try:
        dt = datetime.fromisoformat(v)
    except ValueError as e:
        raise Fail(f"not a date/time: {value!r}") from e
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=IST)
    return dt.isoformat(timespec="seconds")


def post(payload: dict, strict: bool) -> int:
    url = os.environ.get("SAPNOO_DASHBOARD_URL", "").rstrip("/")
    token = os.environ.get("SAPNOO_DASHBOARD_TOKEN", "")
    if not url or not token:
        print("studio_status: SAPNOO_DASHBOARD_URL or SAPNOO_DASHBOARD_TOKEN is not set; skipped", file=sys.stderr)
        return 1 if strict else 0
    if not url.startswith("https://") and not url.startswith("http://localhost") and not url.startswith("http://127.0.0.1"):
        print("studio_status: SAPNOO_DASHBOARD_URL must be https", file=sys.stderr)
        return 1 if strict else 0
    req = urllib.request.Request(
        f"{url}/api/ingest",
        data=json.dumps(payload).encode(),
        method="POST",
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}", "User-Agent": "sapnoo-studio-status/1"},
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as res:
            res.read()
        return 0
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")[:500]
        print(f"studio_status: dashboard answered {e.code}: {detail}", file=sys.stderr)
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        print(f"studio_status: could not reach the dashboard: {e}", file=sys.stderr)
    return 1 if strict else 0


def check_id(v: str | None, what: str) -> str | None:
    if v is not None and not ID_RE.match(v):
        raise Fail(f"{what} must be 1-64 letters, digits or . _ : -  (got {v!r})")
    return v


def steps_arg(pairs: list[str] | None) -> dict | None:
    if not pairs:
        return None
    out = {}
    for p in pairs:
        k, _, v = p.partition("=")
        if k not in STEPS or v not in STEP_STATES:
            raise Fail(f"--step wants STEP=STATE with STEP in {STEPS} and STATE in {STEP_STATES} (got {p!r})")
        out[k] = v
    return out


def clean(d: dict) -> dict:
    return {k: v for k, v in d.items() if v is not None}


def agent_payload(a) -> dict:
    return clean(
        {
            "agentId": check_id(a.agent_id, "agent id"),
            "status": a.status,
            "task": a.task,
            "itemId": check_id(a.item, "item id"),
            "step": a.step,
            "progress": a.progress,
            "error": (a.error or "")[:500] or None,
            "nextRunAt": iso(a.next_run),
            "where": a.where,
        }
    )


def pipeline_item(raw: dict) -> dict | None:
    """Map one item of the dashboard's `pipeline` file to the dashboard schema. Unknown shapes are skipped."""
    item_id = raw.get("itemId") or raw.get("id")
    if not isinstance(item_id, str) or not ID_RE.match(item_id):
        return None
    stage = raw.get("status") or raw.get("stage")
    stage = stage if stage in STAGES else None
    title = raw.get("title") or raw.get("workingTitle")
    pkg = raw.get("packaging")
    if not title and isinstance(pkg, dict):
        en = pkg.get("en")
        if isinstance(en, dict):
            title = en.get("title")
    kind = raw.get("type") or raw.get("format")
    kind = {"long": "episode"}.get(kind, kind)
    slot = raw.get("slot") or raw.get("scheduledAt") or raw.get("publishAt")
    try:
        slot = iso(slot) if isinstance(slot, str) else None
    except Fail:
        slot = None
    video = raw.get("videoId")
    reason = raw.get("blockedReason") or raw.get("blocked_reason") or raw.get("reason")
    langs = raw.get("languages") or raw.get("langs")
    out = {
        "itemId": item_id,
        "title": str(title)[:160] if title else None,
        "type": kind if kind in TYPES else None,
        "stage": stage,
        "slot": slot,
        "videoId": video if isinstance(video, str) and VIDEO_RE.match(video) else None,
        "blockedReason": str(reason)[:300] if stage == "blocked" and reason else None,
        "languages": [str(x)[:12] for x in langs][:20] if isinstance(langs, list) else None,
        "held": raw.get("held") if isinstance(raw.get("held"), bool) else None,
    }
    if isinstance(raw.get("steps"), dict):
        s = {k: v for k, v in raw["steps"].items() if k in STEPS and v in STEP_STATES}
        out["steps"] = s or None
    return clean(out)


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--strict", action="store_true", help="exit 1 if the report could not be delivered")
    sub = p.add_subparsers(dest="cmd", required=True)

    def agent_opts(sp, with_status=True):
        sp.add_argument("agent_id")
        if with_status:
            sp.add_argument("status", choices=AGENT_STATES)
        sp.add_argument("--task")
        sp.add_argument("--item")
        sp.add_argument("--step", choices=STEPS)
        sp.add_argument("--progress", type=float)
        sp.add_argument("--error")
        sp.add_argument("--next-run", help="ISO time of the next scheduled run")
        sp.add_argument("--where", choices=["cloud", "mac"])

    agent_opts(sub.add_parser("agent", help="report an agent's status"))

    it = sub.add_parser("item", help="update one video")
    it.add_argument("item_id")
    it.add_argument("--stage", choices=STAGES)
    it.add_argument("--title")
    it.add_argument("--type", choices=TYPES)
    it.add_argument("--slot", help="ISO time; no offset means IST")
    it.add_argument("--blocked-reason")
    it.add_argument("--video-id")
    it.add_argument("--step", action="append", metavar="STEP=STATE")
    it.add_argument("--held", choices=["true", "false"])

    ev = sub.add_parser("event", help="add an activity line")
    ev.add_argument("level", choices=["info", "success", "warn", "error"])
    ev.add_argument("message")
    ev.add_argument("--agent")
    ev.add_argument("--item")

    sy = sub.add_parser("sync-pipeline", help="replace the dashboard's video list with a pipeline JSON file")
    sy.add_argument("file", help="JSON: a list of items, or an object with an 'items' list; '-' reads stdin")
    sy.add_argument("--merge", action="store_true", help="merge instead of replacing the whole list")

    rn = sub.add_parser("run", help="wrap a command (after --) and report running/done/error")
    agent_opts(rn, with_status=False)

    command: list[str] = []
    if "--" in argv:
        cut = argv.index("--")
        argv, command = argv[:cut], argv[cut + 1 :]
    a = p.parse_args(argv)
    try:
        if a.cmd == "agent":
            if a.progress is not None and not 0 <= a.progress <= 100:
                raise Fail("--progress must be 0-100")
            return post({"agent": agent_payload(a)}, a.strict)

        if a.cmd == "item":
            if a.video_id and not VIDEO_RE.match(a.video_id):
                raise Fail("--video-id must be an 11-character YouTube id")
            item = clean(
                {
                    "itemId": check_id(a.item_id, "item id"),
                    "stage": a.stage,
                    "title": a.title,
                    "type": a.type,
                    "slot": iso(a.slot),
                    "blockedReason": a.blocked_reason,
                    "videoId": a.video_id,
                    "steps": steps_arg(a.step),
                    "held": {"true": True, "false": False}.get(a.held) if a.held else None,
                }
            )
            return post({"items": [item]}, a.strict)

        if a.cmd == "event":
            return post(
                {"event": clean({"level": a.level, "message": a.message[:400], "agentId": check_id(a.agent, "agent id"), "itemId": check_id(a.item, "item id")})},
                a.strict,
            )

        if a.cmd == "sync-pipeline":
            text = sys.stdin.read() if a.file == "-" else open(a.file, encoding="utf-8").read()
            data = json.loads(text)
            raw_items = data.get("items", data.get("pipeline")) if isinstance(data, dict) else data
            if not isinstance(raw_items, list):
                raise Fail("pipeline JSON must be a list of items or an object with an 'items' list")
            items = [x for x in (pipeline_item(r) for r in raw_items if isinstance(r, dict)) if x]
            skipped = len(raw_items) - len(items)
            if not items:
                raise Fail("no usable items found (each needs itemId or id)")
            rc = 0
            # 500 per request is the server's limit.
            for i in range(0, len(items), 500):
                rc |= post({"items": items[i : i + 500], "replaceItems": (not a.merge) and i == 0}, a.strict)
            print(f"studio_status: sent {len(items)} items" + (f", skipped {skipped} without a usable id" if skipped else ""))
            return rc

        if a.cmd == "run":
            if not command:
                raise Fail("give the command after --")
            a.status = "running"
            post({"agent": agent_payload(a)}, False)
            last = ""
            try:
                proc = subprocess.Popen(command, stderr=subprocess.PIPE, text=True, errors="replace")
            except OSError as e:
                a.status, a.error = "error", f"could not start: {e}"[:500]
                post({"agent": agent_payload(a)}, False)
                return 127
            assert proc.stderr is not None
            # Keep reporting while the command runs (even if it prints nothing),
            # so the dashboard doesn't flag a long render as "No signal".
            stop = threading.Event()

            def heartbeat() -> None:
                while not stop.wait(HEARTBEAT_S):
                    post({"agent": agent_payload(a)}, False)

            threading.Thread(target=heartbeat, daemon=True).start()
            for line in proc.stderr:  # stream so long renders still show their output
                sys.stderr.write(line)
                if line.strip():
                    last = line.strip()
            code = proc.wait()
            stop.set()
            a.progress = None
            if code == 0:
                a.status = "done"
            else:
                a.status, a.error = "error", f"exit {code}: {last}"[:500]
            post({"agent": agent_payload(a)}, False)
            return code
    except Fail as e:
        print(f"studio_status: {e}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
