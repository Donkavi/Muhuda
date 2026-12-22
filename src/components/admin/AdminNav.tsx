"use client";
import { CalendarDays, ChartColumn, Ellipsis, Inbox, LogOut, Mail, SlidersHorizontal, SquarePen, Waves } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/admin/actions";
import { LogoMark } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", icon: ChartColumn },
  { href: "/admin/bookings", label: "Bookings", icon: Inbox },
  { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/beaches", label: "Beaches", icon: Waves },
  { href: "/admin/website", label: "Website", icon: SquarePen },
  { href: "/admin/setup", label: "Set-up", icon: SlidersHorizontal },
];

/** A side column on wide screens. On a phone: a bar at the bottom, within reach of a thumb. */
export function AdminNav({ waiting }: { waiting: { bookings: number; messages: number } }) {
  const path = usePathname();
  const [more, setMore] = useState(false);
  const here = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));
  const count = (label: string) => (label === "Bookings" ? waiting.bookings : label === "Messages" ? waiting.messages : 0);
  const badge = (n: number) => n > 0 && <span className="rounded-full bg-sunset px-2 text-base leading-6 font-bold text-ocean">{n}<span className="sr-only"> waiting</span></span>;
  const tab = "relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-[0.9375rem] font-bold";
  const utility = "flex min-h-12 items-center gap-3 rounded-sm px-3 font-semibold hover:bg-foam/10";

  return (
    <>

      <div className="hidden bg-ocean text-foam lg:block">
        <div className="sticky top-0 flex h-svh flex-col gap-8 overflow-y-auto p-5">
          <Link href="/admin" className="flex items-center gap-2.5 px-3 pt-2 text-xl font-bold"><LogoMark className="h-9" />Muhuda admin</Link>
          <nav aria-label="Admin">
            <ul className="grid gap-1">
              {items.map(({ href, label, icon: Icon }) => (
                <li key={href}><Link href={href} aria-current={here(href) ? "page" : undefined} className={cn("flex min-h-13 items-center gap-3 rounded-sm px-3 text-lg font-bold", here(href) ? "bg-foam text-ocean" : "hover:bg-foam/10")}><Icon aria-hidden className="size-6" /><span className="flex-1">{label}</span>{badge(count(label))}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-1">
            <a href="/" target="_blank" rel="noopener" className={utility}>View website<span className="sr-only"> (opens in a new tab)</span></a>
            <form action={signOut}><button className={cn(utility, "w-full")}><LogOut aria-hidden className="size-5" />Sign out</button></form>
          </div>
        </div>
      </div>

      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 bg-ocean pb-[env(safe-area-inset-bottom)] text-foam lg:hidden">
        {more && (
          <ul id="admin-more" className="absolute inset-x-0 bottom-full grid gap-1 border-b border-foam/25 bg-ocean p-3">
            {items.slice(4).map(({ href, label, icon: Icon }) => <li key={href}><Link href={href} onClick={() => setMore(false)} aria-current={here(href) ? "page" : undefined} className={cn("flex min-h-13 items-center gap-3 rounded-sm px-3 text-lg font-bold", here(href) && "bg-foam text-ocean")}><Icon aria-hidden className="size-6" />{label}</Link></li>)}
          </ul>
        )}
        <ul className="grid grid-cols-5">
          {items.slice(0, 4).map(({ href, label, icon: Icon }) => (
            <li key={href}><Link href={href} onClick={() => setMore(false)} aria-current={here(href) ? "page" : undefined} className={cn(tab, here(href) && "bg-foam text-ocean")}><Icon aria-hidden className="size-6" />{label}<span className="absolute top-1 left-1/2 ml-2">{badge(count(label))}</span></Link></li>
          ))}
          <li><button type="button" aria-expanded={more} aria-controls="admin-more" onClick={() => setMore((m) => !m)} onKeyDown={(e) => { if (e.key === "Escape") setMore(false); }} className={cn(tab, "w-full", items.slice(4).some((i) => here(i.href)) && "bg-foam text-ocean")}><Ellipsis aria-hidden className="size-6" />More</button></li>
        </ul>
      </nav>
    </>
  );
}
