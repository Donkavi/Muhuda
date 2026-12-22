# Muhuda Surf

Surf school and lesson booking site for Sri Lanka. Next.js 16, React 19, Tailwind 4, Framer Motion, GSAP and Leaflet.

```
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Admin area

```
npm run admin:password   # choose the password, typed privately
npm run demo:add         # fill the dashboard with made-up bookings, to show people
npm run demo:remove      # take them out again
```

Sign in at `/admin`. It is not linked from the public site and is hidden from search engines.

| Page | What it does |
| --- | --- |
| Dashboard | Revenue, lessons, guests, busiest beaches and times, over 30 days, 90 days or 12 months |
| Bookings | Confirm, suggest another time or beach, decline, cancel, reopen, add private notes, delete. Shows the exact words before they are sent |
| Calendar | Confirmed lessons, open requests and closed days by month |
| Messages | Messages from the contact page |
| Beaches | Close days, and replace today's forecast verdict with your own |
| Website | Prices, contact details, instructors with photos, guest reviews |
| Set-up | What is still missing before launch |

There is one shared password, which can also be changed under Set-up. Only a scrypt hash is stored, next to the bookings (collection `muhuda_admin`), and changing it signs everyone out. Every page and every action checks the session itself (`src/lib/admin/session.ts`). Sign-in attempts are limited in memory, per server process.

## Before launch

The Set-up page in the admin area lists what is missing. Settings go in `.env.local`, or your host's environment settings. Run `npm run demo:remove` before taking real bookings. See `.env.example`.

- `NEXT_PUBLIC_SITE_URL`: the live address, needed at build time. Links in guest emails use it.
- `MONGODB_URI`: required on hosts that wipe files, such as Vercel. Without it, everything is saved to `.data/`. Collections start with `muhuda_`, so the database can be shared with another app, but its own database and user are safer for a live site.
- `SMTP_*` and `MAIL_FROM`: emails to guests.
- `OPEN_METEO_API_KEY`: live surf conditions. The free service is for testing and non-commercial use, so on any address except localhost the conditions stay hidden until a paid key is set.

Still in code: the founding story (`src/app/(site)/about/page.tsx`), and session formats, group sizes and which beaches you serve (`src/data/lessons.ts`, `src/data/locations.ts`).

## Bookings

`POST /api/bookings` stores a request and never confirms it. A person decides in the admin area. The decision is saved first, then the guest is emailed, and the booking records whether that email was sent, failed or was off. If it did not go out, the admin page says so and offers WhatsApp with the message ready.

Guests get a private link, `/my-booking/...`, where they accept or refuse a suggested time, or cancel. Whoever has the link can answer. The wording is in `src/lib/bookings/letters.ts` and the rules are in `src/lib/bookings/service.ts`. **The team is not emailed about new requests**: they appear in the admin area, which refreshes itself every minute.

**Revenue** on the dashboard is the price shown to the guest, for confirmed lessons whose day has passed (`src/lib/admin/stats.ts`). It does not know whether anyone paid.

## Surf conditions and quiz

- `src/lib/surf/verdict.ts` turns wave size, period and wind into "Good for beginners this morning". The limits at the top are starting points: **have an instructor check them**, along with `faces` and `sheltered` for each beach in `src/data/locations.ts`.
- `src/lib/surf/forecast.ts` fetches from Open-Meteo at most every half hour for all visitors, and keeps the last forecast if the service is down.
- `src/lib/quiz.ts` holds the matching rules for Find my wave.

## Sound, sky and trainer

- **Ocean sound** (`src/lib/ocean-sound.ts`) is generated in the browser, so there is no audio file or licence. It is off until a visitor turns it on.
- **Sky** (`src/lib/sky.ts`) works out today's sunrise and sunset for the south coast and picks dawn, day, dusk or night. The four palettes are in `src/app/globals.css`; day is the brand palette. Use `ink`, `paper`, `card` and `accent` for anything on the page background, because these change at night. `ocean` and `foam` are for sections that are always dark.
- **Pop-up trainer** text is in `src/data/popup.ts`. It is general beginner technique: have a qualified instructor approve it before launch.

## Photos and video

Every photo is listed in `src/data/images.ts` with its place, photographer, licence and source. `exact: false` means the source names Sri Lanka but not the beach, and the site says so. Credits appear at `/credits`; the CC BY-SA photos there require that attribution. No verified photo of Midigama or Peanut Farm was found, so those pages show a labelled substitute.
