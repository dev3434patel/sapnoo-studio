"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { STEP_LABEL } from "@/lib/registry";
import { describeSchedule, formatIST, timeAgo, timeUntil } from "@/lib/schedule";
import { STEPS, type EventState, type ItemState, type StudioState } from "@/lib/types";
import {
  agentViews,
  bySlot,
  COLUMNS,
  columnOf,
  readiness,
  STAGE_LABEL,
  stepStates,
  type AgentView,
  type Health,
} from "./derive";

const POLL_MS = 4000;

class HttpError extends Error {
  constructor(public status: number) {
    super(`HTTP ${status}`);
  }
}

const fetcher = async (url: string): Promise<StudioState> => {
  const res = await fetch(url, { cache: "no-store" });
  if (res.status === 401) {
    window.location.href = "/login";
    throw new HttpError(401);
  }
  if (!res.ok) throw new HttpError(res.status);
  return res.json();
};

function useNow(tick = 1000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), tick);
    return () => clearInterval(t);
  }, [tick]);
  return now;
}

export function Dashboard() {
  const { data, error, isLoading } = useSWR<StudioState>("/api/state", fetcher, {
    refreshInterval: POLL_MS,
    refreshWhenHidden: false,
    revalidateOnFocus: true,
    keepPreviousData: true,
  });
  const now = useNow();
  const [agentFilter, setAgentFilter] = useState<string | null>(null);
  const [format, setFormat] = useState<"all" | "short" | "long">("all");
  const [lastOk, setLastOk] = useState<number | null>(null);

  useEffect(() => {
    if (data && !error) setLastOk(Date.now());
  }, [data, error]);

  const agents = useMemo(() => (data && now ? agentViews(data.agents, now) : []), [data, now]);
  const items = useMemo(() => Object.values(data?.items ?? {}).sort(bySlot), [data]);
  const filteredItems = useMemo(
    () =>
      items.filter((i) =>
        format === "all" ? true : format === "short" ? i.type === "short" : i.type && i.type !== "short",
      ),
    [items, format],
  );

  if (isLoading || !now) return <Skeleton />;

  const live = !error && lastOk !== null && now - lastOk < POLL_MS * 3;
  const running = agents.filter((a) => a.health === "running").length;
  const problems = agents.filter((a) => ["error", "stalled", "missed"].includes(a.health)).length;
  const blocked = items.filter((i) => i.stage === "blocked").length;
  const upcoming = items.filter((i) => i.slot && Date.parse(i.slot) >= now && i.stage !== "live");
  const nextSlot = upcoming[0];
  const atRisk = upcoming.filter((i) => ["late", "at-risk"].includes(readiness(i, now))).length;
  const runs = agents.filter((a) => a.group === "run");
  const roles = agents.filter((a) => a.group === "role");
  const events = (data?.events ?? []).filter((e) => !agentFilter || e.agentId === agentFilter);
  const nameOf = (id?: string) => agents.find((a) => a.id === id)?.name ?? id;

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <Header live={live} now={now} lastOk={lastOk} />

      {data?.storage === "none" && (
        <Banner tone="warn" title="Storage isn't connected">
          Add <b>Upstash for Redis</b> to this project in Vercel (Storage → Marketplace), then redeploy. Until then agents
          can&apos;t report and nothing here is live.
        </Banner>
      )}
      {data?.storage === "memory" && (
        <Banner tone="info" title="Local test mode">
          Running without Redis, so reports are kept in memory and vanish on restart.
        </Banner>
      )}
      {error && (
        <Banner tone="error" title="Can't reach the server">
          Retrying every few seconds. What you see below is the last update.
        </Banner>
      )}

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Kpi label="Agents working now" value={running} tone={running ? "teal" : "muted"} />
        <Kpi label="Agents needing attention" value={problems} tone={problems ? "red" : "muted"} />
        <Kpi label="Videos in pipeline" value={items.length} tone="muted" />
        <Kpi
          label="Next upload slot"
          value={nextSlot ? timeUntil(Date.parse(nextSlot.slot!), now) : "—"}
          sub={nextSlot ? `${nextSlot.itemId} · ${formatIST(nextSlot.slot)}` : "No slot scheduled"}
          tone="glow"
        />
        <Kpi
          label="Slots at risk"
          value={atRisk}
          sub={blocked ? `${blocked} blocked` : "Nothing blocked"}
          tone={atRisk ? "mango" : "muted"}
        />
      </section>

      <section className="mt-8">
        <SectionTitle title="Scheduled runs" hint="The studio's clockwork. Times are IST." />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {runs.map((a) => (
            <AgentCard
              key={a.id}
              a={a}
              now={now}
              active={agentFilter === a.id}
              onSelect={() => setAgentFilter(agentFilter === a.id ? null : a.id)}
            />
          ))}
        </div>
      </section>

      <div className="mt-8 grid gap-8 xl:grid-cols-[1fr_380px]">
        <section>
          <SectionTitle title="Agents" hint="Tap an agent to filter the activity feed." />
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {roles.map((a) => (
              <AgentCard
                key={a.id}
                a={a}
                now={now}
                active={agentFilter === a.id}
                onSelect={() => setAgentFilter(agentFilter === a.id ? null : a.id)}
              />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <div>
            <SectionTitle title="Coming up" hint="Next upload slots and whether each video is ready." />
            <div className="card divide-y divide-white/5">
              {upcoming.slice(0, 8).map((i) => (
                <UpcomingRow key={i.itemId} item={i} now={now} />
              ))}
              {upcoming.length === 0 && <Empty>No upcoming slots reported yet.</Empty>}
            </div>
          </div>

          <div>
            <SectionTitle
              title="Activity"
              hint={agentFilter ? `Showing ${nameOf(agentFilter)} only` : "Newest first"}
              action={
                agentFilter ? (
                  <button onClick={() => setAgentFilter(null)} className="text-xs text-glow hover:underline">
                    Show all
                  </button>
                ) : null
              }
            />
            <div className="card scroll-thin max-h-[520px] overflow-y-auto">
              {events.length === 0 && <Empty>No activity yet.</Empty>}
              <ol className="divide-y divide-white/5">
                {events.map((e) => (
                  <EventRow key={e.id} e={e} now={now} agentName={nameOf(e.agentId)} />
                ))}
              </ol>
            </div>
          </div>
        </section>
      </div>

      <section className="mt-10">
        <SectionTitle
          title="Production board"
          hint="Every video by stage: script → QA → packaging & thumbnail → voice → animation, editing & render → posting."
          action={<FormatToggle value={format} onChange={setFormat} />}
        />
        <div className="scroll-thin -mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="grid min-w-[1400px] grid-cols-8 gap-3">
            {COLUMNS.map((col) => {
              const list = filteredItems.filter((i) => columnOf(i) === col.key);
              return (
                <div key={col.key} className="flex min-w-0 flex-col">
                  <div className="mb-2 flex items-baseline justify-between px-1">
                    <h3 className={`text-sm font-semibold ${col.key === "blocked" ? "text-scarf-l" : "text-cream"}`}>
                      {col.label}
                    </h3>
                    <span className="font-mono text-xs text-cream/50">{list.length}</span>
                  </div>
                  <p className="mb-2 px-1 text-[11px] leading-snug text-cream/45">{col.hint}</p>
                  <div className="scroll-thin flex max-h-[640px] flex-col gap-2 overflow-y-auto rounded-2xl bg-black/10 p-2">
                    {list.map((i) => (
                      <ItemCard key={i.itemId} item={i} now={now} />
                    ))}
                    {list.length === 0 && <p className="py-6 text-center text-xs text-cream/35">Empty</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="mt-12 text-center text-xs text-cream/40">
        Updates every {POLL_MS / 1000} seconds. Server time {formatIST(data?.serverTime ?? null)}.
      </footer>
    </div>
  );
}

/* ---------- pieces ---------- */

function Header({ live, now, lastOk }: { live: boolean; now: number; lastOk: number | null }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden>
          <rect width="48" height="48" rx="14" fill="#252A57" />
          <circle cx="24" cy="26" r="12" fill="#8FA6C9" />
          <circle cx="15" cy="20" r="5" fill="#F4A6B8" />
          <circle cx="33" cy="20" r="5" fill="#F4A6B8" />
          <rect x="14" y="33" width="20" height="4" rx="2" fill="#D94B3A" />
          <circle cx="20" cy="24" r="1.8" fill="#1E1A2B" />
          <circle cx="28" cy="24" r="1.8" fill="#1E1A2B" />
          <path d="M38 8l1.2 2.6L42 12l-2.8 1.4L38 16l-1.2-2.6L34 12l2.8-1.4z" fill="#FFD15C" />
        </svg>
        <div>
          <h1 className="font-display text-2xl font-extrabold leading-none tracking-tight text-cream sm:text-3xl">
            Sapnoo Studio
          </h1>
          <p className="mt-1 text-sm text-cream/55">Agent control room · @SapnooStudio</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div
          className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
            live ? "border-teal/40 bg-teal/10 text-teal-l" : "border-mango/40 bg-mango/10 text-mango"
          }`}
          aria-live="polite"
        >
          <span className={`h-2 w-2 rounded-full ${live ? "animate-pulse-dot bg-teal-l" : "bg-mango"}`} />
          {live ? "Live" : "Reconnecting"}
          <span className="text-cream/45">· {lastOk ? timeAgo(lastOk, now) : "—"}</span>
        </div>
        <span className="hidden font-mono text-xs text-cream/55 sm:inline">{formatIST(now)}</span>
        <form action="/api/logout" method="post">
          <button className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-cream/70 transition hover:border-white/25 hover:text-cream">
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}

const HEALTH: Record<Health, { label: string; dot: string; pill: string }> = {
  running: { label: "Running", dot: "bg-teal-l animate-pulse-dot", pill: "bg-teal/15 text-teal-l border-teal/30" },
  waiting: { label: "Waiting", dot: "bg-glow", pill: "bg-glow/10 text-glow border-glow/30" },
  error: { label: "Error", dot: "bg-scarf-l", pill: "bg-scarf/15 text-scarf-l border-scarf/40" },
  stalled: { label: "No signal", dot: "bg-mango", pill: "bg-mango/10 text-mango border-mango/40" },
  missed: { label: "Missed run", dot: "bg-mango", pill: "bg-mango/10 text-mango border-mango/40" },
  done: { label: "Done", dot: "bg-leaf-l", pill: "bg-leaf/15 text-leaf-l border-leaf/30" },
  idle: { label: "Idle", dot: "bg-sky", pill: "bg-white/5 text-sky-l border-white/10" },
  silent: { label: "Not reported yet", dot: "bg-white/25", pill: "bg-white/5 text-cream/50 border-white/10" },
};

function AgentCard({ a, now, active, onSelect }: { a: AgentView; now: number; active: boolean; onSelect: () => void }) {
  const h = HEALTH[a.health];
  const st = a.state;
  const step = st?.step ? STEP_LABEL[st.step] : null;
  return (
    <button
      onClick={onSelect}
      aria-pressed={active}
      className={`card group relative overflow-hidden p-4 text-left transition hover:border-white/20 ${
        active ? "ring-2 ring-glow/60" : ""
      }`}
    >
      {a.health === "running" && (
        <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 overflow-hidden">
          <span className="animate-sweep absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-teal-l to-transparent" />
        </span>
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold text-cream">{a.name}</h3>
            <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-cream/50">
              {a.where === "mac" ? "Mac" : "Cloud"}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-cream/50">{a.summary}</p>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${h.pill}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${h.dot}`} />
          {h.label}
        </span>
      </div>

      <div className="mt-3 min-h-[40px] text-sm">
        {st?.task ? (
          <p className="line-clamp-2 text-cream/90">
            {st.task}
            {st.itemId && <span className="ml-1.5 font-mono text-xs text-glow">{st.itemId}</span>}
            {step && <span className="ml-1.5 text-xs text-cream/50">· {step}</span>}
          </p>
        ) : (
          <p className="text-cream/40">{a.health === "silent" ? "Waiting for its first report." : "Nothing in progress."}</p>
        )}
        {a.health === "error" && st?.error && (
          <p className="mt-1.5 line-clamp-3 rounded-lg bg-scarf/10 px-2 py-1.5 text-xs text-scarf-l">{st.error}</p>
        )}
        {a.health === "missed" && a.missedAt && (
          <p className="mt-1.5 text-xs text-mango">Didn&apos;t start at {formatIST(a.missedAt)}.</p>
        )}
        {a.health === "stalled" && (
          <p className="mt-1.5 text-xs text-mango">Last report {timeAgo(st?.updatedAt, now)} while running.</p>
        )}
      </div>

      {a.health === "running" && typeof st?.progress === "number" && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={st.progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-teal-l transition-[width] duration-700 ease-out" style={{ width: `${st.progress}%` }} />
        </div>
      )}

      <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-white/5 pt-3 text-[11px]">
        <div>
          <dt className="text-cream/40">Last run</dt>
          <dd className="text-cream/75">{a.lastRunAt ? timeAgo(a.lastRunAt, now) : "—"}</dd>
        </div>
        <div>
          <dt className="text-cream/40">Next run</dt>
          <dd className="text-cream/75" title={a.nextRunAt ? formatIST(a.nextRunAt) : undefined}>
            {a.nextRunAt ? `${timeUntil(a.nextRunAt, now)}` : describeSchedule(a.schedule)}
          </dd>
        </div>
      </dl>
    </button>
  );
}

const READY: Record<string, { label: string; cls: string }> = {
  ok: { label: "On track", cls: "text-leaf-l" },
  "at-risk": { label: "At risk", cls: "text-mango" },
  late: { label: "Too late to schedule", cls: "text-scarf-l" },
  none: { label: "", cls: "" },
};

function UpcomingRow({ item, now }: { item: ItemState; now: number }) {
  const r = READY[readiness(item, now)];
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="w-[88px] shrink-0">
        <p className="font-mono text-xs text-glow">{item.itemId}</p>
        <p className="text-[11px] text-cream/45">{item.type === "short" ? "Short" : item.type ? "Long" : ""}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-cream">{item.title ?? "Untitled"}</p>
        <p className="text-[11px] text-cream/50">
          {formatIST(item.slot)} · {timeUntil(Date.parse(item.slot!), now)}
        </p>
      </div>
      <div className="text-right">
        <p className="text-xs text-cream/70">{STAGE_LABEL[item.stage ?? "idea"]}</p>
        <p className={`text-[11px] font-medium ${r.cls}`}>{r.label}</p>
      </div>
    </div>
  );
}

const STEP_CLS: Record<string, string> = {
  done: "bg-leaf-l",
  doing: "bg-teal-l animate-pulse-dot",
  failed: "bg-scarf-l",
  skipped: "bg-white/20",
  todo: "bg-white/10",
};

function ItemCard({ item, now }: { item: ItemState; now: number }) {
  const steps = stepStates(item);
  const r = readiness(item, now);
  return (
    <article className="rounded-xl border border-white/5 bg-night-3/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-glow">{item.itemId}</span>
        <div className="flex items-center gap-1">
          {item.held && <Tag cls="bg-dusk/25 text-ear">Held</Tag>}
          {r === "at-risk" && <Tag cls="bg-mango/15 text-mango">At risk</Tag>}
          {r === "late" && <Tag cls="bg-scarf/20 text-scarf-l">Late</Tag>}
          <Tag cls="bg-white/5 text-cream/55">{item.type === "short" ? "Short" : item.type ?? "—"}</Tag>
        </div>
      </div>
      <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-cream">{item.title ?? "Untitled"}</p>
      {item.slot && <p className="mt-1 text-[11px] text-cream/50">{formatIST(item.slot)}</p>}
      {item.stage === "blocked" && item.blockedReason && (
        <p className="mt-1.5 rounded-md bg-scarf/10 px-2 py-1 text-[11px] text-scarf-l">{item.blockedReason}</p>
      )}
      <div className="mt-2 flex gap-1" aria-label="Production steps">
        {STEPS.map((s) => (
          <span key={s} title={`${STEP_LABEL[s]}: ${steps[s]}`} className={`h-1.5 flex-1 rounded-full ${STEP_CLS[steps[s]]}`} />
        ))}
      </div>
      {item.videoId && (
        <a
          href={`https://studio.youtube.com/video/${item.videoId}/edit`}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-2 inline-block text-[11px] text-sky-l hover:text-cream hover:underline"
        >
          Open in YouTube Studio ↗
        </a>
      )}
    </article>
  );
}

const LEVEL_CLS: Record<string, string> = {
  info: "bg-sky",
  success: "bg-leaf-l",
  warn: "bg-mango",
  error: "bg-scarf-l",
};

function EventRow({ e, now, agentName }: { e: EventState; now: number; agentName?: string }) {
  return (
    <li className="flex gap-3 px-4 py-3">
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${LEVEL_CLS[e.level]}`} />
      <div className="min-w-0 flex-1">
        <p className={`text-sm ${e.level === "error" ? "text-scarf-l" : "text-cream/90"}`}>{e.message}</p>
        <p className="mt-0.5 text-[11px] text-cream/45">
          {agentName ?? "Studio"}
          {e.itemId && <span className="font-mono text-glow/80"> · {e.itemId}</span>}
          <span title={formatIST(e.at)}> · {timeAgo(e.at, now)}</span>
        </p>
      </div>
    </li>
  );
}

function Kpi({ label, value, sub, tone }: { label: string; value: string | number; sub?: string; tone: "teal" | "red" | "glow" | "mango" | "muted" }) {
  const color = { teal: "text-teal-l", red: "text-scarf-l", glow: "text-glow", mango: "text-mango", muted: "text-cream" }[tone];
  return (
    <div className="card p-4">
      <p className="text-xs text-cream/55">{label}</p>
      <p className={`mt-1 font-display text-3xl font-extrabold leading-tight ${color}`}>{value}</p>
      {sub && <p className="mt-0.5 truncate text-[11px] text-cream/45">{sub}</p>}
    </div>
  );
}

function SectionTitle({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="font-display text-lg font-extrabold text-cream">{title}</h2>
        {hint && <p className="text-xs text-cream/50">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

function FormatToggle({ value, onChange }: { value: "all" | "short" | "long"; onChange: (v: "all" | "short" | "long") => void }) {
  const opts = [
    ["all", "All"],
    ["short", "Shorts"],
    ["long", "Long"],
  ] as const;
  return (
    <div className="flex rounded-full border border-white/10 bg-black/20 p-0.5 text-xs">
      {opts.map(([v, l]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={`rounded-full px-3 py-1 transition ${value === v ? "bg-glow font-semibold text-ink" : "text-cream/65 hover:text-cream"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function Banner({ tone, title, children }: { tone: "warn" | "info" | "error"; title: string; children: React.ReactNode }) {
  const cls = {
    warn: "border-mango/40 bg-mango/10",
    info: "border-sky/30 bg-sky/10",
    error: "border-scarf/40 bg-scarf/10",
  }[tone];
  return (
    <div className={`mt-5 rounded-2xl border px-4 py-3 text-sm text-cream/85 ${cls}`} role="status">
      <span className="font-semibold text-cream">{title}. </span>
      {children}
    </div>
  );
}

function Tag({ cls, children }: { cls: string; children: React.ReactNode }) {
  return <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium capitalize ${cls}`}>{children}</span>;
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-4 py-8 text-center text-sm text-cream/40">{children}</p>;
}

function Skeleton() {
  return (
    <div className="mx-auto max-w-[1600px] animate-pulse px-4 pt-6 sm:px-6 lg:px-8">
      <div className="h-11 w-64 rounded-xl bg-white/5" />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-white/5" />
        ))}
      </div>
      <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-40 rounded-2xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}
