import { deleteMessage, markMessage } from "@/app/admin/actions";
import { ActionForm, SaveButton, SureButton } from "@/components/admin/ActionForm";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { buttonLook, ago, Empty, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/session";
import { getRepository } from "@/lib/bookings/repository";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireAdmin();
  const all = await getRepository().listMessages();
  const open = all.filter((m) => !m.done);
  const done = all.filter((m) => m.done);
  const list = (messages: typeof all) => (
    <ul className="border-t-2 border-ink/15">
      {messages.map((m) => (
        <li key={m.id} className="border-b-2 border-ink/15 py-6">
          <h3 className="text-xl font-bold break-words text-ink">{m.name}</h3>
          <p className="text-base break-all">{m.email}, {ago(m.createdAt)}</p>
          <p className="mt-3 max-w-[65ch] text-lg break-words whitespace-pre-line">{m.message}</p>
          <div className="mt-4 flex flex-wrap items-start gap-2.5">
            {!m.done && <a href={`mailto:${m.email}?subject=${encodeURIComponent("Your message to Muhuda Surf")}`} className={buttonLook()}>Reply by email</a>}
            <ActionForm action={markMessage}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="done" value={m.done ? "no" : "yes"} /><SaveButton look="quiet">{m.done ? "Move back" : "Mark as done"}</SaveButton></ActionForm>
            {m.done && <ActionForm action={deleteMessage}><input type="hidden" name="id" value={m.id} /><SureButton question="Delete this message for good?" yes="Delete">Delete</SureButton></ActionForm>}
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <AutoRefresh />
      <PageTitle note="Sent from the contact page.">{open.length ? `${open.length} ${open.length === 1 ? "message" : "messages"} to answer` : "Messages"}</PageTitle>
      {open.length ? list(open) : <Empty>No messages to answer.</Empty>}
      {done.length > 0 && <details className="mt-10"><summary className="min-h-12 cursor-pointer text-lg font-bold text-ink">Done ({done.length})</summary><div className="mt-3">{list(done)}</div></details>}
    </>
  );
}
