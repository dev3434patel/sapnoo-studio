/**
 * Login and agent-token checks. Uses Web Crypto only, so it runs in the
 * proxy, route handlers and server actions alike.
 */

export const SESSION_COOKIE = "sapnoo_session";
export const SESSION_DAYS = 14;

const enc = new TextEncoder();

function b64url(bytes: ArrayBuffer): string {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** Compares two strings in constant time by comparing their HMACs. */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const k = "sapnoo-compare";
  const [x, y] = await Promise.all([hmac(k, a), hmac(k, b)]);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

export type ConfigProblem = "DASHBOARD_PASSWORD" | "SESSION_SECRET" | "STUDIO_INGEST_TOKEN";

export function configProblems(): ConfigProblem[] {
  const out: ConfigProblem[] = [];
  if ((process.env.DASHBOARD_PASSWORD ?? "").length < 12) out.push("DASHBOARD_PASSWORD");
  if ((process.env.SESSION_SECRET ?? "").length < 32) out.push("SESSION_SECRET");
  if ((process.env.STUDIO_INGEST_TOKEN ?? "").length < 32) out.push("STUDIO_INGEST_TOKEN");
  return out;
}

export async function createSession(): Promise<string> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET is missing or shorter than 32 characters");
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const body = `v1.${exp}`;
  return `${body}.${await hmac(secret, body)}`;
}

export async function verifySession(token: string | undefined): Promise<boolean> {
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret || secret.length < 32) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  return safeEqual(parts[2], await hmac(secret, `${parts[0]}.${parts[1]}`));
}

export async function checkPassword(input: string): Promise<boolean> {
  const pw = process.env.DASHBOARD_PASSWORD;
  if (!pw || pw.length < 12) return false;
  return safeEqual(input, pw);
}

export async function checkIngestToken(header: string | null): Promise<boolean> {
  const token = process.env.STUDIO_INGEST_TOKEN;
  if (!token || token.length < 32 || !header?.startsWith("Bearer ")) return false;
  return safeEqual(header.slice(7).trim(), token);
}
