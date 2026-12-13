import { AGENTS, type AgentDef, type Schedule } from "@/lib/registry";
import { MISSED_GRACE_MS, nextRun, previousRun } from "@/lib/schedule";
import { STAGES, STEPS, type AgentState, type ItemState, type Stage, type Step, type StepState } from "@/lib/types";

/** A running agent that has not reported for this long shows as "No signal". */
export const STALL_MS = 15 * 60 * 1000;

export type Health = "running" | "waiting" | "error" | "stalled" | "missed" | "done" | "idle" | "silent";

export type AgentView = {
  id: string;
  name: string;
  group: AgentDef["group"];
  where: "cloud" | "mac";
  summary: string;
  schedule: Schedule;
  health: Health;
  state?: AgentState;
  nextRunAt: number | null;
  lastRunAt: number | null;
  missedAt: number | null;
};

const ms = (s?: string) => (s ? Date.parse(s) : NaN);

export function agentViews(agents: Record<string, AgentState>, now: number): AgentView[] {
  const known = new Set(AGENTS.map((a) => a.id));
  const defs: AgentDef[] = [
    ...AGENTS,
    ...Object.keys(agents)
      .filter((id) => !known.has(id))
      .sort()
      .map<AgentDef>((id) => ({
        id,
        name: id.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        group: "role",
        where: agents[id].where ?? "cloud",
        summary: "Reported by an agent not in the studio list",
        steps: [],
        schedule: { kind: "on-demand" },
      })),
  ];

  return defs.map((def) => {
    const st = agents[def.id];
    const stamps = [ms(st?.startedAt), ms(st?.lastFinishedAt)].filter(Number.isFinite);
    const lastRun = stamps.length ? Math.max(...stamps) : null;
    const prev = previousRun(def.schedule, now);
    const reported = st?.nextRunAt ? ms(st.nextRunAt) : NaN;
    const next = Number.isFinite(reported) && reported > now ? reported : nextRun(def.schedule, now);

    let missedAt: number | null = null;
    if (prev !== null && now > prev + MISSED_GRACE_MS) {
      const ranSince = (lastRun ?? 0) >= prev - 5 * 60 * 1000;
      const runningNow = st?.status === "running";
      if (!ranSince && !runningNow) missedAt = prev;
    }

    let health: Health;
    if (!st) health = missedAt ? "missed" : "silent";
    else if (st.status === "running") health = now - ms(st.updatedAt) > STALL_MS ? "stalled" : "running";
    else if (st.status === "error") health = "error";
    else if (missedAt) health = "missed";
    else health = st.status;

    return {
      id: def.id,
      name: def.name,
      group: def.group,
      where: st?.where ?? def.where,
      summary: def.summary,
      schedule: def.schedule,
      health,
      state: st,
      nextRunAt: next,
      lastRunAt: lastRun,
      missedAt,
    };
  });
}

export type Column = { key: string; label: string; hint: string; stages: Stage[] };

export const COLUMNS: Column[] = [
  { key: "idea", label: "Ideas", hint: "Waiting for a script", stages: ["idea"] },
  { key: "script", label: "Script & QA", hint: "Written, checked by kids QA", stages: ["scripted", "qa_passed"] },
  { key: "package", label: "Packaging & thumbnail", hint: "Titles, descriptions, thumbnail text", stages: ["packaged"] },
  { key: "voice", label: "Voiced", hint: "Voices, music and mix done", stages: ["voiced"] },
  { key: "render", label: "Animated & rendered", hint: "Animation, edit and master file", stages: ["rendered"] },
  { key: "scheduled", label: "Scheduled", hint: "Set to publish on YouTube", stages: ["scheduled"] },
  { key: "live", label: "Live", hint: "Published", stages: ["live"] },
  { key: "blocked", label: "Blocked", hint: "Needs a fix", stages: ["blocked"] },
];

export const STAGE_LABEL: Record<Stage, string> = {
  idea: "Idea",
  scripted: "Scripted",
  qa_passed: "QA passed",
  packaged: "Packaged",
  voiced: "Voiced",
  rendered: "Rendered",
  scheduled: "Scheduled",
  live: "Live",
  blocked: "Blocked",
};

const stageIndex = (s: Stage | undefined) => (s && s !== "blocked" ? STAGES.indexOf(s) : -1);

/** The step a stage implies is finished, when the agent didn't report steps itself. */
const DONE_AT: Record<Step, (typeof STAGES)[number]> = {
  script: "scripted",
  qa: "qa_passed",
  packaging: "packaged",
  thumbnail: "packaged",
  voice: "voiced",
  animation: "rendered",
  editing: "rendered",
  render: "rendered",
  upload: "scheduled",
};

export function stepStates(item: ItemState): Record<Step, StepState> {
  const idx = stageIndex(item.stage);
  const out = {} as Record<Step, StepState>;
  for (const s of STEPS) {
    out[s] = item.steps?.[s] ?? (idx >= STAGES.indexOf(DONE_AT[s]) ? "done" : "todo");
  }
  return out;
}

export type Readiness = "ok" | "at-risk" | "late" | "none";

/**
 * Uploads must be scheduled at least 24 h ahead (RUNBOOK rule 7).
 * - late: under 24 h to the slot and not scheduled yet
 * - at-risk: under 72 h to the slot and not rendered yet
 */
export function readiness(item: ItemState, now: number): Readiness {
  if (!item.slot) return "none";
  const t = ms(item.slot);
  if (!Number.isFinite(t) || t < now) return "none";
  const idx = stageIndex(item.stage);
  if (item.stage === "live" || item.stage === "scheduled") return "ok";
  const h = (t - now) / 3_600_000;
  if (h < 24) return "late";
  if (item.stage === "blocked" || (h < 72 && idx < STAGES.indexOf("rendered"))) return "at-risk";
  return "ok";
}

export function columnOf(item: ItemState): string {
  const stage = item.stage ?? "idea";
  return COLUMNS.find((c) => c.stages.includes(stage))?.key ?? "idea";
}

export function bySlot(a: ItemState, b: ItemState) {
  const x = a.slot ? ms(a.slot) : Infinity;
  const y = b.slot ? ms(b.slot) : Infinity;
  return x - y || a.itemId.localeCompare(b.itemId);
}
