// Fills the admin area with made-up bookings for showing the site to people.
//   npm run demo:add      adds them (and replaces any demo data from before)
//   npm run demo:remove   removes them. Real bookings are never touched
// Every record is marked demo: true. Names are invented, addresses end in example.com and phone numbers are ones reserved for fiction.
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import mongoose from "mongoose";

const mode = process.argv[2];
if (!["add", "remove"].includes(mode)) { console.error("Use: npm run demo:add or npm run demo:remove"); process.exit(1); }
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (!process.env.MONGODB_URI) { console.error("Set MONGODB_URI in .env.local first."); process.exit(1); }

// The same sequence every time, so the story in the charts does not change between runs
let seed = 20261222;
const random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const pick = (list) => list[Math.floor(random() * list.length)];
const weighted = (pairs) => { let n = random() * pairs.reduce((s, [, w]) => s + w, 0); for (const [v, w] of pairs) if ((n -= w) < 0) return v; return pairs[0][0]; };

const PRICE = { beginner: 30, intermediate: 40, advanced: 55, private: 60, group: 25, kids: 25 };
const PLACES = {
  south: [["weligama", 38], ["hiriketiya", 17], ["ahangama", 15], ["hikkaduwa", 13], ["midigama", 8], ["mirissa", 5], ["unawatuna", 4]],
  east: [["arugam-bay", 52], ["whiskey-point", 28], ["peanut-farm", 10], ["pottuvil", 10]],
};
const OFFERED = {
  weligama: ["beginner", "intermediate", "private", "group", "kids"], mirissa: ["intermediate", "private"], ahangama: ["beginner", "intermediate", "advanced", "private", "group"],
  midigama: ["intermediate", "advanced", "private"], hiriketiya: ["beginner", "intermediate", "private", "group", "kids"], unawatuna: ["beginner", "kids", "private"], hikkaduwa: ["beginner", "intermediate", "advanced", "private", "group"],
  "arugam-bay": ["beginner", "intermediate", "advanced", "private", "group", "kids"], pottuvil: ["intermediate", "private"], "whiskey-point": ["beginner", "intermediate", "private", "group", "kids"], "peanut-farm": ["intermediate", "private"],
};
const LESSONS = [["beginner", 40], ["group", 17], ["private", 15], ["intermediate", 15], ["kids", 8], ["advanced", 5]];
/** How busy each month is, January first. The south fills the winter and the east fills the summer. */
const BUSY = [34, 32, 27, 17, 13, 18, 26, 28, 16, 7, 18, 32];
const FIRST = ["Amelia", "Lukas", "Sofia", "Oliver", "Hannah", "Mateo", "Freya", "Jonas", "Priya", "Tom", "Elena", "Noah", "Chloe", "Finn", "Nadia", "Ben", "Isla", "Marco", "Yuki", "Emma", "Liam", "Clara", "Arjun", "Zoe", "Hugo", "Maya", "Sam", "Ines", "Leo", "Dilani", "Kasun", "Ruby"];
const LAST = ["Hartwell", "Brandt", "Moreau", "Lindqvist", "Okafor", "Castellano", "Whitcombe", "Vogel", "Raman", "Ferreira", "Aldridge", "Novak", "Jansen", "Perera", "Takeda", "Delacroix", "Osborne", "Silva", "Keller", "Marlowe", "Nyberg", "Rossi", "Fernando", "Beaumont"];
const NOTES = ["", "", "", "", "First time on a board.", "Celebrating a birthday!", "We can swim well.", "One of us is left-handed, if that matters.", "Would love some photos.", "A bit nervous about waves.", "Staying nearby, we can walk over.", "Surfed twice in Portugal."];
const phone = () => pick([`+44 7700 900${whole(100, 999)}`, `+1 202 555 01${whole(10, 99)}`, `+61 491 570 ${pick(["006", "156", "157", "158", "159", "110"])}`]);

const DAY = 86_400_000;
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());
const start = Date.parse(`${today}T00:00:00Z`);
const day = (n) => new Date(start + n * DAY).toISOString().slice(0, 10);
const used = new Set();
const reference = () => { for (;;) { const r = `MHD-${Array.from({ length: 6 }, () => pick([..."23456789ABCDEFGHJKLMNPQRSTUVWXYZ"])).join("")}`; if (!used.has(r)) { used.add(r); return r; } } };

