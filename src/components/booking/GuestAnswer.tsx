"use client";
import { useState } from "react";
import { answer } from "@/app/(site)/my-booking/actions";
import { ActionForm, SaveButton, SureButton } from "@/components/admin/ActionForm";
import { buttonLook } from "@/components/admin/ui";
import { inputClass } from "./Field";

/** Stays on the page through every change, so the guest always sees what their click did. */
export function GuestAnswer({ token, version, offered, canCancel, confirmed }: { token: string; version: number; offered: boolean; canCancel: boolean; confirmed: boolean }) {
  const [refusing, setRefusing] = useState(false);
  return (
    <ActionForm action={answer} onDone={() => setRefusing(false)} className="mt-8">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="version" value={version} />
      {offered && !refusing && <div className="flex flex-wrap gap-3"><SaveButton answer="accept" className="min-h-13 bg-sunset px-7 text-ocean hover:text-paper">Yes, book this time</SaveButton><button type="button" onClick={() => setRefusing(true)} className={buttonLook("quiet", "min-h-13 px-6")}>That doesn’t work for me</button></div>}
      {offered && refusing && (
        <div className="max-w-[36rem]">
          <label htmlFor="message" className="block text-lg font-bold text-ink">Which days or times would suit you? <span className="font-normal">(optional)</span></label>
          <textarea id="message" name="message" rows={3} maxLength={600} autoFocus className={`${inputClass} mt-2`} />
          <div className="mt-4 flex flex-wrap gap-3"><SaveButton busy="Sending" answer="refuse">Send to the team</SaveButton><button type="button" onClick={() => setRefusing(false)} className={buttonLook("quiet")}>Back</button></div>
        </div>
      )}
      {canCancel && !refusing && <div className="mt-8 border-t-2 border-ink/15 pt-6"><SureButton answer="cancel" question="Cancel this booking? This can’t be undone." yes="Yes, cancel">{confirmed ? "Cancel my lesson" : "Cancel my request"}</SureButton></div>}
    </ActionForm>
  );
}
