"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { lessons } from "@/data/lessons";
import { getLocation } from "@/data/locations";
import { adminReady, changePassword, endSession, passwordMatches, requireAdmin, startSession } from "@/lib/admin/session";
import { getRepository, photoType } from "@/lib/bookings/repository";
import { BookingProblem, decide, resend, type TeamAction } from "@/lib/bookings/service";
import { mailReady, sendMail } from "@/lib/mailer";
import { limited, visitor } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings/server";
import { EVERYWHERE } from "@/lib/settings/shared";
import { todayInSriLanka } from "@/lib/utils";
import type { Delivery, SiteSettings } from "@/types";

export interface Result { ok: boolean; message: string; /** Changes every time, so the same message can be announced twice. */ at: number }
const done = (message: string): Result => ({ ok: true, message, at: Date.now() });
const problem = (message: string): Result => ({ ok: false, message, at: Date.now() });

const text = (form: FormData, name: string) => { const v = form.get(name); return typeof v === "string" ? v.trim() : ""; };
const publish = () => revalidatePath("/", "layout");
const refresh = () => revalidatePath("/admin", "layout");

/** Runs a change, and turns anything unexpected into a message that says nothing was saved. */
async function attempt(task: () => Promise<Result>): Promise<Result> {
  await requireAdmin();
  try {
    return await task();
  } catch (error) {
    if (error instanceof BookingProblem) { refresh(); return problem(error.message); }
    if (error instanceof z.ZodError) return problem(error.issues[0].message);
    console.error("Admin change failed", error);
    return problem("That was not saved. Try again in a moment.");
  }
}
const saveSettings = async (change: (s: SiteSettings) => Partial<SiteSettings>) => { await getRepository().updateSettings(change); publish(); };

// ---------- Sign in ----------

export async function signIn(_: Result | null, form: FormData): Promise<Result> {
  if (!(await adminReady())) return problem("The admin area has no password yet.");
  const who = visitor(await headers());
  const QUARTER = 15 * 60_000;
  // The second limit holds even when someone hides behind many addresses.
  if (limited(`sign-in:${who}`, 8, QUARTER) || limited("sign-in:everyone", 100, QUARTER)) return problem("Too many tries. Wait 15 minutes, then try again.");
  const password = form.get("password");
  if (typeof password !== "string" || !(await passwordMatches(password))) return problem("That password is not right.");
  await startSession();
  redirect("/admin");
}
export async function signOut() {
  await endSession();
  redirect("/admin/sign-in");
}

export async function savePassword(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const [now, next, again] = ["now", "next", "again"].map((k) => { const v = form.get(k); return typeof v === "string" ? v : ""; });
    if (limited("change-password", 10, 15 * 60_000)) return problem("Too many tries. Wait 15 minutes, then try again.");
    if (!(await passwordMatches(now))) return problem("Your current password is not right.");
    if (next.length < 10 || next.length > 200) return problem("Use at least 10 characters for the new password.");
    if (next !== again) return problem("The two new passwords do not match.");
    await changePassword(next);
    return done("Password changed. Every other device has been signed out.");
  });
}
export async function removeDemo(): Promise<Result> {
  return attempt(async () => { const n = await getRepository().removeDemo(); refresh(); return done(`${n} demo records removed.`); });
}

// ---------- Bookings ----------

const told = (name: string, delivery: Delivery | undefined, what: string) =>
  delivery === undefined ? done(what)
    : delivery === "sent" ? done(`${what} ${name} has been emailed.`)
      : delivery === "off" ? done(`${what} ${name} has NOT been told, because email is not set up. Send the message on WhatsApp below.`)
        : problem(`${what} But the email to ${name} failed. Send it again, or use WhatsApp below.`);

const WHAT: Record<TeamAction, string> = { confirm: "Confirmed.", agree: "Confirmed for the new time.", suggest: "New time suggested.", decline: "Request declined.", cancel: "Booking cancelled.", reopen: "Moved back to requests." };

