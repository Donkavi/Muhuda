import "server-only";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { site } from "@/data/site";
import { getRepository, type AdminRecord } from "@/lib/bookings/repository";

const COOKIE = "muhuda-admin";
const DAYS = 14;
const COST = { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

/** Kept with the bookings: in MongoDB, or in .data/ during local development. Null until a password has been chosen. */
const record = cache(async (): Promise<AdminRecord | null> => {
  const saved = await getRepository().getAdmin();
  return saved && /^[0-9a-f]{32}:[0-9a-f]{64}$/.test(saved.hash) && saved.secret.length >= 32 ? saved : null;
});
/** False until someone has run `npm run admin:password`. Nobody can sign in before that. */
export const adminReady = async () => (await record()) !== null;

const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);
const scramble = (password: string, salt: Buffer) => new Promise<Buffer>((resolve, reject) => scrypt(password, salt, 32, COST, (e, key) => (e ? reject(e) : resolve(key))));

export async function passwordMatches(password: string) {
  const saved = await record();
  if (!saved || password.length > 200) return false;
  const [salt, expected] = saved.hash.split(":").map((x) => Buffer.from(x, "hex"));
  return same(await scramble(password, salt), expected);
}

/** Signs out every device, then signs this one back in. */
export async function changePassword(password: string) {
  const salt = randomBytes(16);
  const next = { hash: `${salt.toString("hex")}:${(await scramble(password, salt)).toString("hex")}`, secret: randomBytes(32).toString("hex") };
  await getRepository().setAdmin(next);
  await startSession(next);
}

/** The password hash is part of the signature, so changing the password signs everyone out. */
const sign = (text: string, { hash, secret }: AdminRecord) => createHmac("sha256", `${secret}:${hash}`).update(text).digest("base64url");

export async function startSession(using?: AdminRecord) {
  const saved = using ?? (await record());
  if (!saved) throw new Error("No admin password has been set");
  const until = String(Date.now() + DAYS * 86_400_000);
  (await cookies()).set(COOKIE, `${until}.${sign(until, saved)}`, { httpOnly: true, sameSite: "lax", secure: site.url.startsWith("https:"), path: "/admin", maxAge: DAYS * 86_400 });
}
export async function endSession() {
  (await cookies()).set(COOKIE, "", { path: "/admin", maxAge: 0 });
}

export const isAdmin = cache(async () => {
  const saved = await record();
  if (!saved) return false;
  const [until, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return !!until && !!signature && same(Buffer.from(signature), Buffer.from(sign(until, saved))) && Number(until) > Date.now();
});

/** Call this first in every admin page and every admin action. The layout alone does not protect anything. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/sign-in");
}
