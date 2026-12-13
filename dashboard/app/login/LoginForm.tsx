"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="text-sm text-cream/70">Password</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          className="mt-1.5 w-full rounded-xl border border-white/10 bg-night-2 px-4 py-3 text-cream outline-none transition focus:border-glow/70 focus:ring-2 focus:ring-glow/25"
        />
      </label>
      {state.error && <p className="text-sm text-scarf-l">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-glow px-4 py-3 font-semibold text-ink transition hover:bg-star disabled:opacity-60"
      >
        {pending ? "Checking…" : "Open the studio"}
      </button>
    </form>
  );
}