export async function decideBooking(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const action = text(form, "action") as TeamAction;
    if (!Object.hasOwn(WHAT, action)) return problem("Choose what to do.");
    const message = text(form, "message").slice(0, 600);
    const delivery = await decide(text(form, "reference"), Number(text(form, "version")), action, message, action === "suggest" ? { location: text(form, "location"), date: text(form, "date"), time: text(form, "time") } : undefined);
    refresh();
    return told(text(form, "name") || "The guest", delivery, WHAT[action]);
  });
}
export async function sendAgain(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const delivery = await resend(text(form, "reference"), Number(text(form, "version")));
    refresh();
    return delivery === "sent" ? done("Email sent.") : problem(delivery === "off" ? "Email is not set up yet. See Set-up." : "The email did not go out. Check the email settings, or use WhatsApp.");
  });
}
export async function saveNote(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => { await getRepository().setNote(text(form, "reference"), text(form, "note").slice(0, 2000)); refresh(); return done("Note saved."); });
}
export async function deleteBooking(_: Result | null, form: FormData): Promise<Result> {
  await requireAdmin();
  const result = await attempt(async () => { await getRepository().remove(text(form, "reference")); refresh(); return done("Deleted."); });
  if (result.ok) redirect("/admin/bookings");
  return result;
}

// ---------- Messages ----------

export async function markMessage(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => { await getRepository().setMessageDone(text(form, "id"), text(form, "done") === "yes"); refresh(); return done("Saved."); });
}
export async function deleteMessage(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => { await getRepository().removeMessage(text(form, "id")); refresh(); return done("Message deleted."); });
}

// ---------- Beaches ----------

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date").refine((v) => !Number.isNaN(Date.parse(v)), "Choose a valid date");
const place = z.string().refine((v) => v === EVERYWHERE || !!getLocation(v), "Choose a beach");

export async function addClosure(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const from = day.parse(text(form, "from"));
    const c = z.object({ location: place, from: day, to: day, reason: z.string().max(60, "Keep the reason under 60 characters") }).parse({ location: text(form, "location"), from, to: text(form, "to") || from, reason: text(form, "reason") });
    if (c.to < c.from) return problem("The last day is before the first day.");
    if (c.to < todayInSriLanka()) return problem("Those days have already passed.");
    await saveSettings((s) => ({ closures: [...s.closures.filter((x) => x.to >= todayInSriLanka()), { id: randomUUID(), ...c }].toSorted((a, b) => a.from.localeCompare(b.from)) }));
    return done("Closed. Guests can no longer choose those days.");
  });
}
export async function removeClosure(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => { const id = text(form, "id"); await saveSettings((s) => ({ closures: s.closures.filter((c) => c.id !== id) })); return done("Open again."); });
}
export async function saveReport(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const r = z.object({ location: place.refine((v) => v !== EVERYWHERE, "Choose a beach"), call: z.enum(["good", "fair", "poor"], "Choose how it looks"), text: z.string().min(5, "Write what guests should know").max(90, "Keep it under 90 characters") }).parse({ location: text(form, "location"), call: text(form, "call"), text: text(form, "text") });
    const date = todayInSriLanka();
    await saveSettings((s) => ({ reports: [...s.reports.filter((x) => x.date === date && x.location !== r.location), { ...r, date, at: new Date().toISOString() }] }));
    return done(`Your call for ${getLocation(r.location)?.name} is live until midnight.`);
  });
}
export async function clearReport(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => { const location = text(form, "location"); await saveSettings((s) => ({ reports: s.reports.filter((r) => r.location !== location) })); return done("Back to the forecast."); });
}

// ---------- Website ----------

export async function savePrices(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const prices: Record<string, number> = {};
    for (const l of lessons) {
      const raw = text(form, l.slug);
      if (!raw) continue;
      if (!/^\d{1,4}$/.test(raw) || Number(raw) < 1) return problem(`Enter a whole number of dollars for ${l.name.toLowerCase()}, or leave it empty.`);
      prices[l.slug] = Number(raw);
    }
    await saveSettings(() => ({ prices }));
    return done("Prices are live on the website.");
  });
}

