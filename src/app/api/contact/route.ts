import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getRepository } from "@/lib/bookings/repository";
import { contactSchema } from "@/lib/bookings/schema";
import { tooMany } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (tooMany(request, "contact")) return NextResponse.json({ error: "Too many messages. Wait a minute, then try again." }, { status: 429 });
  const parsed = contactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || parsed.data.website) return NextResponse.json({ error: "Check the form and try again." }, { status: 400 });
  try {
    const { name, email, message } = parsed.data;
    await getRepository().saveMessage({ id: randomUUID(), done: false, name, email, message, createdAt: new Date().toISOString() });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Contact message could not be saved", error);
    return NextResponse.json({ error: "Your message was not saved. Try again in a moment, or use WhatsApp." }, { status: 503 });
  }
}
