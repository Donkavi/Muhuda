import type { Coast, SurfLocation } from "@/types";
import { images } from "./images";

/**
 * Seasons and conditions are general guidance and change year to year.
 * Edit seasonMonths, seasonLabel, seasonNote and conditions here and the whole site follows,
 * including the map and the month picker.
 *
 * `faces` and `sheltered` feed the live surf verdict (src/lib/surf/verdict.ts). They are estimates from the map:
 * have an instructor who knows each beach check them.
 */
const SOUTH = [11, 12, 1, 2, 3, 4];
const EAST = [5, 6, 7, 8, 9];

export const coasts: Record<Coast, { name: string; season: string; months: number[]; summary: string }> = {
  south: { name: "South coast", season: "November to April", months: SOUTH, summary: "Sandy learner bays, reef peaks and warm evenings, all within a short drive of each other." },
  east: { name: "East coast", season: "May to September", months: EAST, summary: "Long right-hand points, dry air and empty beaches when the south goes quiet." },
};

export const locations: SurfLocation[] = [
  {
    slug: "weligama", name: "Weligama", coast: "south", coords: { lat: 5.9715, lng: 80.4285 }, faces: 190, sheltered: true,
    tagline: "The bay where Sri Lanka learns to surf",
    summary: "A wide, sandy bay with soft rolling waves. The most forgiving place on the island to stand up for the first time.",
    intro: [
      "Weligama means sandy village, and the sand is the point. The bay curves for about two kilometres with no reef under the main beach, so falling off is part of the fun rather than a worry.",
      "Waves arrive slowed down by the shape of the bay. There is usually whitewater close to shore for beginners and gentle green faces further out for anyone ready to move on.",
    ],
    levels: ["beginner", "intermediate"], levelLabel: "Beginner to intermediate",
    waveType: "Beach break, lefts and rights", seafloor: "Sand",
    seasonMonths: SOUTH, seasonLabel: "November to April",
    seasonNote: "Often rideable outside these months too, with bumpier water and more rain.",
    conditions: [
      { label: "Wave feel", text: "Soft and slow, with long whitewater rides close to shore." },
      { label: "Best time of day", text: "Early morning, before the sea breeze arrives." },
      { label: "Watch for", text: "Crowds of learners in the middle of the bay. Give each other room." },
    ],
    facilities: ["Board racks and rentals along the beach", "Cafes and guesthouses on the beach road", "Train station in town"],
    lessons: ["beginner", "intermediate", "private", "group", "kids"], nearby: ["mirissa", "midigama", "ahangama"],
    hero: images.weligamaBayAerial,
    gallery: [images.weligamaTwoSurfers, images.weligamaFloating, images.weligamaFlag, images.weligamaShore, images.weligamaIslet, images.weligamaBoatSunset],
  },
  {
    slug: "mirissa", name: "Mirissa", coast: "south", coords: { lat: 5.9445, lng: 80.459 }, faces: 200, sheltered: false,
    tagline: "Palms, a small bay and a playful right",
    summary: "A postcard beach with a short, fun right-hander breaking over rock and reef at its western end.",
    intro: [
      "Most people come to Mirissa for the palms and the sunsets. Surfers come for the right that wraps in beside the rocks when there is enough swell.",
      "It is a compact wave that rewards good positioning. When it is small, the beach itself is a lovely place to rest between surfs down the road.",
    ],
    levels: ["intermediate"], levelLabel: "Intermediate",
    waveType: "Right-hander beside the rocks", seafloor: "Rock and reef, sand further in",
    seasonMonths: SOUTH, seasonLabel: "November to April",
    seasonNote: "The bay can be rough during the south-west monsoon.",
    conditions: [
      { label: "Wave feel", text: "Short, quick and fun when the swell lines up." },
      { label: "Best time of day", text: "Early morning, or late afternoon if the wind drops." },
      { label: "Watch for", text: "Shallow rock on the inside, especially at low tide." },
    ],
    facilities: ["Beach restaurants", "Whale-watching boats from the harbour in season", "Short tuk-tuk ride to Weligama"],
    lessons: ["intermediate", "private"], nearby: ["weligama", "midigama", "hiriketiya"],
    hero: images.mirissaCove,
    gallery: [images.mirissaBeach, images.mirissaPalms, images.mirissaDawn, images.mirissaSunset, images.mirissaHill, images.mirissaDusk],
  },
  {
    slug: "ahangama", name: "Ahangama", coast: "south", coords: { lat: 5.971, lng: 80.364 }, faces: 205, sheltered: false,
    tagline: "Reef peaks by day, golden palms by evening",
    summary: "A relaxed surf town with several breaks close together, including the well-known peak at Kabalana.",
    intro: [
      "Ahangama is a string of breaks rather than a single beach. Reef peaks suit confident surfers, while the sandier stretches near Kabalana can be good for learning on small days.",
      "Between sessions there is good coffee, stilt-fishing poles standing in the shallows and an unhurried pace that makes people extend their stay.",
    ],
    levels: ["beginner", "intermediate", "advanced"], levelLabel: "All levels, depending on the break",
    waveType: "Reef peaks and beach break", seafloor: "Reef and sand",
    seasonMonths: SOUTH, seasonLabel: "November to April",
    seasonNote: "Picks up more swell than Weligama, so there is often something to ride here first.",
    conditions: [
      { label: "Wave feel", text: "Punchier than Weligama, with steeper take-offs on the reef." },
      { label: "Best time of day", text: "Mornings for clean faces, evenings for the light." },
      { label: "Watch for", text: "Reef and sea urchins. Ask before you paddle out somewhere new." },
    ],
    facilities: ["Cafes and co-working spots", "Surf shops and board repair", "Train station in town"],
    lessons: ["beginner", "intermediate", "advanced", "private", "group"], nearby: ["midigama", "weligama", "unawatuna"],
    hero: images.ahangamaPalmsGold,
    gallery: [images.ahangamaRide, images.ahangamaSunsetRide, images.ahangamaBeach, images.ahangamaLesson, images.ahangamaKickout, images.ahangamaRedSky],
  },
  {
    slug: "midigama", name: "Midigama", coast: "south", coords: { lat: 5.9632, lng: 80.3885 }, faces: 195, sheltered: false,
    tagline: "A small village with serious waves",
    summary: "Home to Lazy Left, Lazy Right and the heavier Rams. A favourite with surfers who already know what they want.",
    intro: [
      "Midigama is quiet on land and busy in the water. Within a few hundred metres you will find a long mellow left, a playful right and a shallow, powerful reef that is best left to experts.",
      "It is a great place to move from beach breaks to reef with a coach beside you.",
    ],
    levels: ["intermediate", "advanced"], levelLabel: "Intermediate to advanced",
    waveType: "Reef breaks, lefts and rights", seafloor: "Reef",
    seasonMonths: SOUTH, seasonLabel: "November to April",
    seasonNote: "The most consistent months are usually January to March.",
    conditions: [
      { label: "Wave feel", text: "From long and lazy to fast and hollow, depending on the break." },
      { label: "Best time of day", text: "First light, before the wind and the crowd." },
      { label: "Watch for", text: "Shallow reef at Rams. Expert surfers only." },
    ],
    facilities: ["Simple guesthouses near the breaks", "Small local restaurants", "Village train stop"],
    lessons: ["intermediate", "advanced", "private"], nearby: ["ahangama", "weligama", "mirissa"],
    hero: images.surfSolo,
    heroNote: "General Sri Lankan surf photo. A verified photo of Midigama is still to be added.",
    gallery: [images.galleLineup, images.streetBoards, images.boardsRow],
  },
  {
    slug: "hiriketiya", name: "Hiriketiya", coast: "south", coords: { lat: 5.9628, lng: 80.707 }, faces: 180, sheltered: false,
    tagline: "A horseshoe bay wrapped in jungle",
    summary: "A tiny, sheltered bay with something for everyone: gentle waves in the middle, a left along the rocks.",
    intro: [
      "From above, Hiriketiya looks drawn with a compass. Jungle on both sides, turquoise water in the middle and one small beach where everyone ends up knowing each other.",
      "Learners stay on the sandy centre of the bay. More experienced surfers take the left that runs beside the rocks on the eastern side.",
    ],
    levels: ["beginner", "intermediate"], levelLabel: "Beginner to intermediate",
    waveType: "Beach break and a left point", seafloor: "Sand, with rock at the edges",
    seasonMonths: SOUTH, seasonLabel: "November to April",
    seasonNote: "The bay is sheltered, so it can also work at other times of year.",
    conditions: [
      { label: "Wave feel", text: "Friendly in the centre, longer and faster along the rocks." },
      { label: "Best time of day", text: "Early. The bay is small and fills up by mid-morning." },
      { label: "Watch for", text: "Other surfers. Space is tight, so keep hold of your board." },
    ],
    facilities: ["Beach cafes and yoga studios", "Board rental on the sand", "Dikwella town nearby"],
    lessons: ["beginner", "intermediate", "private", "group", "kids"], nearby: ["mirissa", "weligama", "midigama"],
    hero: images.hiriketiyaBay,
    gallery: [images.hiriketiyaHead, images.hiriketiyaTop, images.hiriketiyaForest],
  },
  {
    slug: "unawatuna", name: "Unawatuna", coast: "south", coords: { lat: 6.0082, lng: 80.2444 }, faces: 240, sheltered: true,
    tagline: "A gentle bay a few minutes from Galle Fort",
    summary: "Best known for swimming. On the right swell there are small, easy waves and calm water for first paddles.",
    intro: [
      "Unawatuna is sheltered by reef and headland, which keeps it calm on most days. It is a good base if you want surf lessons and also want time in Galle Fort.",
      "We use it for paddling practice and very small-wave days, and travel to Ahangama or Weligama when you are ready for more.",
    ],
    levels: ["beginner"], levelLabel: "Beginner, on small days",
    waveType: "Small, sheltered waves", seafloor: "Sand and reef",
    seasonMonths: SOUTH, seasonLabel: "November to April",
    seasonNote: "Many days are flat. That is normal here.",
    conditions: [
      { label: "Wave feel", text: "Small and occasional. Calm water is more common than surf." },
      { label: "Best time of day", text: "Morning, when the water is clearest." },
      { label: "Watch for", text: "Reef and swimmers close to shore." },
    ],
    facilities: ["Restaurants on the sand", "Diving and snorkelling schools", "Galle Fort about 5 km away"],
    lessons: ["beginner", "kids", "private"], nearby: ["hikkaduwa", "ahangama", "midigama"],
    hero: images.unawatunaWave,
    gallery: [images.unawatunaDawn, images.unawatunaLeap, images.unawatunaSunset],
  },
  {
    slug: "hikkaduwa", name: "Hikkaduwa", coast: "south", coords: { lat: 6.1347, lng: 80.0997 }, faces: 245, sheltered: false,
    tagline: "The original surf town",
    summary: "One of the first places travellers surfed in Sri Lanka, with reef breaks, sandy stretches and a lively beach road.",
    intro: [
      "Hikkaduwa has been a surf town for decades. The main reef draws confident surfers, and the sandy stretch towards Narigama is where most people take their first lesson.",
      "Come here if you want surf by day and somewhere to go in the evening.",
    ],
    levels: ["beginner", "intermediate", "advanced"], levelLabel: "All levels, depending on the break",
    waveType: "Reef breaks and beach break", seafloor: "Reef and sand",
    seasonMonths: SOUTH, seasonLabel: "November to April",
    seasonNote: "Conditions usually turn rough from May.",
    conditions: [
      { label: "Wave feel", text: "Peaky on the reef, softer over the sand at Narigama." },
      { label: "Best time of day", text: "Morning, with light offshore wind." },
      { label: "Watch for", text: "Boats near the reef and a busy line-up on good days." },
    ],
    facilities: ["Surf shops and board rental", "Wide choice of places to stay", "On the main coastal rail line"],
    lessons: ["beginner", "intermediate", "advanced", "private", "group"], nearby: ["unawatuna", "ahangama", "midigama"],
    hero: images.hikkaduwaPalms,
    gallery: [images.hikkaduwaHammock, images.busSouthCoast],
  },
  {
    slug: "arugam-bay", name: "Arugam Bay", coast: "east", coords: { lat: 6.8405, lng: 81.8365 }, faces: 110, sheltered: false,
    tagline: "The long right that made the east famous",
    summary: "Sri Lanka's best-known surf destination. A long right-hand point for experienced surfers and a softer inside for learners.",
    intro: [
      "When the south goes quiet, everyone heads here. Main Point sends long right-handers around the headland, and on a good day a single wave can leave you with a very long walk back.",
      "Baby Point, further inside the bay, is where beginners start. The town is one sandy street, and the whole place runs on swell and early nights.",
    ],
    levels: ["beginner", "intermediate", "advanced"], levelLabel: "All levels, depending on the point",
    waveType: "Right-hand point break", seafloor: "Sand and reef",
    seasonMonths: EAST, seasonLabel: "May to September",
    seasonNote: "Often starts in April and can last into October.",
    conditions: [
      { label: "Wave feel", text: "Long, tapering rights with several sections." },
      { label: "Best time of day", text: "Dawn. The wind usually picks up by late morning." },
      { label: "Watch for", text: "Crowds and strict priority at Main Point." },
    ],
    facilities: ["Cafes and guesthouses along the main street", "Board rental and repair", "Tuk-tuks to the outer points"],
    lessons: ["beginner", "intermediate", "advanced", "private", "group", "kids"], nearby: ["whiskey-point", "pottuvil", "peanut-farm"],
    hero: images.arugamAerial,
    gallery: [images.arugamWalk, images.arugamPalms, images.arugamNets, images.arugamDogs, images.arugamBayBeach],
  },
  {
    slug: "pottuvil", name: "Pottuvil", coast: "east", coords: { lat: 6.8915, lng: 81.8446 }, faces: 90, sheltered: false,
    tagline: "A long right beside empty dunes",
    summary: "A quiet point north of Arugam Bay where rights run along the sand beneath low dunes.",
    intro: [
      "Pottuvil Point feels a long way from anywhere. There is sand, a scatter of boulders and a right-hander that can run for a very long way when the sandbank is in good shape.",
      "It suits patient surfers who are happy to walk back up the beach and do it again.",
    ],
    levels: ["intermediate"], levelLabel: "Intermediate",
    waveType: "Right-hand sand point", seafloor: "Sand with some rock",
    seasonMonths: EAST, seasonLabel: "May to September",
    seasonNote: "The shape of the sandbank changes each year.",
    conditions: [
      { label: "Wave feel", text: "Long and sectioning, close to the beach." },
      { label: "Best time of day", text: "Very early, before the wind." },
      { label: "Watch for", text: "Strong sun and no shade. Bring water." },
    ],
    facilities: ["Very few on the beach itself", "Shops and transport in Pottuvil town", "Tuk-tuk from Arugam Bay"],
    lessons: ["intermediate", "private"], nearby: ["whiskey-point", "arugam-bay", "peanut-farm"],
    hero: images.pottuvilBeach,
    gallery: [images.eastPoint, images.eastCove],
  },
  {
    slug: "whiskey-point", name: "Whiskey Point", coast: "east", coords: { lat: 6.9051, lng: 81.8453 }, faces: 90, sheltered: false,
    tagline: "The east coast's friendliest learner wave",
    summary: "A mellow right over sand with a relaxed beach behind it. Our first choice for beginners on the east.",
    intro: [
      "Whiskey Point breaks softly off a low headland and rolls towards the sand. It is slower than the points around it, which makes it ideal for learning to ride along a wave.",
      "The beach is wide and easy-going, with boulders at one end and fishing boats at the other.",
    ],
    levels: ["beginner", "intermediate"], levelLabel: "Beginner to intermediate",
    waveType: "Mellow right-hand point", seafloor: "Mostly sand",
    seasonMonths: EAST, seasonLabel: "May to September",
    seasonNote: "Usually small and tidy, even when Main Point is big.",
    conditions: [
      { label: "Wave feel", text: "Slow, soft and good for longboards." },
      { label: "Best time of day", text: "Morning, although it can stay fun later than other points." },
      { label: "Watch for", text: "Rocks near the take-off at low tide." },
    ],
    facilities: ["Beach restaurant", "Board rental in season", "Tuk-tuk from Arugam Bay"],
    lessons: ["beginner", "intermediate", "private", "group", "kids"], nearby: ["pottuvil", "arugam-bay", "peanut-farm"],
    hero: images.whiskeyPoint1,
    gallery: [images.whiskeyPoint2, images.whiskeyPoint3],
  },
  {
    slug: "peanut-farm", name: "Peanut Farm", coast: "east", coords: { lat: 6.7964, lng: 81.821 }, faces: 105, sheltered: false,
    tagline: "Two waves and nobody in a hurry",
    summary: "A quiet cove south of Arugam Bay with a faster outside point and a gentler wave on the inside.",
    intro: [
      "Peanut Farm sits down a dirt track south of Arugam Bay. The outside point is quick and suits experienced surfers. The inside is softer and good for anyone improving.",
      "There is little here besides sand, boulders and shade, which is exactly why people come.",
    ],
    levels: ["intermediate"], levelLabel: "Intermediate",
    waveType: "Right-hand points, inside and outside", seafloor: "Sand and rock",
    seasonMonths: EAST, seasonLabel: "May to September",
    seasonNote: "Needs a little more swell than Arugam Bay to work well.",
    conditions: [
      { label: "Wave feel", text: "Fast outside, forgiving inside." },
      { label: "Best time of day", text: "Early morning." },
      { label: "Watch for", text: "Boulders, and wildlife on the road at dusk." },
    ],
    facilities: ["Simple beach shack in season", "Bring food and water", "Tuk-tuk from Arugam Bay"],
    lessons: ["intermediate", "private"], nearby: ["arugam-bay", "pottuvil", "whiskey-point"],
    hero: images.panamaBeach1,
    heroNote: "Photographed at Panama, the next surf beach south. A verified photo of Peanut Farm is still to be added.",
    gallery: [images.panamaBeach2, images.eastCove],
  },
];

export const getLocation = (slug: string) => locations.find((l) => l.slug === slug);
