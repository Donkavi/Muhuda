# Muhuda Surf

Surf school and lesson booking site for Sri Lanka. Next.js 16, React 19, Tailwind 4, Framer Motion, GSAP and Leaflet.

```
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Before launch

The site never invents facts about the business. Anything unknown is visibly tagged on the page. Replace it here:

| What | Where |
| --- | --- |
| WhatsApp, email, address, Instagram, Facebook | `src/data/site.ts` (null means "To be added") |
| Prices (all samples) | `src/data/lessons.ts` |
| Instructor names, portraits, experience | `src/data/instructors.ts`, then set `isPlaceholder: false` |
| Guest reviews | `src/data/testimonials.ts` |
| Founding story | `src/app/about/page.tsx` |
| Session formats, group sizes, which beaches you serve | `src/data/lessons.ts`, `src/data/locations.ts` |

Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_SITE_URL`: the live address. Canonical links, share images and the sitemap use it at build time.
- `MONGODB_URI`: required on serverless hosts such as Vercel. Without it, requests are saved to `.data/*.json`, which is meant for local development.

## Bookings

`POST /api/bookings` validates the request, stores it with status `requested` and returns a reference such as `MHD-7K2QXA`. It never confirms a lesson, and **nobody is notified yet**: add an email or WhatsApp notification in `src/lib/bookings/service.ts`.

All storage goes through `BookingRepository` in `src/lib/bookings/repository.ts`. It already has `listForDay` (for availability) and `setStatus` (for confirming), and each record carries a `paymentStatus`, so an admin screen or payment provider can be added without changing the pages.

## Photos and video

Every photo is listed in `src/data/images.ts` with its place, photographer, licence and source. `exact: false` means the source names Sri Lanka but not the beach, and the site says so. Credits appear at `/credits`; the CC BY-SA photos there require that attribution. No verified photo of Midigama or Peanut Farm was found, so those pages show a labelled substitute.
