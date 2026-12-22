import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/brand/SocialIcons";
import { SampleTag } from "@/components/ui/SampleTag";
import { Waterline } from "@/components/ui/Waterline";
import { lessons } from "@/data/lessons";
import { locations } from "@/data/locations";
import { instagramLink, mainNav, quizLink, site, trainerLink, whatsappLink } from "@/data/site";
import { getSettings } from "@/lib/settings/server";

const linkClass = "wave-link inline-block py-1";

export async function Footer() {
  const { contact, social } = await getSettings();
  return (
    <footer className="relative mt-[clamp(2.5rem,7vw,6.5rem)] bg-ocean text-foam">
      <Waterline className="top-auto bottom-full text-ocean" />
      <div className="wrap grid gap-12 pt-14 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr] lg:pt-20">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-5 max-w-[34ch] text-foam/85">
            Surf lessons and coaching with local instructors, on Sri Lanka&rsquo;s south and east coasts. <span lang="si">{site.sinhala}</span> means the sea.
          </p>
        </div>
        <nav aria-label="Pages">
          <h2 className="mb-3 text-lg font-bold">Explore</h2>
          <ul>
            {[...mainNav, { href: "/instructors", label: "Instructors" }, quizLink, trainerLink, { href: "/booking", label: "Book a lesson" }].map((i) => (
              <li key={i.href}><Link className={linkClass} href={i.href}>{i.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Surf lessons">
          <h2 className="mb-3 text-lg font-bold">Lessons</h2>
          <ul>{lessons.map((l) => <li key={l.slug}><Link className={linkClass} href={`/lessons/${l.slug}`}>{l.name.replace(/ surf (lessons|coaching)/, "")}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Surf locations">
          <h2 className="mb-3 text-lg font-bold">Locations</h2>
          <ul>{locations.map((l) => <li key={l.slug}><Link className={linkClass} href={`/locations/${l.slug}`}>{l.name}</Link></li>)}</ul>
        </nav>
        <div>
          <h2 className="mb-3 text-lg font-bold">Contact</h2>
          <ul className="space-y-2">
            <li><a className="inline-flex items-center gap-2.5 py-1" href={whatsappLink("Hi Muhuda, I'd like to ask about surf lessons.", contact.whatsapp)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /><span className="wave-link">WhatsApp</span></a></li>
            <li><a className="inline-flex items-center gap-2.5 py-1" href={instagramLink(social.instagram).href} target="_blank" rel="noopener noreferrer"><InstagramIcon /><span className="wave-link">Instagram</span></a></li>
            <li className="flex items-center gap-2.5 py-1"><FacebookIcon />{social.facebook ? <a className="wave-link" href={social.facebook} target="_blank" rel="noopener noreferrer">Facebook</a> : <>Facebook <SampleTag>To be added</SampleTag></>}</li>
            <li className="py-1">{contact.email ? <a className="wave-link" href={`mailto:${contact.email}`}>{contact.email}</a> : <>Email <SampleTag>To be added</SampleTag></>}</li>
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-foam/20 py-6 text-base text-foam/80">
        <p>© {site.fullName}. All rights reserved.</p>
        <Link href="/credits" className="wave-link">Photo and map credits</Link>
      </div>
    </footer>
  );
}
