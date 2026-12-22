import { getRepository } from "@/lib/bookings/repository";

/** Portraits uploaded by the team. Each upload gets a new id, so a picture can be cached for good. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const photo = /^[0-9a-f-]{36}$/.test(id) ? await getRepository().getPhoto(id) : null;
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo.data), { headers: { "Content-Type": photo.type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
