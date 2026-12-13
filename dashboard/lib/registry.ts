import type { Step } from "./types";

export type Schedule =
  | { kind: "daily"; hour: number; minute: number } // IST
  | { kind: "weekly"; weekday: number; hour?: number; minute?: number } // 0 = Sunday, IST
  | { kind: "on-demand" };

export type AgentDef = {
  id: string;
  name: string;
  group: "run" | "role";
  where: "cloud" | "mac";
  summary: string;
  steps: Step[];
  schedule: Schedule;
};

/**
 * Every agent the studio knows about, so the dashboard shows the full crew
 * even before an agent has reported once. Ids match `.claude/agents/*.md`
 * and the runs in RUNBOOK.md. Agents that report an unknown id still appear.
 */
export const AGENTS: AgentDef[] = [
  {
    id: "daily-run",
    name: "Daily studio run",
    group: "run",
    where: "cloud",
    summary: "Scout, plan, script, QA and package (RUNBOOK §1)",
    steps: ["script", "qa", "packaging", "thumbnail"],
    schedule: { kind: "daily", hour: 2, minute: 21 },
  },
  {
    id: "backup",
    name: "Nightly backup",
    group: "run",
    where: "cloud",
    summary: "Backs up the studio state",
    steps: [],
    schedule: { kind: "daily", hour: 3, minute: 7 },
  },
  {
    id: "mac-session",
    name: "Mac studio session",
    group: "run",
    where: "mac",
    summary: "Voice, animate, render and upload (RUNBOOK §2)",
    steps: ["voice", "animation", "editing", "render", "upload"],
    schedule: { kind: "on-demand" },
  },
  {
    id: "weekly-review",
    name: "Weekly growth review",
    group: "run",
    where: "cloud",
    summary: "Ranks videos and reshapes next week's mix (RUNBOOK §3)",
    steps: [],
    schedule: { kind: "weekly", weekday: 1 },
  },
  { id: "trend-scout", name: "Trend scout", group: "role", where: "cloud", summary: "Finds what kids and parents search for", steps: [], schedule: { kind: "on-demand" } },
  { id: "story-writer", name: "Story writer", group: "role", where: "cloud", summary: "Scripts, lyrics and outlines", steps: ["script"], schedule: { kind: "on-demand" } },
  { id: "kids-qa-reviewer", name: "Kids QA reviewer", group: "role", where: "cloud", summary: "Pass/fail gate on every item", steps: ["qa"], schedule: { kind: "on-demand" } },
  { id: "packager", name: "Packager", group: "role", where: "cloud", summary: "Native titles, descriptions and thumbnail text", steps: ["packaging", "thumbnail"], schedule: { kind: "on-demand" } },
  { id: "storyboard-artist", name: "Storyboard artist", group: "role", where: "cloud", summary: "Shot-by-shot boards", steps: ["animation"], schedule: { kind: "on-demand" } },
  { id: "localizer", name: "Localizer", group: "role", where: "cloud", summary: "Adapts scripts and packaging per language", steps: ["packaging", "voice"], schedule: { kind: "on-demand" } },
  { id: "voice-sound", name: "Voice & sound", group: "role", where: "mac", summary: "Voices, music, effects and mix", steps: ["voice"], schedule: { kind: "on-demand" } },
  { id: "animator-2d", name: "2D animator", group: "role", where: "mac", summary: "Remotion animation, edit and render", steps: ["animation", "editing", "render"], schedule: { kind: "on-demand" } },
  { id: "animator-3d", name: "3D animator", group: "role", where: "mac", summary: "Blender specials", steps: ["animation", "render"], schedule: { kind: "on-demand" } },
  { id: "publisher", name: "Publisher", group: "role", where: "mac", summary: "Schedules uploads in YouTube Studio", steps: ["upload"], schedule: { kind: "on-demand" } },
  { id: "analyst", name: "Analyst", group: "role", where: "cloud", summary: "Daily numbers and Monday review", steps: [], schedule: { kind: "on-demand" } },
];

export const STEP_LABEL: Record<Step, string> = {
  script: "Script",
  qa: "QA",
  packaging: "Packaging",
  thumbnail: "Thumbnail",
  voice: "Voice",
  animation: "Animation",
  editing: "Editing",
  render: "Render",
  upload: "Posting",
};
