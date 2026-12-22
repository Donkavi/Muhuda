import { removeMember, removeReview, saveContact, saveMember, savePrices, saveReview } from "@/app/admin/actions";
import { ActionForm, SaveButton, SureButton } from "@/components/admin/ActionForm";
import { Fold } from "@/components/admin/Fold";
import { PhotoField } from "@/components/admin/PhotoField";
import { labelClass, PageTitle, Panel } from "@/components/admin/ui";
import { inputClass } from "@/components/booking/Field";
import { lessons } from "@/data/lessons";
import { requireAdmin } from "@/lib/admin/session";
import { getSettings } from "@/lib/settings/server";
import { cn } from "@/lib/utils";
import type { TeamMember } from "@/types";

export const metadata = { title: "Website" };

const input = cn(inputClass, "mt-1.5");

export default async function WebsitePage() {
  await requireAdmin();
  const { prices, contact, social, team, reviews } = await getSettings();
  return (
    <>
      <PageTitle note="Changes show on the website as soon as you save.">Website</PageTitle>

      <Panel id="prices" title="Prices" note="US dollars for each person. Leave a box empty to keep showing a price that is marked as a sample.">
        <ActionForm action={savePrices} className="max-w-[36rem]">
          <div className="mb-6 border-t-2 border-ink/15">
            {lessons.map((l) => (
              <div key={l.slug} className="flex items-center justify-between gap-4 border-b-2 border-ink/15 py-2.5">
                <label htmlFor={`p-${l.slug}`}><strong className="block text-lg leading-snug text-ink">{l.name}</strong>{prices[l.slug] === undefined && <span className="block text-base">Now showing a sample, ${l.price.amount}</span>}</label>
                <span className="flex items-center gap-2 text-lg font-bold text-ink"><span aria-hidden>$</span><input id={`p-${l.slug}`} name={l.slug} inputMode="numeric" pattern="[0-9]{1,4}" title="A whole number of dollars" defaultValue={prices[l.slug] ?? ""} className={cn(inputClass, "w-24")} /></span>
              </div>
            ))}
          </div>
          <SaveButton>Save prices</SaveButton>
        </ActionForm>
      </Panel>

      <Panel id="contact" title="Contact details" note="Anything left empty shows as “to be added” on the website.">
        <ActionForm action={saveContact} className="grid max-w-[44rem] gap-5 sm:grid-cols-2">
          <div><label htmlFor="whatsapp" className={labelClass}>WhatsApp number</label><input id="whatsapp" name="whatsapp" type="tel" defaultValue={contact.whatsapp ? `+${contact.whatsapp}` : ""} placeholder="+94 7X XXX XXXX" className={input} /></div>
          <div><label htmlFor="email" className={labelClass}>Email</label><input id="email" name="email" type="email" defaultValue={contact.email ?? ""} className={input} /></div>
          <div><label htmlFor="instagram" className={labelClass}>Instagram name or link</label><input id="instagram" name="instagram" defaultValue={social.instagram ?? ""} className={input} /></div>
          <div><label htmlFor="facebook" className={labelClass}>Facebook page link</label><input id="facebook" name="facebook" defaultValue={social.facebook ?? ""} className={input} /></div>
          <div className="sm:col-span-2"><label htmlFor="address" className={labelClass}>Address</label><textarea id="address" name="address" rows={3} maxLength={300} defaultValue={contact.address ?? ""} className={input} /></div>
          <div className="sm:col-span-2"><SaveButton>Save contact details</SaveButton></div>
        </ActionForm>
      </Panel>

      <Panel id="team" title="Instructors" note={team.length ? "The first three also appear on the homepage." : "The website shows placeholders until you add the first person."}>
        {team.length > 0 && (
          <ul className="mb-6 border-t-2 border-ink/15">
            {team.map((m) => (
              <li key={m.id} className="border-b-2 border-ink/15 py-2">
                <details><summary className="flex min-h-12 cursor-pointer items-center text-lg"><span><strong className="text-ink">{m.name}</strong>, {m.role}</span></summary><MemberForm member={m} />
                  <ActionForm action={removeMember} className="pb-4"><input type="hidden" name="id" value={m.id} /><SureButton question={`Remove ${m.name} from the website?`} yes="Remove">Remove</SureButton></ActionForm>
                </details>
              </li>
            ))}
          </ul>
        )}
        <Fold label="Add an instructor" startOpen={!team.length}><MemberForm /></Fold>
      </Panel>

      <Panel id="reviews" title="Guest reviews" note={reviews.length ? undefined : "The homepage shows samples until you add the first real review."}>
        {reviews.length > 0 && (
          <ul className="mb-6 border-t-2 border-ink/15">
            {reviews.map((r) => <li key={r.id} className="border-b-2 border-ink/15 py-4"><p className="max-w-[65ch] break-words">“{r.review}”</p><p className="mt-1 mb-3 font-bold text-ink">{[r.name, r.country].filter(Boolean).join(", ")}, {r.rating} out of 5</p><ActionForm action={removeReview}><input type="hidden" name="id" value={r.id} /><SureButton question="Remove this review?" yes="Remove">Remove</SureButton></ActionForm></li>)}
          </ul>
        )}
        <Fold label="Add a review" startOpen={!reviews.length}>
          <ActionForm action={saveReview} clearWhenDone className="grid max-w-[44rem] gap-5 pt-3 sm:grid-cols-2">
            <div><label htmlFor="r-name" className={labelClass}>Guest’s name</label><input id="r-name" name="name" required minLength={2} maxLength={60} className={input} /></div>
            <div><label htmlFor="r-country" className={labelClass}>Country <span className="font-normal">(optional)</span></label><input id="r-country" name="country" maxLength={60} className={input} /></div>
            <div><label htmlFor="r-lesson" className={labelClass}>Lesson</label><select id="r-lesson" name="lesson" className={input}>{lessons.map((l) => <option key={l.slug}>{l.name}</option>)}</select></div>
            <div><label htmlFor="r-rating" className={labelClass}>Stars they gave</label><select id="r-rating" name="rating" className={input}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></div>
            <div className="sm:col-span-2"><label htmlFor="r-review" className={labelClass}>What they wrote</label><textarea id="r-review" name="review" rows={4} required minLength={10} maxLength={400} className={input} /></div>
            <label className="flex items-start gap-3 sm:col-span-2"><input type="checkbox" name="real" value="yes" required className="mt-1 size-6 shrink-0 accent-accent" />A real guest wrote this and agreed to have it on the website.</label>
            <div className="sm:col-span-2"><SaveButton>Add review</SaveButton></div>
          </ActionForm>
        </Fold>
      </Panel>
    </>
  );
}

