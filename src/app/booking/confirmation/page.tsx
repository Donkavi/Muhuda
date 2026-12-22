import type { Metadata } from "next";
import { Confirmation } from "@/components/booking/Confirmation";

export const metadata: Metadata = { title: "Booking request sent", description: "Your surf lesson request, its reference and what happens next.", robots: { index: false, follow: false } };

export default function ConfirmationPage() {
  return <section className="wrap pt-36 pb-[clamp(4rem,8vw,8rem)] lg:pt-44"><Confirmation /></section>;
}
