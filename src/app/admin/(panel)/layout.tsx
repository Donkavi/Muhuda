import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/session";
import { getRepository } from "@/lib/bookings/repository";
import { listBookings } from "@/lib/bookings/service";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Muhuda admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const repo = getRepository();
  const [bookings, messages] = await Promise.all([listBookings(), repo.listMessages()]);
  return (
    <div className="min-h-svh text-[1.0625rem] lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:bg-paper focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <AdminNav waiting={{ bookings: bookings.filter((b) => b.status === "requested").length, messages: messages.filter((m) => !m.done).length }} />
      <main id="main" className="px-5 pt-7 pb-28 sm:px-8 lg:px-12 lg:pt-11 lg:pb-16"><div className="mx-auto max-w-[68rem]">{children}</div></main>
    </div>
  );
}
