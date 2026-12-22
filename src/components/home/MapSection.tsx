import { SectionHeading } from "@/components/ui/SectionHeading";
import { SurfMap } from "./SurfMap";

export function MapSection() {
  return (
    <section aria-label="Surf map" className="bg-ocean py-[clamp(5rem,9vw,9rem)] text-foam">
      <div className="wrap">
        <SectionHeading size="md" lines={[{ text: "TWO COASTS,", width: 72 }, { text: "TWO SEASONS.", width: 104 }]}>
          <p>There is a wave somewhere in Sri Lanka nearly all year. Pick your month and see which side of the island to aim for.</p>
        </SectionHeading>
        <SurfMap className="mt-12" />
      </div>
    </section>
  );
}
