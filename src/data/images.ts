/**
 * Every photograph on the site is registered here.
 *
 * To replace one, drop a new file into public/images under the same name, or point the import
 * at a different file. Then update alt, place and credit to match the new picture.
 *
 * `place` is what the original source states. `exact: false` means the source confirms Sri Lanka
 * but not the beach, so the site never captions it with a specific beach name.
 */
import type { SiteImage } from "@/types";

import heroPoster from "../../public/images/hero-poster.jpg";
import weligamaBayAerial from "../../public/images/weligama-bay-aerial.jpg";
import weligamaSurferSunset from "../../public/images/weligama-surfer-sunset.jpg";
import weligamaTwoSurfers from "../../public/images/weligama-two-surfers.jpg";
import weligamaFloating from "../../public/images/weligama-floating.jpg";
import weligamaFlag from "../../public/images/weligama-flag.jpg";
import weligamaBoatSunset from "../../public/images/weligama-boat-sunset.jpg";
import weligamaShore from "../../public/images/weligama-shore.jpg";
import weligamaIslet from "../../public/images/weligama-islet.jpg";
import boardsPalm from "../../public/images/boards-palm.jpg";
import galleLineup from "../../public/images/galle-lineup.jpg";
import streetBoards from "../../public/images/street-boards.jpg";
import boardsDog from "../../public/images/boards-dog.jpg";
import boardsRow from "../../public/images/boards-row.jpg";
import ahangamaRide from "../../public/images/ahangama-ride.jpg";
import ahangamaKickout from "../../public/images/ahangama-kickout.jpg";
import ahangamaSunsetRide from "../../public/images/ahangama-sunset-ride.jpg";
import ahangamaBoardSunset from "../../public/images/ahangama-board-sunset.jpg";
import ahangamaSunsetSmall from "../../public/images/ahangama-sunset-small.jpg";
import ahangamaLesson from "../../public/images/ahangama-lesson.jpg";
import ahangamaFriendsSunset from "../../public/images/ahangama-friends-sunset.jpg";
import ahangamaPalmsGold from "../../public/images/ahangama-palms-gold.jpg";
import ahangamaBeach from "../../public/images/ahangama-beach.jpg";
import ahangamaRest from "../../public/images/ahangama-rest.jpg";
import ahangamaRedSky from "../../public/images/ahangama-red-sky.jpg";
import kidSurf from "../../public/images/kid-surf.jpg";
import walkBoards from "../../public/images/walk-boards.jpg";
import coupleBoards from "../../public/images/couple-boards.jpg";
import surfSolo from "../../public/images/surf-solo.jpg";
import surfRescue from "../../public/images/surf-rescue.jpg";
import hiriketiyaBay from "../../public/images/hiriketiya-bay.jpg";
import hiriketiyaHead from "../../public/images/hiriketiya-head.jpg";
import hiriketiyaTop from "../../public/images/hiriketiya-top.jpg";
import hiriketiyaForest from "../../public/images/hiriketiya-forest.jpg";
import mirissaCove from "../../public/images/mirissa-cove.jpg";
import mirissaBeach from "../../public/images/mirissa-beach.jpg";
import mirissaPalms from "../../public/images/mirissa-palms.jpg";
import mirissaDawn from "../../public/images/mirissa-dawn.jpg";
import mirissaSunset from "../../public/images/mirissa-sunset.jpg";
import mirissaHill from "../../public/images/mirissa-hill.jpg";
import mirissaSecret from "../../public/images/mirissa-secret.jpg";
import mirissaDusk from "../../public/images/mirissa-dusk.jpg";
import hikkaduwaPalms from "../../public/images/hikkaduwa-palms.jpg";
import hikkaduwaHammock from "../../public/images/hikkaduwa-hammock.jpg";
import busSouthCoast from "../../public/images/bus-south-coast.jpg";
import unawatunaWave from "../../public/images/unawatuna-wave.jpg";
import unawatunaDawn from "../../public/images/unawatuna-dawn.jpg";
import unawatunaLeap from "../../public/images/unawatuna-leap.jpg";
import unawatunaSunset from "../../public/images/unawatuna-sunset.jpg";
import arugamAerial from "../../public/images/arugam-aerial.jpg";
import arugamWalk from "../../public/images/arugam-walk.jpg";
import arugamPalms from "../../public/images/arugam-palms.jpg";
import arugamNets from "../../public/images/arugam-nets.jpg";
import arugamDogs from "../../public/images/arugam-dogs.jpg";
import arugamBayBeach from "../../public/images/arugam-bay-beach.jpg";
import eastPoint from "../../public/images/east-point.jpg";
import eastCove from "../../public/images/east-cove.jpg";
import pottuvilBeach from "../../public/images/pottuvil-beach.jpg";
import whiskeyPoint1 from "../../public/images/whiskey-point-1.jpg";
import whiskeyPoint2 from "../../public/images/whiskey-point-2.jpg";
import whiskeyPoint3 from "../../public/images/whiskey-point-3.jpg";
import panamaBeach1 from "../../public/images/panama-beach-1.jpg";
import panamaBeach2 from "../../public/images/panama-beach-2.jpg";

