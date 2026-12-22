"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/Logo";

/** Every page arrives behind a sheet of water that drains upward. CSS only, so it never waits for scripts. */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <div key={`curtain-${pathname}`} aria-hidden="true" className="curtain pointer-events-none fixed inset-x-0 top-0 z-[70] h-dvh bg-ocean text-foam">
        <div className="grid h-full place-items-center"><LogoMark className="curtain-mark h-16" /></div>
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 top-full -mt-px h-[14vh] w-full text-ocean" fill="currentColor">
          <path d="M0 0H1440V40C1260 120 1080 110 900 62S540 6 360 60 90 100 0 70Z" />
        </svg>
      </div>
      <main id="main" key={pathname} className="page-enter">{children}</main>
    </>
  );
}
