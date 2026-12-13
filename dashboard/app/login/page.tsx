import type { Metadata } from "next";
import { configProblems } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in · Sapnoo Studio" };
export const dynamic = "force-dynamic";

export default function LoginPage() {
  const missing = configProblems();
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <Logo />
          <div>
            <h1 className="font-display text-2xl font-extrabold text-cream">Sapnoo Studio</h1>
            <p className="text-sm text-cream/60">Agent control room</p>
          </div>
        </div>
        {missing.length > 0 ? (
          <div className="rounded-2xl border border-mango/40 bg-mango/10 p-5 text-sm text-cream/90">
            <p className="font-semibold text-mango">Setup isn&apos;t finished</p>
            <p className="mt-2">Set these environment variables in Vercel, then redeploy:</p>
            <ul className="mt-2 list-inside list-disc font-mono text-xs">
              {missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        ) : (
          <LoginForm />
        )}
      </div>
    </main>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden>
      <rect width="48" height="48" rx="14" fill="#1D2147" />
      <circle cx="24" cy="26" r="12" fill="#8FA6C9" />
      <circle cx="15" cy="20" r="5" fill="#F4A6B8" />
      <circle cx="33" cy="20" r="5" fill="#F4A6B8" />
      <rect x="14" y="33" width="20" height="4" rx="2" fill="#D94B3A" />
      <circle cx="20" cy="24" r="1.8" fill="#1E1A2B" />
      <circle cx="28" cy="24" r="1.8" fill="#1E1A2B" />
      <path d="M38 8l1.2 2.6L42 12l-2.8 1.4L38 16l-1.2-2.6L34 12l2.8-1.4z" fill="#FFD15C" />
    </svg>
  );
}
