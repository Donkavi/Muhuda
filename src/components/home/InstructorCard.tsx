import { UserRound } from "lucide-react";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { Photo } from "@/components/ui/Photo";
import { SampleTag } from "@/components/ui/SampleTag";
import { cn } from "@/lib/utils";
import type { Instructor } from "@/types";

export function InstructorCard({ person, className, delay }: { person: Omit<Instructor, "image"> & { image: Instructor["image"] | null }; className?: string; delay?: number }) {
  return (
    <article className={cn("group", className)}>
      <ImageReveal className="aspect-[3/4] bg-sand" delay={delay}>
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-swell group-hover:scale-105">
          {person.image ? <Photo image={person.image} sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw" alt={person.isPlaceholder ? "" : person.image.alt} /> : <span className="grid h-full place-items-center text-ink/30"><UserRound className="size-24" strokeWidth={1.25} aria-hidden /></span>}
        </div>
        {person.isPlaceholder && <p className="absolute inset-x-0 bottom-0 bg-ocean px-4 py-2.5 text-base text-foam">Placeholder photo. Portrait to be added.</p>}
      </ImageReveal>
      <h3 className="title mt-5 flex flex-wrap items-center gap-3 text-2xl text-ink">{person.name}{person.isPlaceholder && <SampleTag className="font-sans tracking-normal [font-stretch:100%]">Placeholder profile</SampleTag>}</h3>
      <p className="mt-1 font-bold text-accent">{person.role}</p>
      <p className="mt-3">{person.intro}</p>
      <dl className="mt-4 space-y-1 text-base">
        {[["Experience", person.experience], ["Speciality", person.speciality], ["Speaks", person.languages]].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="inline font-bold">{k}: </dt><dd className="inline">{v}</dd></div>)}
      </dl>
    </article>
  );
}
