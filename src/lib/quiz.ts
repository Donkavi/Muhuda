import { getLesson } from "@/data/lessons";
import { coasts, locations } from "@/data/locations";
import { MONTHS } from "@/lib/utils";
import type { Level, SurfLocation } from "@/types";

export type Company = "solo" | "two" | "group" | "family";
export type Vibe = "easy" | "lively" | "quiet" | "push";
export interface Answers { month: number; level: Level; company: Company; vibe: Vibe }

/** Which beaches fit each mood, with the reason shown to the visitor. Based on the beach guides in data/locations.ts. */
const VIBES: Record<Vibe, Record<string, string>> = {
  easy: {
    weligama: "Soft, slow waves over sand",
    "whiskey-point": "A slow, soft wave that rolls in over sand",
    hiriketiya: "Gentle waves over sand in the middle of the bay",
    "arugam-bay": "A softer wave for learners at Baby Point",
  },
  lively: {
    hikkaduwa: "A proper surf town, with somewhere to go in the evening",
    weligama: "Cafes and guesthouses all along the beach road",
    ahangama: "Good coffee, surf shops and a relaxed crowd",
    "arugam-bay": "One sandy street where everyone surfs",
  },
  quiet: {
    "peanut-farm": "A quiet cove down a dirt track, with little but sand and shade",
    pottuvil: "Empty dunes and a long walk back up the beach",
    "whiskey-point": "A wide, easy-going beach away from the main town",
    hiriketiya: "A tiny bay wrapped in jungle",
    midigama: "A small village that is quiet on land",
    mirissa: "A small bay with palms, good for resting between surfs",
  },
  push: {
    midigama: "Several reef breaks within a few hundred metres",
    "arugam-bay": "Long right-handers with several sections",
    ahangama: "Punchier reef peaks when you are ready for them",
    hikkaduwa: "Peaky waves on the reef",
    "peanut-farm": "A fast outside point, with an easier wave inside",
    mirissa: "A quick right beside the rocks that rewards good positioning",
  },
};

const PEOPLE: Record<Company, number> = { solo: 1, two: 2, group: 3, family: 1 };

/** The lesson that fits the group. Always one the beach really runs and the level really suits. */
function lessonFor(l: SurfLocation, a: Answers) {
  const slug = a.company === "family" ? "kids" : a.company === "group" && a.level !== "advanced" ? "group" : a.level;
  return l.lessons.includes(slug) ? getLesson(slug) : undefined;
}

const near = (month: number, months: number[]) => [1, 11].some((d) => months.includes(((month - 1 + d) % 12) + 1));

export function match(a: Answers) {
  const ranked = locations
    .flatMap((l) => {
      const lesson = lessonFor(l, a);
      if (!lesson || !l.levels.includes(a.level === "beginner" || a.company !== "family" ? a.level : "beginner")) return [];
      const inSeason = l.seasonMonths.includes(a.month);
      let score = inSeason ? 20 : near(a.month, l.seasonMonths) ? 8 : 0;
      const vibe = VIBES[a.vibe][l.slug];
      // Earlier in each list means a closer fit
      if (vibe) score += 7 - Object.keys(VIBES[a.vibe]).indexOf(l.slug) * 0.6;
      if (a.company === "family" && l.levels.includes(a.level)) score += 2;
      if (a.level === "beginner" && l.levels[0] === "beginner" && l.levels.length < 3) score += 1.5;
      if (l.slug === "unawatuna") score -= 3; // more swimming than surf
      return [{ location: l, lesson, inSeason, vibe, score }];
    })
    .toSorted((x, y) => y.score - x.score);

  const best = ranked[0];
  const month = MONTHS[a.month - 1];
  const describe = (m: (typeof ranked)[number]) => [
    m.inSeason ? `${month} is in season on the ${coasts[m.location.coast].name.toLowerCase()}` : `${month} is between seasons, so expect mixed days. ${m.location.name} is usually best ${m.location.seasonLabel}`,
    ...(m.vibe ? [m.vibe] : []),
    a.company === "family" ? "Kids’ lessons run here, with up to 2 children per instructor" : `It suits ${{ beginner: "beginners", intermediate: "intermediate surfers", advanced: "advanced surfers" }[a.level]}`,
  ];
  const book = (m: (typeof ranked)[number]) =>
    `/booking?${new URLSearchParams({ location: m.location.slug, lesson: m.lesson.slug, people: String(Math.max(m.lesson.minPeople, PEOPLE[a.company])), month: String(a.month), level: a.company === "family" ? "beginner" : a.level })}`;
  const grownUps = a.company === "family" && best.location.lessons.includes(a.level) ? getLesson(a.level) : undefined;
  return { best: { ...best, reasons: describe(best), href: book(best) }, second: ranked[1] ? { ...ranked[1], reasons: describe(ranked[1]), href: book(ranked[1]) } : undefined, grownUps };
}
