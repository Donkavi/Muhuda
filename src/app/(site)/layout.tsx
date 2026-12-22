import { SiteShell } from "@/components/layout/SiteShell";

/** Pages are static and rebuilt the moment the team saves a change. The hourly refresh is a safety net. */
export const revalidate = 3600;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
