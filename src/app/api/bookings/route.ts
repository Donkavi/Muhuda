import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/bookings/schema";
import { BookingProblem, requestBooking } from "@/lib/bookings/service";
import { todayInSriLanka } from "@/lib/utils";
import { tooMany } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (tooMany(request, "booking")) return NextResponse.json({ error: "Too many requests. Wait a minute, then try again." }, { status: 429 });

  const parsed = bookingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Some details need another look.", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ error: "The request could not be sent." }, { status: 400 });
  if (parsed.data.date <= todayInSriLanka()) return NextResponse.json({ error: "Choose a date from tomorrow onwards.", issues: [{ path: "date", message: "Choose a date from tomorrow onwards" }] }, { status: 400 });

  try {
    const { reference, status, estimate, token } = await requestBooking(parsed.data);
    return NextResponse.json({ reference, status, estimate, token }, { status: 201 });
  } catch (error) {
    if (error instanceof BookingProblem) return NextResponse.json({ error: `${error.message}.`, issues: error.field ? [{ path: error.field, message: error.message }] : [] }, { status: 400 });
    console.error("Booking request could not be saved", error);
    return NextResponse.json({ error: "Your request was not saved. Try again in a moment, or message us on WhatsApp." }, { status: 503 });
  }
}