const link = (name: string, host: RegExp) => z.string().transform((v, ctx) => {
  if (!v) return null;
  try { const u = new URL(/^https?:/i.test(v) ? v : `https://${v}`); if (host.test(u.hostname) && u.pathname.length > 1) return `https://${u.hostname}${u.pathname}`; } catch {}
  ctx.addIssue({ code: "custom", message: `Paste the full address of your ${name} page` });
  return z.NEVER;
});
export async function saveContact(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const whatsapp = text(form, "whatsapp").replace(/\D/g, "").replace(/^00/, "");
    if (text(form, "whatsapp") && !/^[1-9]\d{7,14}$/.test(whatsapp)) return problem("Enter the WhatsApp number with its country code, like +94 77 123 4567.");
    const email = text(form, "email");
    if (email && !z.email().safeParse(email).success) return problem("Enter an email address like hello@example.com.");
    const handle = text(form, "instagram");
    const social = z.object({ instagram: link("Instagram", /(^|\.)instagram\.com$/i), facebook: link("Facebook", /(^|\.)facebook\.com$/i) }).parse({ instagram: /^@?[\w.]+$/.test(handle) && !handle.includes("instagram.com") ? `https://www.instagram.com/${handle.replace("@", "")}` : handle, facebook: text(form, "facebook") });
    await saveSettings(() => ({ contact: { whatsapp: whatsapp || null, email: email || null, address: text(form, "address").slice(0, 300) || null }, social }));
    return done("Contact details are live on the website.");
  });
}

const line = (what: string, max: number) => z.string().max(max, `${what}: use ${max} characters or fewer`);
export async function saveMember(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const m = z.object({ name: line("Name", 60).min(2, "Enter a name"), role: line("Role", 60).min(2, "Enter their role"), experience: line("Experience", 120), speciality: line("Speciality", 120), languages: line("Languages", 120), intro: line("Introduction", 400).min(10, "Write a sentence or two about them") })
      .parse(Object.fromEntries(["name", "role", "experience", "speciality", "languages", "intro"].map((k) => [k, text(form, k)])));
    const file = form.get("photo");
    let photo: string | null = null;
    if (file instanceof File && file.size > 0) {
      if (file.size > 700_000) return problem("That photo is too large. Choose another.");
      const data = Buffer.from(await file.arrayBuffer());
      const type = photoType(data);
      if (!type) return problem("Choose a photo in JPEG or WebP format.");
      photo = randomUUID();
      await getRepository().savePhoto(photo, { type, data });
    }
    const id = text(form, "id") || randomUUID();
    let old: string | null = null;
    await saveSettings((s) => {
      const existing = s.team.find((t) => t.id === id);
      old = photo && existing ? existing.photo : null;
      const member = { id, ...m, photo: photo ?? existing?.photo ?? null };
      return { team: existing ? s.team.map((t) => (t.id === id ? member : t)) : [...s.team, member] };
    });
    if (old) await getRepository().removePhoto(old);
    return done(`${m.name} is live on the website.`);
  });
}
export async function removeMember(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const id = text(form, "id");
    const photo = (await getSettings()).team.find((t) => t.id === id)?.photo;
    await saveSettings((s) => ({ team: s.team.filter((t) => t.id !== id) }));
    if (photo) await getRepository().removePhoto(photo);
    return done("Removed from the website.");
  });
}
export async function saveReview(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    if (form.get("real") !== "yes") return problem("Tick the box to say this is a real guest who agreed to it.");
    const r = z.object({ name: line("Name", 60).min(2, "Enter the guest's name"), country: line("Country", 60), lesson: z.string().refine((v) => lessons.some((l) => l.name === v), "Choose a lesson"), review: line("Review", 400).min(10, "Paste the review"), rating: z.coerce.number().int().min(1).max(5) })
      .parse(Object.fromEntries(["name", "country", "lesson", "review", "rating"].map((k) => [k, text(form, k)])));
    await saveSettings((s) => ({ reviews: [...s.reviews, { id: randomUUID(), ...r }] }));
    return done("The review is live on the homepage.");
  });
}
export async function removeReview(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => { const id = text(form, "id"); await saveSettings((s) => ({ reviews: s.reviews.filter((r) => r.id !== id) })); return done("Review removed."); });
}

export async function sendTestEmail(): Promise<Result> {
  return attempt(async () => {
    const { contact } = await getSettings();
    if (!mailReady()) return problem("Email is not set up yet.");
    if (!contact.email) return problem("Add your email address under Website first. The test goes there.");
    const result = await sendMail({ to: contact.email, subject: "Test from your surf website", text: "This is a test. Guest emails are working." });
    return result === "sent" ? done(`Sent to ${contact.email}. Check that it arrived, and that it is not in spam.`) : problem("The test failed. Check the email settings on your host.");
  });
}
