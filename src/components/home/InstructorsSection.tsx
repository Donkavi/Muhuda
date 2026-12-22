import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getTeam } from "@/lib/settings/people";
import { InstructorCard } from "./InstructorCard";

export async function InstructorsSection() {
  const team = (await getTeam()).slice(0, 3);
  return (
    <section aria-label="Instructors" className="wrap pb-[clamp(5rem,10vw,10rem)]">
      <SectionHeading size="md" className="text-ink" lines={[{ text: "THE PEOPLE", width: 108 }, { text: "BESIDE YOUR BOARD.", width: 66 }]}>
        <p className="text-char">Patient teachers, strong swimmers and the loudest cheer on the beach when you stand up.</p>
      </SectionHeading>
      <div className="mt-14 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((p, i) => (
          <InstructorCard key={p.id} person={p} delay={i * 130} className={["", "lg:mt-20", "lg:mt-8"][i]} />
        ))}
      </div>
      <ButtonLink href="/instructors" variant="ocean" className="mt-12">Meet our instructors</ButtonLink>
    </section>
  );
}
