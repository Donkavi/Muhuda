import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-sunset text-ocean [--fill:#fff]",
  ocean: "bg-ink text-paper [--fill:var(--color-accent)]",
  light: "bg-foam text-ocean [--fill:var(--color-sunset)]",
  outline: "text-current ring-2 ring-inset ring-current [--fill:var(--color-teal)] hover:text-foam hover:ring-teal focus-visible:text-foam",
};
export type ButtonVariant = keyof typeof variants;

const styles = (variant: ButtonVariant, className?: string) =>
  cn(
    "btn inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full px-7 py-3 text-center text-[1.0625rem] leading-tight font-bold transition-[color,box-shadow,scale] duration-300 disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    className,
  );

type Shared = { variant?: ButtonVariant; className?: string; children: ReactNode };

export function ButtonLink({ variant = "primary", className, href, children, ...rest }: Shared & ComponentProps<typeof Link>) {
  return (
    <Link href={href} className={styles(variant, className)} {...rest}>
      {children}
    </Link>
  );
}

export function ButtonAnchor({ variant = "primary", className, children, ...rest }: Shared & ComponentProps<"a">) {
  return (
    <a className={styles(variant, className)} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function Button({ variant = "primary", className, children, type = "button", ...rest }: Shared & ComponentProps<"button">) {
  return (
    <button type={type} className={styles(variant, className)} {...rest}>
      {children}
    </button>
  );
}