function MemberForm({ member }: { member?: TeamMember }) {
  const k = member?.id ?? "new";
  const field = (name: keyof TeamMember & string, label: string, hint: string, max: number, required = false) => <div><label htmlFor={`${name}-${k}`} className={labelClass}>{label}{!required && <span className="font-normal"> (optional)</span>}</label><input id={`${name}-${k}`} name={name} required={required} maxLength={max} defaultValue={member?.[name] ?? ""} placeholder={hint} className={input} /></div>;
  return (
    <ActionForm action={saveMember} clearWhenDone={!member} className="grid max-w-[44rem] gap-5 pt-3 pb-5 sm:grid-cols-2">
      {member && <input type="hidden" name="id" value={member.id} />}
      <div className="sm:col-span-2"><PhotoField id={`photo-${k}`} current={member?.photo ?? null} /></div>
      {field("name", "Name", "", 60, true)}
      {field("role", "Role", "Lead instructor", 60, true)}
      {field("experience", "Experience", "12 years teaching", 120)}
      {field("speciality", "Speciality", "First-time surfers", 120)}
      {field("languages", "Languages", "Sinhala, English", 120)}
      <div className="sm:col-span-2"><label htmlFor={`intro-${k}`} className={labelClass}>Introduction</label><textarea id={`intro-${k}`} name="intro" rows={3} required minLength={10} maxLength={400} defaultValue={member?.intro} className={input} /></div>
      <div className="sm:col-span-2"><SaveButton>{member ? "Save changes" : "Add to the website"}</SaveButton></div>
    </ActionForm>
  );
}
