"use client";
import { unstable_rethrow } from "next/navigation";
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Result } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { buttonLook, type ButtonLook } from "./ui";

type Action = (previous: Result | null, form: FormData) => Promise<Result>;
const Pending = createContext(false);

/** A form that saves without leaving the page, keeps what was typed if saving fails, and says what happened. */
export function ActionForm({ action, children, className, clearWhenDone = false, onDone }: { action: Action; children: ReactNode; className?: string; clearWhenDone?: boolean; onDone?: () => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [result, send, pending] = useActionState<Result | null, FormData>(async (previous, data) => {
    let next: Result;
    try {
      next = await action(previous, data);
    } catch (error) {
      unstable_rethrow(error);
      next = { ok: false, message: "We could not reach the site. Check your connection, then try again.", at: Date.now() };
    }
    if (next?.ok) onDone?.();
    return next;
  }, null);
  useEffect(() => { if (result?.ok && clearWhenDone) form.current?.reset(); }, [result, clearWhenDone]);

  return (
    <form ref={form} aria-busy={pending} className={className} onSubmit={(e) => {
      e.preventDefault();
      if (pending) return;
      const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      startTransition(() => send(data));
    }}>
      <Pending.Provider value={pending}>{children}</Pending.Provider>
      <p role="status" className={cn("mt-3 border-l-4 pl-3 font-bold empty:hidden", result?.ok ? "border-accent text-accent" : "border-danger text-danger")}>{!pending && result?.message}</p>
    </form>
  );
}

/** `answer` is sent along as the form's "action" when this button is the one pressed. */
export function SaveButton({ children, busy = "Saving", look, className, answer }: { children: ReactNode; busy?: string; look?: ButtonLook; className?: string; answer?: string }) {
  const pending = useContext(Pending);
  return <button type="submit" name={answer && "action"} value={answer} aria-disabled={pending} className={buttonLook(look, cn(pending && "opacity-60", className))}>{pending ? busy : children}</button>;
}

/** Asks once more before something that cannot be undone. Must sit inside an ActionForm. */
export function SureButton({ children, question, yes, className, answer }: { children: ReactNode; question: string; yes: string; className?: string; answer?: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button type="button" onClick={() => setAsking(true)} className={buttonLook("quiet", className)}>{children}</button>;
  return (
    <span role="group" aria-label={question} className="flex flex-wrap items-center gap-3">
      <span className="font-bold">{question}</span>
      <SaveButton look="danger" answer={answer}>{yes}</SaveButton>
      <button type="button" autoFocus onClick={() => setAsking(false)} className={buttonLook("quiet")}>Keep it</button>
    </span>
  );
}
