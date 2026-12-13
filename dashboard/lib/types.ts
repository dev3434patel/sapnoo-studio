import { z } from "zod";

/** Runbook stages, in order. `blocked` can happen at any point. */
export const STAGES = [
  "idea",
  "scripted",
  "qa_passed",
  "packaged",
  "voiced",
  "rendered",
  "scheduled",
  "live",
] as const;
export const StageSchema = z.enum([...STAGES, "blocked"]);
export type Stage = z.infer<typeof StageSchema>;

/** The production steps Dev follows per video. */
export const STEPS = [
  "script",
  "qa",
  "packaging",
  "thumbnail",
  "voice",
  "animation",
  "editing",
  "render",
  "upload",
] as const;
export const StepSchema = z.enum(STEPS);
export type Step = z.infer<typeof StepSchema>;
export const StepStateSchema = z.enum(["todo", "doing", "done", "failed", "skipped"]);
export type StepState = z.infer<typeof StepStateSchema>;

export const AgentStatusSchema = z.enum(["idle", "running", "waiting", "error", "done"]);
export type AgentStatus = z.infer<typeof AgentStatusSchema>;

export const LevelSchema = z.enum(["info", "success", "warn", "error"]);
export type Level = z.infer<typeof LevelSchema>;

const id = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[A-Za-z0-9._:-]+$/, "letters, digits, . _ : - only");
const text = (max: number) => z.string().trim().max(max);
const iso = z.string().datetime({ offset: true });

/** What an agent sends while it works. Unknown keys are dropped. */
export const AgentReportSchema = z.object({
  agentId: id,
  status: AgentStatusSchema,
  task: text(200).optional(),
  itemId: id.optional(),
  step: StepSchema.optional(),
  progress: z.number().min(0).max(100).optional(),
  error: text(500).optional(),
  nextRunAt: iso.optional(),
  where: z.enum(["cloud", "mac"]).optional(),
});
export type AgentReport = z.infer<typeof AgentReportSchema>;

export const ItemReportSchema = z.object({
  itemId: id,
  title: text(160).optional(),
  type: z.enum(["short", "episode", "song", "compilation"]).optional(),
  stage: StageSchema.optional(),
  slot: iso.nullable().optional(),
  blockedReason: text(300).nullable().optional(),
  videoId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{11}$/)
    .nullable()
    .optional(),
  languages: z.array(z.string().max(12)).max(20).optional(),
  steps: z.partialRecord(StepSchema, StepStateSchema).optional(),
  held: z.boolean().optional(),
});
export type ItemReport = z.infer<typeof ItemReportSchema>;

export const EventReportSchema = z.object({
  level: LevelSchema.default("info"),
  message: text(400).min(1),
  agentId: id.optional(),
  itemId: id.optional(),
});
export type EventReport = z.infer<typeof EventReportSchema>;

/** One POST to /api/ingest may carry any mix of these. */
export const IngestSchema = z
  .object({
    agent: AgentReportSchema.optional(),
    items: z.array(ItemReportSchema).max(500).optional(),
    event: EventReportSchema.optional(),
    /** Replace the whole item list (for a full pipeline sync). */
    replaceItems: z.boolean().optional(),
  })
  .refine((b) => b.agent || b.items || b.event, "send agent, items or event");
export type IngestBody = z.infer<typeof IngestSchema>;

export type AgentState = AgentReport & {
  updatedAt: string;
  startedAt?: string;
  lastFinishedAt?: string;
  lastErrorAt?: string;
};

export type ItemState = ItemReport & { updatedAt: string };

export type EventState = EventReport & { id: string; at: string };

export type StudioState = {
  agents: Record<string, AgentState>;
  items: Record<string, ItemState>;
  events: EventState[];
  storage: "redis" | "memory" | "none";
  serverTime: string;
};