function booking(offset, status) {
  const date = day(offset);
  const month = Number(date.slice(5, 7));
  const coast = month >= 5 && month <= 9 ? (random() < 0.86 ? "east" : "south") : month === 10 ? (random() < 0.4 ? "east" : "south") : "south";
  const location = weighted(PLACES[coast]);
  const lesson = weighted(LESSONS.filter(([l]) => OFFERED[location].includes(l)));
  const participants = lesson === "group" ? whole(3, 7) : lesson === "private" ? whole(1, 2) : lesson === "kids" ? whole(1, 3) : weighted([[1, 45], [2, 42], [3, 9], [4, 4]]);
  const level = lesson === "private" ? pick({ weligama: ["beginner", "intermediate"], hiriketiya: ["beginner", "intermediate"], "whiskey-point": ["beginner", "intermediate"], unawatuna: ["beginner"] }[location] ?? ["intermediate"]) : lesson === "group" ? pick(["beginner", "beginner", "intermediate"]) : lesson === "kids" ? "beginner" : lesson;
  const time = weighted([["morning", 44], ["sunrise", 30], ["afternoon", 20], ["flexible", 6]]);
  const name = `${pick(FIRST)} ${pick(LAST)}`;

  // Requests arrive days or weeks before the lesson, never in the future
  const now = Date.now();
  const asked = status === "requested" || status === "suggested" ? now - whole(40, 60 * 44) * 60_000 : Math.min(now - whole(3, 30) * 3_600_000, start + offset * DAY - whole(3, 32) * DAY + whole(1, 15) * 3_600_000);
  const answered = Math.min(now - 20 * 60_000, asked + whole(25, 60 * 9) * 60_000);
  const iso = (ms) => new Date(ms).toISOString();
  const events = [{ at: iso(asked), by: "guest", type: "requested", message: "" }];
  let suggestion = null;
  if (status === "suggested") {
    suggestion = { location, date: day(offset + 1), time: "sunrise", message: "The wind is lighter at sunrise the next day." };
    events.push({ at: iso(answered), by: "team", type: "suggested", message: suggestion.message });
  }
  if (status === "confirmed") events.push({ at: iso(answered), by: "team", type: "confirmed", message: random() < 0.3 ? "Meet us by the board racks." : "" });
  if (status === "declined") events.push({ at: iso(answered), by: "team", type: "declined", message: "Our instructors are already full that day." });
  if (status === "cancelled") events.push({ at: iso(answered), by: "team", type: "confirmed", message: "" }, { at: iso(Math.min(now - 10 * 60_000, answered + whole(5, 40) * 3_600_000)), by: "guest", type: "cancelled", message: pick(["", "Our plans changed, sorry!"]) });

  return {
    reference: reference(), status, paymentStatus: "not_required", location, lesson, date, time, participants, level,
    name, email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`, phone: phone(), notes: pick(NOTES),
    estimate: { amount: PRICE[lesson] * participants, currency: "USD", isSample: false },
    createdAt: iso(asked), version: events.length - 1, token: randomBytes(18).toString("base64url"), suggestion, note: "", events, demo: true,
  };
}

function demo() {
  const rows = [];
  // Two years of history, growing over time
  for (let n = -745; n < 0; n++) {
    const date = day(n);
    const weekend = [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay()) ? 1.45 : 0.85;
    const growth = 0.62 + ((n + 745) / 745) * 0.5;
    let expected = (BUSY[Number(date.slice(5, 7)) - 1] / 30) * weekend * growth;
    while (expected > 0) { if (random() < expected) rows.push(booking(n, weighted([["confirmed", 86], ["cancelled", 8], ["declined", 6]]))); expected -= 1; }
  }
  for (const n of [0, 0, 1, 1, 2, 3, 3, 4, 5, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 17, 19, 22, 26, 31]) rows.push(booking(n, "confirmed"));
  for (const n of [2, 4, 5, 8, 9, 13, 18]) rows.push(booking(n, "requested"));
  for (const n of [3, 6, 11]) rows.push(booking(n, "suggested"));
  return rows;
}

const ago = (hours) => new Date(Date.now() - hours * 3_600_000).toISOString();
const messages = [
  ["Hannah Vogel", "Do you have wetsuits for children, or is the water warm enough without?", 3, false],
  ["Tom Aldridge", "We are a group of nine for a company trip in February. Can you take us all at once?", 9, false],
  ["Elena Rossi", "Is Weligama a good choice in March if I have never surfed before?", 26, false],
  ["Arjun Raman", "Can I leave my bag somewhere safe during the lesson?", 71, true],
  ["Freya Lindqvist", "Thank you for a brilliant morning. How do we send you our photos?", 140, true],
].map(([name, message, hours, done]) => ({ id: crypto.randomUUID(), name, email: `${name.toLowerCase().replace(" ", ".")}@example.com`, message, createdAt: ago(hours), done, demo: true }));

try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
} catch {
  console.error("The database did not answer. Nothing was changed. Check MONGODB_URI and your connection.");
  process.exit(1);
}
const prefix = process.env.MONGODB_PREFIX || "muhuda_";
const bookings = mongoose.connection.collection(`${prefix}bookings`);
const inbox = mongoose.connection.collection(`${prefix}messages`);
const [a, b] = await Promise.all([bookings.deleteMany({ demo: true }), inbox.deleteMany({ demo: true })]);
if (mode === "add") {
  const rows = demo();
  await bookings.insertMany(rows);
  await inbox.insertMany(messages);
  console.log(`Added ${rows.length} demo bookings and ${messages.length} messages.`);
} else {
  console.log(`Removed ${a.deletedCount} demo bookings and ${b.deletedCount} messages.`);
}
await mongoose.disconnect();
