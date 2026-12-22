"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import type { Result } from "@/app/admin/actions";
import { BookingProblem, guestReply, type GuestAction } from "@/lib/bookings/service";
import { limited, visitor } from "@/lib/rate-limit";

const SAID: Record<GuestAction, string> = { accept: "Your lesson is confirmed.", refuse: "Thanks for telling us. We’ll suggest something else.", cancel: "Your booking is cancelled." };

/** Whoever holds the private link may answer for the booking. */
export async function answer(_: Result | null, form: FormData): Promise<Result> {
  const text = (k: string) => { const v = form.get(k); return typeof v === "string" ? v : ""; };
  const reply = (ok: boolean, message: string): Result => ({ ok, message, at: Date.now() });
  if (limited(`my-booking:${visitor(await headers())}`, 20, 60_000)) return reply(false, "Too many tries. Wait a minute, then try again.");
  const action = text("action") as GuestAction;
  if (!Object.hasOwn(SAID, action)) return reply(false, "Choose an answer.");
  try {
    await guestReply(text("token"), Number(text("version")), action, text("message").slice(0, 600));
    revalidatePath("/my-booking/[token]", "page");
    revalidatePath("/admin", "layout");
    return reply(true, SAID[action]);
  } catch (error) {
    if (error instanceof BookingProblem) { revalidatePath("/my-booking/[token]", "page"); return reply(false, error.message); }
    console.error("Guest reply failed", error);
    return reply(false, "That was not saved. Try again in a moment.");
  }
}
