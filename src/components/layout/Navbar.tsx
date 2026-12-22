"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { SkyButton } from "@/components/shore/SkyButton";
import { SoundButton } from "@/components/shore/SoundButton";
import { ButtonLink } from "@/components/ui/Button";
import { mainNav, site } from "@/data/site";
import { cn } from "@/lib/utils";
import { MobileMenu } from "./MobileMenu";

/** Pages that open on a light background instead of a photograph. */
const LIGHT_PAGES = ["/booking", "/my-booking", "/find-my-wave", "/pop-up-trainer", "/contact", "/credits"];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || LIGHT_PAGES.some((p) => pathname.startsWith(p));
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow] duration-500", solid ? "bg-paper text-ink shadow-[0_1px_0_color-mix(in_srgb,var(--color-ink)_16%,transparent)]" : "bg-transparent text-foam")}>
      <div className={cn("wrap flex items-center justify-between gap-6 transition-[padding] duration-500", scrolled ? "py-3" : "py-5")}>
        <Link href="/" aria-label={`${site.fullName}, home`} className="-m-2 p-2">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={cn("wave-link text-[1.0625rem] font-semibold whitespace-nowrap", item.href === "/" && "max-xl:hidden")}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <SoundButton className="max-[22.4rem]:hidden" />
          <SkyButton className="max-[22.4rem]:hidden" />
          <ButtonLink href="/booking" className="ml-2 hidden min-h-11 px-6 py-2 sm:inline-flex">Book now</ButtonLink>
          <MobileMenu isActive={isActive} />
        </div>
      </div>
    </header>
  );
}