const PEXELS = "Pexels licence";

export const images = {
  heroPoster: {
    src: heroPoster,
    alt: "Whitewater surging around orange granite boulders at Mirissa, seen from above",
    place: "Mirissa",
    exact: true,
    credit: "Eslam Mohammed Abdelmaksoud",
    license: PEXELS,
    source: "https://www.pexels.com/video/32504502/",
  },
  weligamaBayAerial: {
    src: weligamaBayAerial,
    alt: "Lines of small waves rolling into the long curve of Weligama Bay at sunset",
    place: "Weligama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/35456333/",
  },
  weligamaSurferSunset: {
    src: weligamaSurferSunset,
    alt: "Silhouette of a surfer carrying a longboard across wet sand at Weligama at sunset",
    place: "Weligama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/34714739/",
  },
  weligamaTwoSurfers: {
    src: weligamaTwoSurfers,
    alt: "Two surfers walking the shoreline at Weligama with boards under their arms",
    place: "Weligama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/34714750/",
  },
  weligamaFloating: {
    src: weligamaFloating,
    alt: "Surfer lying on a longboard on calm teal water at Weligama, seen from directly above",
    place: "Weligama",
    exact: true,
    credit: "Inna Rabotyagina",
    license: PEXELS,
    source: "https://www.pexels.com/photo/7952879/",
  },
  weligamaFlag: {
    src: weligamaFlag,
    alt: "Sri Lankan flag flying over an outrigger fishing boat on Weligama Beach",
    place: "Weligama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/5042887/",
  },
  weligamaBoatSunset: {
    src: weligamaBoatSunset,
    alt: "Traditional fishing boat crossing Weligama Bay under a deep orange sky",
    place: "Weligama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/34714738/",
  },
  weligamaShore: {
    src: weligamaShore,
    alt: "Clear green water washing up the sand at Weligama Beach",
    place: "Weligama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/12475123/",
  },
  weligamaIslet: {
    src: weligamaIslet,
    alt: "Small rocky island with a single palm off the beach at Weligama",
    place: "Weligama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/35227961/",
  },
  boardsPalm: {
    src: boardsPalm,
    alt: "A rack of longboards standing under a palm frond on a beach in Galle District",
    place: "Galle District, south coast",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/41332696/",
  },
  galleLineup: {
    src: galleLineup,
    alt: "Surfers waiting in the line-up below a palm-covered headland in Galle District",
    place: "Galle District, south coast",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/41332699/",
  },
  streetBoards: {
    src: streetBoards,
    alt: "Two surfers carrying boards along the road past a small Sri Lankan shop",
    place: "Sri Lanka",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/35227956/",
  },
  boardsDog: {
    src: boardsDog,
    alt: "Beach dog asleep in the shade of a rack of surfboards in Sri Lanka",
    place: "Sri Lanka",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/35577997/",
  },
  boardsRow: {
    src: boardsRow,
    alt: "A row of worn surfboards standing in the sand under a clear Sri Lankan sky",
    place: "Sri Lanka",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/35577998/",
  },
  ahangamaRide: {
    src: ahangamaRide,
    alt: "Surfer trimming along a clean turquoise wave at Ahangama",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/41610693/",
  },
  ahangamaKickout: {
    src: ahangamaKickout,
    alt: "Surfer kicking out over the back of a bright green wave at Ahangama",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/41610688/",
  },
  ahangamaSunsetRide: {
    src: ahangamaSunsetRide,
    alt: "Surfer crouched low on a wave at Ahangama under a pink sky",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/41790998/",
  },
  ahangamaBoardSunset: {
    src: ahangamaBoardSunset,
    alt: "Silhouette of a surfer holding a longboard at the water\u2019s edge at Ahangama",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/41790995/",
  },
  ahangamaSunsetSmall: {
    src: ahangamaSunsetSmall,
    alt: "Surfer riding a small evening wave at Ahangama",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/41790997/",
  },
  ahangamaLesson: {
    src: ahangamaLesson,
    alt: "Surfers carrying foam boards on their heads into the shallows at Ahangama",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11617733/",
  },
  ahangamaFriendsSunset: {
    src: ahangamaFriendsSunset,
    alt: "Friends standing in the shallows with surfboards at sunset in Ahangama",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/41791043/",
  },
  ahangamaPalmsGold: {
    src: ahangamaPalmsGold,
    alt: "Palms leaning over Ahangama Beach under a golden sky",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11629009/",
  },
  ahangamaBeach: {
    src: ahangamaBeach,
    alt: "Stilt-fishing poles in turquoise water beside the sand at Ahangama",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/35251716/",
  },
  ahangamaRest: {
    src: ahangamaRest,
    alt: "Surfer resting beside a longboard on pale sand at Ahangama",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/12265275/",
  },
  ahangamaRedSky: {
    src: ahangamaRedSky,
    alt: "Red evening clouds over surfers in the water at Ahangama",
    place: "Ahangama",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/41790999/",
  },
  kidSurf: {
    src: kidSurf,
    alt: "Boy in board shorts balancing on a soft-top board on a small wave in Sri Lanka",
    place: "Sri Lanka",
    exact: false,
    credit: "Atlantic Ambience",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11267363/",
  },
  walkBoards: {
    src: walkBoards,
    alt: "Two surfers wading through the shorebreak with boards in Sri Lanka",
    place: "Sri Lanka",
    exact: false,
    credit: "Atlantic Ambience",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11266598/",
  },
  coupleBoards: {
    src: coupleBoards,
    alt: "Couple running into the shallows with surfboards on a bright Sri Lankan beach",
    place: "Sri Lanka",
    exact: false,
    credit: "Atlantic Ambience",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11266596/",
  },
  surfSolo: {
    src: surfSolo,
    alt: "Surfer leaning into a turn on a soft morning wave in Sri Lanka",
    place: "Sri Lanka",
    exact: false,
    credit: "Inna Rabotyagina",
    license: PEXELS,
    source: "https://www.pexels.com/photo/7952882/",
  },
  surfRescue: {
    src: surfRescue,
    alt: "Surf rescue hut and boards in the shade of palms on a Sri Lankan beach",
    place: "Sri Lanka",
    exact: false,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/16053993/",
  },
  hiriketiyaBay: {
    src: hiriketiyaBay,
    alt: "Surfers spread across the turquoise horseshoe bay at Hiriketiya, from the air",
    place: "Hiriketiya",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/34218746/",
  },
  hiriketiyaHead: {
    src: hiriketiyaHead,
    alt: "Jungle headland and pale green water at the mouth of Hiriketiya Bay",
    place: "Hiriketiya",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/34218750/",
  },
  hiriketiyaTop: {
    src: hiriketiyaTop,
    alt: "Sunbathers and beach umbrellas on the sand at Hiriketiya, seen from above",
    place: "Hiriketiya",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/34218745/",
  },
  hiriketiyaForest: {
    src: hiriketiyaForest,
    alt: "Palm forest running down to the rocks beside Hiriketiya Beach",
    place: "Hiriketiya",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/34218742/",
  },
  mirissaCove: {
    src: mirissaCove,
    alt: "Palms on a red-earth headland above a small cove in Mirissa",
    place: "Mirissa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/35637889/",
  },
  mirissaBeach: {
    src: mirissaBeach,
    alt: "Wide sand and gentle waves in front of a green islet at Mirissa",
    place: "Mirissa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/330260/",
  },
  mirissaPalms: {
    src: mirissaPalms,
    alt: "Person standing among tall coconut palms on the hill at Mirissa",
    place: "Mirissa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/1005417/",
  },
  mirissaDawn: {
    src: mirissaDawn,
    alt: "Footprints crossing empty sand at Mirissa at sunrise",
    place: "Mirissa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/5675024/",
  },
  mirissaSunset: {
    src: mirissaSunset,
    alt: "Sun setting behind the headland at Mirissa Beach",
    place: "Mirissa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11981622/",
  },
  mirissaHill: {
    src: mirissaHill,
    alt: "Palms and visitors on the cliff edge above the sea at Mirissa",
    place: "Mirissa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/38450217/",
  },
  mirissaSecret: {
    src: mirissaSecret,
    alt: "Rocks and sand at Secret Beach in Mirissa",
    place: "Mirissa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/32574422/",
  },
  mirissaDusk: {
    src: mirissaDusk,
    alt: "Pink and blue evening light over wet sand at Mirissa",
    place: "Mirissa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/31564701/",
  },
  hikkaduwaPalms: {
    src: hikkaduwaPalms,
    alt: "Hammock slung between leaning palms on the beach at Hikkaduwa",
    place: "Hikkaduwa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11887209/",
  },
  hikkaduwaHammock: {
    src: hikkaduwaHammock,
    alt: "Palms and a hammock in front of breaking waves at Hikkaduwa",
    place: "Hikkaduwa",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/12543482/",
  },
  busSouthCoast: {
    src: busSouthCoast,
    alt: "Blue local bus signed for Ahangama, Galle and Hikkaduwa",
    place: "South coast",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/37892230/",
  },
  unawatunaWave: {
    src: unawatunaWave,
    alt: "Green wave peaking in front of the wooded hillside at Unawatuna",
    place: "Unawatuna",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/12475119/",
  },
  unawatunaDawn: {
    src: unawatunaDawn,
    alt: "Early light on quiet water at Unawatuna Beach",
    place: "Unawatuna",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11817435/",
  },
  unawatunaLeap: {
    src: unawatunaLeap,
    alt: "Silhouette of someone leaping into the sea against the sun at Unawatuna",
    place: "Unawatuna",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11616554/",
  },
  unawatunaSunset: {
    src: unawatunaSunset,
    alt: "Orange sun breaking through cloud over the sea at Unawatuna",
    place: "Unawatuna",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/11677392/",
  },
  arugamAerial: {
    src: arugamAerial,
    alt: "Rows of blue fishing boats on orange sand beside green surf at Arugam Bay, from above",
    place: "Arugam Bay",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/1998439/",
  },
  arugamWalk: {
    src: arugamWalk,
    alt: "Person walking the empty beach under palms at Arugam Bay",
    place: "Arugam Bay",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/2962392/",
  },
  arugamPalms: {
    src: arugamPalms,
    alt: "Coconut palms beside the ocean at Arugam Bay, from the air",
    place: "Arugam Bay",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/19984965/",
  },
  arugamNets: {
    src: arugamNets,
    alt: "Orange and green fishing nets piled on the beach at Arugam Bay",
    place: "Arugam Bay",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/14621236/",
  },
  arugamDogs: {
    src: arugamDogs,
    alt: "Two beach dogs on the sand at Arugam Bay at sunset",
    place: "Arugam Bay",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/10980920/",
  },
  arugamBayBeach: {
    src: arugamBayBeach,
    alt: "Long pale beach and blue sky at Arugam Bay",
    place: "Arugam Bay",
    exact: true,
    credit: "Kondephy",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Arugam_bay_beach.jpg",
  },
  eastPoint: {
    src: eastPoint,
    alt: "People swimming off a palm-covered point on Sri Lanka\u2019s east coast",
    place: "Eastern Province",
    exact: true,
    credit: "Shakir Mohamed",
    license: PEXELS,
    source: "https://www.pexels.com/photo/35511625/",
  },
  eastCove: {
    src: eastCove,
    alt: "Palms hanging over a small sandy cove on Sri Lanka\u2019s east coast",
    place: "Eastern Province",
    exact: true,
    credit: "Shakir Mohamed",
    license: PEXELS,
    source: "https://www.pexels.com/photo/35511613/",
  },
  pottuvilBeach: {
    src: pottuvilBeach,
    alt: "Waves breaking over a low rock shelf on the empty beach at Pottuvil",
    place: "Pottuvil",
    exact: true,
    credit: "Pexels contributor",
    license: PEXELS,
    source: "https://www.pexels.com/photo/34493678/",
  },
  whiskeyPoint1: {
    src: whiskeyPoint1,
    alt: "Curve of golden sand and boulders at Whiskey Point",
    place: "Whiskey Point",
    exact: true,
    credit: "Kalana Jayatilake",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Whiskey_Point_2.jpg",
  },
  whiskeyPoint2: {
    src: whiskeyPoint2,
    alt: "Small clean wave peeling towards the sand at Whiskey Point",
    place: "Whiskey Point",
    exact: true,
    credit: "Kalana Jayatilake",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Whiskey_Point_3.jpg",
  },
  whiskeyPoint3: {
    src: whiskeyPoint3,
    alt: "Fishing boats pulled up on the wide sand at Whiskey Point",
    place: "Whiskey Point",
    exact: true,
    credit: "Kalana Jayatilake",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Whiskey_Point_4.jpg",
  },
  panamaBeach1: {
    src: panamaBeach1,
    alt: "Surfer dropping into a wave beside granite boulders at Panama on the east coast",
    place: "Panama, south of Peanut Farm",
    exact: true,
    credit: "Steffen Schmitz",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Panama,_Beach,_2025-07_CN-01.jpg",
  },
  panamaBeach2: {
    src: panamaBeach2,
    alt: "Painted fishing boats and learner surfers on the beach at Panama",
    place: "Panama, south of Peanut Farm",
    exact: true,
    credit: "Steffen Schmitz",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Panama,_Beach,_2025-07_CN-04.jpg",
  },
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof images;
