import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signIn } from "@/app/admin/actions";
import { ActionForm, SaveButton } from "@/components/admin/ActionForm";
import { inputClass } from "@/components/booking/Field";
import { LogoMark } from "@/components/brand/Logo";
import { adminReady, isAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function SignInPage() {
  if (await isAdmin()) redirect("/admin");
  const ready = await adminReady();
  return (
    <main className="grid min-h-svh place-items-center bg-ocean px-5 py-12">
      <div className="w-full max-w-[27rem]">
        <LogoMark className="h-14 text-foam" />
        <div className="mt-6 bg-paper p-6 sm:p-8">
          {ready ? (
            <>
              <h1 className="title text-3xl text-ink">Muhuda admin</h1>
              <ActionForm action={signIn} className="mt-6">
                <input type="text" name="username" autoComplete="username" defaultValue="admin" hidden readOnly />
                <label htmlFor="password" className="block text-lg font-bold text-ink">Password</label>
                <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus className={`${inputClass} mt-2 mb-5`} />
                <SaveButton busy="Signing in" className="w-full">Sign in</SaveButton>
              </ActionForm>
            </>
          ) : (
            <>
              <h1 className="title text-3xl text-ink">Choose a password first</h1>
              <p className="mt-4">Nobody can sign in until the owner sets a password. In a terminal in the project folder, run:</p>
              <p className="mt-3 bg-sand px-4 py-3 font-mono text-base">npm run admin:password</p>
              <p className="mt-3">Then reload this page.</p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
