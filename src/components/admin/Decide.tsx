"use client";
import { useState } from "react";
import { decideBooking } from "@/app/admin/actions";
import { DatePicker } from "@/components/booking/DatePicker";
import { inputClass } from "@/components/booking/Field";
import { getLocation, locations } from "@/data/locations";
import { letter, type LetterKind } from "@/lib/bookings/letters";
import { TIME_SLOTS } from "@/lib/bookings/schema";
import type { TeamAction } from "@/lib/bookings/service";
import { closureOn } from "@/lib/settings/shared";
import { cn, todayInSriLanka } from "@/lib/utils";
import type { BookingRecord, Closure } from "@/types";
import { ActionForm, SaveButton } from "./ActionForm";
import { labelClass } from "./ui";

const KIND: Record<TeamAction, LetterKind | null> = { confirm: "confirmed", agree: "confirmed", suggest: "suggested", decline: "declined", cancel: "cancelled", reopen: null };
const DO: Record<TeamAction, string> = { confirm: "Confirm", agree: "Confirm the new time", suggest: "Suggest this time", decline: "Decline", cancel: "Cancel the booking", reopen: "Reopen" };

/** Pick an answer, see the exact words the guest will get, then send. */
export function Decide({ booking: b, actions, closures, link, mail }: { booking: BookingRecord; actions: TeamAction[]; closures: Closure[]; link: string; mail: boolean }) {
  const [choice, setChoice] = useState<TeamAction | "">("");
  const [message, setMessage] = useState("");
  const [offer, setOffer] = useState({ location: b.location, date: "", time: b.time });
  const action = choice && actions.includes(choice) ? choice : "";
  const label: Record<TeamAction, string> = { confirm: b.status === "suggested" ? "Confirm the first date" : "Confirm", agree: "They said yes", suggest: b.status === "requested" ? "Suggest another time" : "Suggest a different time", decline: "Decline", cancel: "Cancel", reopen: "Reopen this request" };
  const first = b.name.split(" ")[0];
  const kind = action && KIND[action];
  const ready = action !== "suggest" || !!offer.date;
  const place = getLocation(offer.location)!;
  const words = kind && ready ? letter(kind, action === "agree" && b.suggestion ? { ...b, ...b.suggestion } : b, link, message, action === "suggest" ? offer : null) : null;

  return (
    <ActionForm action={decideBooking} onDone={() => { setChoice(""); setMessage(""); setOffer({ location: b.location, date: "", time: b.time }); }}>
      <input type="hidden" name="reference" value={b.reference} />
      <input type="hidden" name="version" value={b.version} />
      <input type="hidden" name="name" value={first} />
      <input type="hidden" name="action" value={action} />
      <div role="group" aria-label="Your answer" className="flex flex-wrap gap-2.5">
        {actions.map((a) => <button key={a} type="button" aria-pressed={action === a} onClick={() => setChoice(a)} className={cn("min-h-12 rounded-full px-5 py-2 leading-tight font-bold transition-colors", action === a ? "bg-ink text-paper" : !action && a === (b.status === "suggested" ? "agree" : "confirm") ? "bg-sunset text-ocean hover:bg-ink hover:text-paper" : "text-ink ring-2 ring-inset ring-ink/25 hover:ring-ink")}>{label[a]}</button>)}
      </div>

      {action && (
        <div className="mt-6 grid gap-5">
          {action === "suggest" && (
            <>
              <DatePicker value={offer.date} from={todayInSriLanka()} month={Number(b.date.slice(5, 7))} seasonMonths={place.seasonMonths} closedReason={(d) => closureOn(closures, offer.location, d)?.reason} onChange={(date) => setOffer((o) => ({ ...o, date }))} />
              <input type="hidden" name="date" value={offer.date} />
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label htmlFor="offer-time" className={labelClass}>Time</label><select id="offer-time" name="time" value={offer.time} onChange={(e) => setOffer((o) => ({ ...o, time: e.target.value }))} className={cn(inputClass, "mt-1.5")}>{TIME_SLOTS.map((t) => <option key={t.value} value={t.value}>{t.label}, {t.detail}</option>)}</select></div>
                <div><label htmlFor="offer-place" className={labelClass}>Beach</label><select id="offer-place" name="location" value={offer.location} onChange={(e) => { const location = e.target.value; setOffer((o) => ({ ...o, location, date: closureOn(closures, location, o.date) ? "" : o.date })); }} className={cn(inputClass, "mt-1.5")}>{locations.filter((l) => l.lessons.includes(b.lesson)).map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}</select></div>
              </div>
            </>
          )}
          {kind && <div><label htmlFor="message" className={labelClass}>Add a message <span className="font-normal">(optional)</span></label><textarea id="message" name="message" rows={3} maxLength={600} value={message} onChange={(e) => setMessage(e.target.value)} className={cn(inputClass, "mt-1.5")} placeholder={action === "confirm" ? "For example, where to meet" : "For example, why"} /></div>}
          {words && <figure className="border-l-4 border-sunset bg-card px-5 py-4"><figcaption className="font-bold text-ink">{mail ? `${first} will get this email` : `The message for ${first}`}</figcaption><p className="mt-2 text-base break-words whitespace-pre-line">{words.text}</p></figure>}
          {action === "reopen" && <p>It goes back to “To answer”. {first} is not told.</p>}
          {!ready ? <p className="font-bold text-ink">Choose a day to suggest.</p> : <div><SaveButton busy={kind && mail ? "Sending" : "Saving"}>{DO[action]}{kind && mail ? ` and email ${first}` : ""}</SaveButton></div>}
          {kind && !mail && <p className="text-base">Email is not set up, so {first} won&rsquo;t be told by itself. After saving, a WhatsApp button appears with this message ready.</p>}
        </div>
      )}
    </ActionForm>
  );
}
