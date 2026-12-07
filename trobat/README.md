# trobat.cat: web app

A public register of lost and found items. Whoever finds something logs it; whoever lost it searches by name,
category, date, place or on the map of provinces and municipalities, and sees where to pick it up.

Live at [trobat.cat](https://trobat.cat) in Catalan, with [Spanish](https://trobat.cat/es) and
[English](https://trobat.cat/en) versions.

## Features

- **Home** with search (what + where) and an interactive map (4 provinces → 947 municipalities).
- **Search** with filters for text, category, place and radius (1/3/10/25 km), province, municipality, dates and
  status. A `TRB-XXXXXX` reference goes straight to the item.
- **Address autocomplete** (`/api/llocs`): [Photon](https://photon.komoot.io) (OpenStreetMap) with a geolocation
  button. The municipality is resolved on the server with point-in-polygon, and the exact point is stored so
  "Get directions" opens Google Maps at the right place. If Photon is down, it falls back to matching
  municipality names.
- **Item page**: photo, where and when it was found, where it's kept now (address, hours, directions), the proofs
  the custodian may ask for, and a claim form.
- **Report a find** in 4 steps, with a photo (resized in the browser) and private details used to verify the
  owner. No accounts: the finder gets a private management link.
- **Private management** (`/gestio/<token>`): see claims, accept or reject them, mark the item as returned, delete it.
- **Support** form and FAQ (including "I have no proof").
- **Staff panel** (`/admin`): items, moderation, claims and support messages, filterable by real or demo data.
- **Privacy**: contact data and private details are never shown publicly (`toPublic()` strips them).
- **Demo mode**: a discreet footer switch sets the `trobat_demo` cookie and shows only fictional items
  (`is_demo = true`), with a banner. Real visitors only ever see real reports.
- **i18n**: Catalan at `/`, Spanish at `/es`, English at `/en`. `src/proxy.ts` rewrites unprefixed paths to `/ca`.

## Stack

Next.js 16 (App Router, Server Actions, Cache Components), React 19, Drizzle ORM on Postgres, Vercel Blob for
photos, d3-geo + TopoJSON for the map (IGN data via `es-atlas`), Tailwind CSS 4, zod.

## Run locally

```bash
npm install
npm run dev
```

It works with no environment variables at all. The database is **PGlite** (Postgres running inside Node, stored
in `.data/pglite`), migrated and seeded with 46 demo items on first run. Photos go to `.data/uploads`. The
`/admin` password is `trobat-admin`.

If `.env.local` has a `DATABASE_URL`, that database is used instead. Production credentials live in `.env.vercel`
(not loaded by `next dev`) so you never write to the real database by accident. See [`.env.example`](.env.example)
for every variable.

## Deploy (Vercel)

1. `vercel link`, then add Postgres: `vercel integration add neon`.
2. Create photo storage: `vercel blob create-store trobat-fotos --access public --yes`.
3. Set `ADMIN_PASSWORD` and `SESSION_SECRET` (`vercel env add ...`).
4. Run migrations (and optionally the demo data):
   ```bash
   vercel env pull .env.vercel --yes
   npm run db:migrate   # reads DATABASE_URL from .env.vercel
   npm run db:seed      # optional: fictional demo items
   ```
5. `vercel deploy --prod`, then add the domain: `vercel domains add trobat.cat trobat`.

## Structure

```
src/app/[lang]/       pages: home, cerca (search), objecte (item), reportar (report),
                      gestio (manage), suport (support), com-funciona (how it works), privacitat, admin
src/app/actions.ts    every write (validated with zod)
src/app/api/llocs/    address autocomplete + reverse geocoding
src/proxy.ts          locale routing
src/i18n/dict.ts      all copy in ca / es / en
src/lib/db/           Drizzle schema, connection (Postgres or PGlite) and demo data
src/lib/queries.ts    reads; toPublic() strips private fields
src/lib/geo-server.ts point → municipality
src/components/       map, cards, location search, municipality picker...
scripts/build-geo.ts  builds the simplified map from es-atlas (npm run geo)
drizzle/              SQL migrations
public/video/         the explainer video in 3 languages (+ posters and subtitles)
```

## Roadmap

- Email notifications (to the finder when a claim arrives, and saved-search alerts). Needs an email provider
  such as Resend.
- Accounts for lost property offices and police forces, instead of a single admin password.
