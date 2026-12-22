import { Check, CircleAlert } from "lucide-react";
import Link from "next/link";
import { removeDemo, savePassword, sendTestEmail, signOut } from "@/app/admin/actions";
import { ActionForm, SaveButton, SureButton } from "@/components/admin/ActionForm";
import { buttonLook, labelClass, linkClass, PageTitle, Panel } from "@/components/admin/ui";
import { inputClass } from "@/components/booking/Field";
import { lessons } from "@/data/lessons";
import { site } from "@/data/site";
import { requireAdmin } from "@/lib/admin/session";
import { listBookings } from "@/lib/bookings/service";
import { mailReady } from "@/lib/mailer";
import { getSettings } from "@/lib/settings/server";
import { forecastMode } from "@/lib/surf/forecast";

export const metadata = { title: "Set-up" };

function Row({ ok, title, children }: { ok: boolean; title: string; children: React.ReactNode }) {
  return <li className="flex gap-4 border-b-2 border-ink/15 py-5">{ok ? <Check aria-hidden className="mt-0.5 size-7 shrink-0 text-accent" /> : <CircleAlert aria-hidden className="mt-0.5 size-7 shrink-0 text-danger" />}<div className="min-w-0 max-w-[62ch]"><h3 className="text-xl font-bold text-ink">{title}<span className="sr-only">{ok ? ", ready" : ", needs attention"}</span></h3><div className="mt-1 break-words">{children}</div></div></li>;
}
const Env = ({ children }: { children: string }) => <code className="bg-sand px-1.5 py-0.5 text-base break-all">{children}</code>;

export default async function SetupPage() {
  await requireAdmin();
  const s = await getSettings();
  const demo = (await listBookings()).filter((b) => b.demo).length;
  const mail = mailReady();
  const db = !!process.env.MONGODB_URI;
  const local = ["localhost", "127.0.0.1"].includes(new URL(site.url).hostname);
  const forecast = forecastMode();
  const samples = [
    { done: lessons.every((l) => s.prices[l.slug] !== undefined), text: "Real prices", id: "prices" },
    { done: !!s.contact.whatsapp && !!s.contact.email, text: "WhatsApp number and email", id: "contact" },
    { done: s.team.length > 0, text: "Your real instructors", id: "team" },
    { done: s.reviews.length > 0, text: "Real guest reviews", id: "reviews" },
  ];

  return (
    <>
      <PageTitle note="What the website still needs before real guests use it.">Set-up</PageTitle>
      <Panel title="Content">
        <ul className="grid gap-3">{samples.map((x) => <li key={x.id} className="flex items-center gap-3 text-lg">{x.done ? <Check aria-hidden className="size-6 text-accent" /> : <CircleAlert aria-hidden className="size-6 text-danger" />}<Link href={`/admin/website#${x.id}`} className={linkClass}>{x.text}</Link><span>{x.done ? "added" : "still missing"}</span></li>)}</ul>
      </Panel>
      <Panel title="Services" note="These are settings on the computer or web host that runs the site. Whoever looks after your hosting can add them.">
        <ul className="border-t-2 border-ink/15">
          <Row ok={mail} title="Emails to guests">
            {mail ? <><p>Guests are emailed when you confirm, suggest, decline or cancel.</p><ActionForm action={sendTestEmail} className="mt-4"><SaveButton look="quiet" busy="Sending">Send a test to {s.contact.email ?? "your email"}</SaveButton></ActionForm></> : <p>Guests are not told by themselves yet. Add <Env>SMTP_HOST</Env>, <Env>SMTP_USER</Env>, <Env>SMTP_PASSWORD</Env> and <Env>MAIL_FROM</Env> from your email provider. Until then you can send each answer on WhatsApp.</p>}
          </Row>
          <Row ok={db} title="Booking storage">{db ? <p>Bookings are kept in your database.</p> : <p>Bookings are saved in files on this computer. That is fine for trying things out, but most web hosts wipe files when the site restarts. Add <Env>MONGODB_URI</Env> before going live.</p>}</Row>
          <Row ok={forecast === "paid"} title="Surf forecast">{forecast === "paid" ? <p>Running on your paid key.</p> : <p>{forecast === "trial" ? "Running on the free test service, which is not allowed for a business. " : "Switched off on the website. "}Get a key from <a href="https://open-meteo.com/en/pricing" target="_blank" rel="noopener noreferrer" className={linkClass}>Open-Meteo<span className="sr-only"> (opens in a new tab)</span></a> and add it as <Env>OPEN_METEO_API_KEY</Env>.</p>}</Row>
          <Row ok={!local} title="Website address">{local ? <p>Set to {site.url}. Links in guest emails only work on this computer until <Env>NEXT_PUBLIC_SITE_URL</Env> is your real address.</p> : <p>{site.url}</p>}</Row>
        </ul>
      </Panel>
      <Panel title="Password" note="Kept in scrambled form, so nobody can read it, not even in the database. Changing it signs out every other device.">
        <ActionForm action={savePassword} clearWhenDone className="grid max-w-[27rem] gap-5">
          <input type="text" name="username" autoComplete="username" defaultValue="admin" hidden readOnly />
          {([["now", "Current password", "current-password"], ["next", "New password, at least 10 characters", "new-password"], ["again", "New password again", "new-password"]] as const).map(([name, label, auto]) => <div key={name}><label htmlFor={`pw-${name}`} className={labelClass}>{label}</label><input id={`pw-${name}`} name={name} type="password" autoComplete={auto} required minLength={name === "now" ? undefined : 10} className={`${inputClass} mt-1.5`} /></div>)}
          <div><SaveButton>Change password</SaveButton></div>
        </ActionForm>
      </Panel>
      {demo > 0 && <Panel title="Demo data" note={`${demo} made-up bookings and a few messages fill the dashboard for showing the site to people. Real bookings are never touched when you remove them.`}><ActionForm action={removeDemo}><SureButton question="Remove all demo data for good?" yes="Remove">Remove demo data</SureButton></ActionForm></Panel>}
      <div className="flex flex-wrap gap-3 lg:hidden"><a href="/" target="_blank" rel="noopener" className={buttonLook("quiet")}>View website</a><form action={signOut}><button className={buttonLook("quiet")}>Sign out</button></form></div>
    </>
  );
}
