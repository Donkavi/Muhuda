import Link from "next/link";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/brand/SocialIcons";
import { ContactForm } from "@/components/pages/ContactForm";
import { ButtonAnchor } from "@/components/ui/Button";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { Photo } from "@/components/ui/Photo";
import { SampleTag } from "@/components/ui/SampleTag";
import { Swell } from "@/components/ui/Swell";
import { images } from "@/data/images";
import { instagramLink, whatsappLink } from "@/data/site";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings/server";

export const metadata = pageMetadata({ title: "Contact us", description: "Ask about surf lessons, group trips or the right beach for your dates in Sri Lanka.", path: "/contact", image: images.weligamaFlag });

export default async function ContactPage() {
  const { contact, social } = await getSettings();
  return (
    <section className="wrap grid grid-cols-[minmax(0,1fr)] gap-x-20 gap-y-14 pt-32 pb-[clamp(4rem,8vw,8rem)] lg:grid-cols-2 lg:pt-40">
      <div>
        <Swell as="h1" immediate delay={350} className="text-[clamp(2.6rem,12.5vw,6.5rem)] lg:text-[clamp(3rem,6.4vw,6rem)] text-ink" lines={[{ text: "ASK US", width: 74 }, { text: "ANYTHING.", width: 98 }]} />
        <p className="mt-7 max-w-[44ch] text-xl leading-normal">Not sure which beach or lesson fits? Tell us your dates and how much you&rsquo;ve surfed. For lesson requests, the <Link href="/booking" className="font-bold text-accent underline underline-offset-4">booking form</Link> is quickest.</p>
        <div className="mt-10"><ContactForm /></div>
      </div>
      <div>
        <ImageReveal className="aspect-[4/5] max-h-[78vh] w-full"><Photo image={images.weligamaFlag} sizes="(max-width: 1024px) 92vw, 44vw" preload /></ImageReveal>
        <h2 className="title mt-10 text-3xl text-ink">Or message directly</h2>
        <ButtonAnchor href={whatsappLink("Hi Muhuda, I'd like to ask about surf lessons.", contact.whatsapp)} variant="ocean" className="mt-5"><WhatsAppIcon />Open WhatsApp</ButtonAnchor>
        <dl className="mt-7 grid grid-cols-[7.5rem_1fr] gap-y-3">
          <dt>WhatsApp</dt><dd>{contact.whatsapp ? `+${contact.whatsapp}` : <SampleTag>Number to be added</SampleTag>}</dd>
          <dt>Email</dt><dd>{contact.email ? <a className="font-bold text-accent" href={`mailto:${contact.email}`}>{contact.email}</a> : <SampleTag>To be added</SampleTag>}</dd>
          <dt>Address</dt><dd>{contact.address ? <span className="whitespace-pre-line">{contact.address}</span> : <SampleTag>To be added</SampleTag>}</dd>
          <dt className="flex items-center gap-2"><InstagramIcon />Instagram</dt><dd><a className="wave-link font-bold text-accent" href={instagramLink(social.instagram).href} target="_blank" rel="noopener noreferrer">{social.instagram ? "Our profile" : "#surfsrilanka"}</a></dd>
          <dt className="flex items-center gap-2"><FacebookIcon />Facebook</dt><dd>{social.facebook ? <a className="wave-link font-bold text-accent" href={social.facebook} target="_blank" rel="noopener noreferrer">Our page</a> : <SampleTag>To be added</SampleTag>}</dd>
        </dl>
      </div>
    </section>
  );
}
