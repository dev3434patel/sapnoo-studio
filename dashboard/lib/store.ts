import { Redis } from "@upstash/redis";
import type {
  AgentReport,
  AgentState,
  EventReport,
  EventState,
  IngestBody,
  ItemReport,
  ItemState,
  StudioState,
} from "./types";

const K = {
  agents: "sapnoo:agents",
  items: "sapnoo:items",
  events: "sapnoo:events",
};
const MAX_EVENTS = 300;

interface Backend {
  kind: "redis" | "memory";
  hgetall(key: string): Promise<Record<string, string>>;
  hget(key: string, field: string): Promise<string | null>;
  hset(key: string, values: Record<string, string>): Promise<void>;
  del(key: string): Promise<void>;
  lpushTrim(key: string, value: string, max: number): Promise<void>;
  lrange(key: string, n: number): Promise<string[]>;
}

function redisBackend(url: string, token: string): Backend {
  const r = new Redis({ url, token, automaticDeserialization: false });
  return {
    kind: "redis",
    async hgetall(key) {
      return ((await r.hgetall<Record<string, string>>(key)) ?? {}) as Record<string, string>;
    },
    async hget(key, field) {
      return (await r.hget<string>(key, field)) ?? null;
    },
    async hset(key, values) {
      if (Object.keys(values).length) await r.hset(key, values);
    },
    async del(key) {
      await r.del(key);
    },
    async lpushTrim(key, value, max) {
      const p = r.pipeline();
      p.lpush(key, value);
      p.ltrim(key, 0, max - 1);
      await p.exec();
    },
    async lrange(key, n) {
      return r.lrange<string>(key, 0, n - 1);
    },
  };
}

/** Local development only: resets on every restart and is never used on Vercel. */
function memoryBackend(): Backend {
  const g = globalThis as unknown as { __sapnooMem?: { h: Map<string, Map<string, string>>; l: Map<string, string[]> } };
  g.__sapnooMem ??= { h: new Map(), l: new Map() };
  const { h, l } = g.__sapnooMem;
  const hash = (k: string) => {
    if (!h.has(k)) h.set(k, new Map());
    return h.get(k)!;
  };
  return {
    kind: "memory",
    async hgetall(key) {
      return Object.fromEntries(hash(key));
    },
    async hget(key, field) {
      return hash(key).get(field) ?? null;
    },
    async hset(key, values) {
      for (const [f, v] of Object.entries(values)) hash(key).set(f, v);
    },
    async del(key) {
      h.delete(key);
      l.delete(key);
    },
    async lpushTrim(key, value, max) {
      const list = l.get(key) ?? [];
      list.unshift(value);
      l.set(key, list.slice(0, max));
    },
    async lrange(key, n) {
      return (l.get(key) ?? []).slice(0, n);
    },
  };
}

let cached: Backend | null | undefined;

export function backend(): Backend | null {
  if (cached !== undefined) return cached;
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) cached = redisBackend(url, token);
  else if (process.env.NODE_ENV !== "production") cached = memoryBackend();
  else cached = null;
  return cached;
}

function parseAll<T>(rec: Record<string, string>): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(rec)) {
    try {
      out[k] = (typeof v === "string" ? JSON.parse(v) : v) as T;
    } catch {
      /* skip a corrupt entry rather than fail the page */
    }
  }
  return out;
}

export async function readState(): Promise<StudioState> {
  const b = backend();
  const serverTime = new Date().toISOString();
  if (!b) return { agents: {}, items: {}, events: [], storage: "none", serverTime };
  const [agents, items, events] = await Promise.all([b.hgetall(K.agents), b.hgetall(K.items), b.lrange(K.events, 120)]);
  return {
    agents: parseAll<AgentState>(agents),
    items: parseAll<ItemState>(items),
    events: events.flatMap((e) => {
      try {
        return [(typeof e === "string" ? JSON.parse(e) : e) as EventState];
      } catch {
        return [];
      }
    }),
    storage: b.kind,
    serverTime,
  };
}

async function pushEvent(b: Backend, e: EventReport, at: string) {
  const ev: EventState = { ...e, id: crypto.randomUUID(), at };
  await b.lpushTrim(K.events, JSON.stringify(ev), MAX_EVENTS);
}

function mergeAgent(prev: AgentState | undefined, r: AgentReport, now: string): AgentState {
  const next: AgentState = { ...prev, ...r, updatedAt: now };
  const wasRunning = prev?.status === "running";
  if (r.status === "running" && (!wasRunning || r.task !== prev?.task)) next.startedAt = now;
  if (r.status === "running" && r.progress === undefined && r.task !== prev?.task) delete next.progress;
  // A run may report only "done" (no "running" first); that still counts as a finished run.
  if (r.status === "done" || (r.status === "idle" && wasRunning)) next.lastFinishedAt = now;
  if (r.status === "error") next.lastErrorAt = now;
  if (r.status !== "error" && r.error === undefined) delete next.error;
  if (r.status !== "running") {
    if (r.task === undefined) delete next.task;
    if (r.itemId === undefined) delete next.itemId;
    if (r.step === undefined) delete next.step;
    if (r.progress === undefined) delete next.progress;
  }
  return next;
}

function mergeItem(prev: ItemState | undefined, r: ItemReport, now: string): ItemState {
  const next: ItemState = { ...prev, ...r, updatedAt: now };
  if (prev?.steps || r.steps) next.steps = { ...prev?.steps, ...r.steps };
  if (r.stage && r.stage !== "blocked" && r.blockedReason === undefined) next.blockedReason = null;
  return next;
}

export async function ingest(body: IngestBody): Promise<{ ok: true; storage: string }> {
  const b = backend();
  if (!b) throw new StorageMissing();
  const now = new Date().toISOString();

  if (body.agent) {
    const r = body.agent;
    const prevRaw = await b.hget(K.agents, r.agentId);
    const prev = prevRaw ? (JSON.parse(prevRaw) as AgentState) : undefined;
    const next = mergeAgent(prev, r, now);
    await b.hset(K.agents, { [r.agentId]: JSON.stringify(next) });
    if (prev?.status !== r.status || (r.status === "running" && prev?.task !== r.task)) {
      const what = r.task ? `: ${r.task}` : "";
      const msg =
        r.status === "running"
          ? `Started${what}`
          : r.status === "done"
            ? `Finished${what}`
            : r.status === "error"
              ? `Failed${r.error ? `: ${r.error}` : what}`
              : r.status === "waiting"
                ? `Waiting${what}`
                : `Idle${what}`;
      const level = r.status === "error" ? "error" : r.status === "done" ? "success" : r.status === "waiting" ? "warn" : "info";
      await pushEvent(b, { level, message: msg, agentId: r.agentId, itemId: r.itemId }, now);
    }
  }

  if (body.items?.length) {
    if (body.replaceItems) {
      await b.del(K.items);
      await b.hset(K.items, Object.fromEntries(body.items.map((i) => [i.itemId, JSON.stringify(mergeItem(undefined, i, now))])));
    } else {
      const current = parseAll<ItemState>(await b.hgetall(K.items));
      await b.hset(
        K.items,
        Object.fromEntries(body.items.map((i) => [i.itemId, JSON.stringify(mergeItem(current[i.itemId], i, now))])),
      );
    }
  }

  if (body.event) await pushEvent(b, body.event, now);

  return { ok: true, storage: b.kind };
}

export class StorageMissing extends Error {
  constructor() {
    super("Storage is not connected. Add Upstash for Redis to this Vercel project.");
  }
}
