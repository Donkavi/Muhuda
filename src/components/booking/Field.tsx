import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-sm border-2 border-ocean/30 bg-white px-4 py-3 text-lg text-char transition-colors placeholder:text-char/60 hover:border-ocean/60 focus:border-teal focus:outline-none focus-visible:ring-3 focus-visible:ring-teal/30 aria-invalid:border-[#b3401f]";

export function ErrorText({ id, children }: { id?: string; children?: ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-2 flex items-start gap-2 text-base font-semibold text-[#a3370f] empty:hidden">
      {children && <><AlertCircle aria-hidden className="mt-0.5 size-5 shrink-0" />{children}</>}
    </p>
  );
}

/** Label, control and error, wired together for screen readers. */
export function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: (aria: { id: string; "aria-invalid": boolean; "aria-describedby": string }) => ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-lg font-bold text-ocean">{label}</label>
      {hint && <p id={`${id}-hint`} className="text-base">{hint}</p>}
      <div className="mt-2">{children({ id, "aria-invalid": !!error, "aria-describedby": [hint && `${id}-hint`, `${id}-error`].filter(Boolean).join(" ") })}</div>
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </div>
  );
}
