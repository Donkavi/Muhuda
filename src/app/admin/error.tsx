"use client";
import { buttonLook } from "@/components/admin/ui";

export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div>
      <h1 className="title text-3xl text-ink">This page could not load</h1>
      <p className="mt-3 max-w-[52ch]">The booking storage did not answer. Nothing has been lost. Try again, and if it keeps happening check the database settings on your host.</p>
      <button type="button" onClick={() => retry()} className={buttonLook("main", "mt-6")}>Try again</button>
    </div>
  );
}
