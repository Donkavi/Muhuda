"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Waterline } from "@/components/ui/Waterline";
import { mainNav } from "@/data/site";

export function MobileMenu({ isActive }: { isActive: (href: string) => boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onChange = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="-mr-2 grid size-12 place-items-center rounded-full lg:hidden" aria-label="Open menu">
        <Menu className="size-7" aria-hidden />
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                className="fixed inset-0 z-[60] flex h-dvh flex-col overflow-y-auto bg-ocean text-foam"
                initial={{ y: "-102%" }}
                animate={{ y: 0 }}
                exit={{ y: "-102%" }}
                transition={{ duration: 0.65, ease: [0.7, 0, 0.2, 1] }}
              >
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <div className="wrap flex items-center justify-between py-5">
                  <Link href="/" onClick={close} aria-label="Home"><Logo /></Link>
                  <Dialog.Close className="-mr-2 grid size-12 place-items-center rounded-full" aria-label="Close menu">
                    <X className="size-7" aria-hidden />
                  </Dialog.Close>
                </div>
                <nav aria-label="Mobile" className="wrap flex flex-1 flex-col justify-center py-6">
                  <ul>
                    {mainNav.map((item, i) => (
                      <motion.li key={item.href} initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.6, ease: [0.22, 0.8, 0.24, 1] }}>
                        <Link
                          href={item.href}
                          onClick={close}
                          aria-current={isActive(item.href) ? "page" : undefined}
                          className="display block py-2 text-[clamp(2.3rem,11.5vw,4.5rem)] uppercase transition-[font-stretch,color] duration-500 [font-stretch:72%] hover:[font-stretch:110%] aria-[current=page]:text-sunset aria-[current=page]:[font-stretch:110%]"
                        >
                          {item.label}
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                </nav>
                <div className="relative bg-ocean">
                  <div className="wrap relative z-10 pt-4 pb-24">
                    <ButtonLink href="/booking" onClick={close} className="w-full">Book now</ButtonLink>
                  </div>
                  <Waterline className="text-teal" />
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
