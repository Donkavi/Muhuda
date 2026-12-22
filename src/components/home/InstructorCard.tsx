import { ImageReveal } from "@/components/ui/ImageReveal";
import { Photo } from "@/components/ui/Photo";
import { SampleTag } from "@/components/ui/SampleTag";
import { cn } from "@/lib/utils";
import type { Instructor } from "@/types";

export function InstructorCard({ person, className, delay }: { person: Instructor; className?: string; delay?: number }) {
  return (
    <article className={cn("group", className)}>
      <ImageReveal className="aspect-[3/4] bg-sand" delay={delay}>
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-swell group-hover:scale-105">
          <Photo image={person.image} sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw" alt={person.isPlaceholder ? "" : person.image.alt} />
        </div>
        {person.isPlaceholder && <p className="absolute inset-x-0 bottom-0 bg-ocean px-4 py-2.5 text-base text-foam">Placeholder photo. Portrait to be added.</p>}
      </ImageReveal>
      <h3 className="title mt-5 flex flex-wrap items-center gap-3 text-2xl text-ocean">{person.name}{person.isPlaceholder && <SampleTag className="font-sans tracking-normal [font-stretch:100%]">Placeholder profile</SampleTag>}</h3>
      <p className="mt-1 font-bold text-teal">{person.role}</p>
      <p className="mt-3">{person.intro}</p>
      <dl className="mt-4 space-y-1 text-base">
        <div><dt className="inline font-bold">Experience: </dt><dd className="inline">{person.experience}</dd></div>
        <div><dt className="inline font-bold">Speciality: </dt><dd className="inline">{person.speciality}</dd></div>
        <div><dt className="inline font-bold">Speaks: </dt><dd className="inline">{person.languages}</dd></div>
      </dl>
    </article>
  );
}
