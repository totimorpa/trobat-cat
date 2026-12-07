<div align="center">

# trobat.cat

**Lost something? Everything people find, in one place.**

A public lost-and-found register: whoever finds something logs it, whoever lost it searches by name,
category, date, place or on the map, and sees exactly where to pick it up.

[**trobat.cat**](https://trobat.cat) · [How it works](https://trobat.cat/en/com-funciona) · Catalan · Spanish · English

![trobat.cat home page](docs/home.png)

</div>

---

## Why

Things get lost everywhere: on the street, on public transport, in a bar, in a park, on the beach. When someone
finds them they end up in one of many places: a police station, a town hall's lost property office, a station,
a shop's drawer. Whoever lost it has no single place to look.

trobat.cat is that single place. It's inspired by South Korea's national lost-and-found portal and started as a
final-degree project (*Development of a web app to manage lost objects*, UPC). This repository is a complete
rebuild of it as a production-ready product.

## What's inside

This is a monorepo with two projects:

| Folder | What it is |
| --- | --- |
| [`trobat/`](trobat) | The web app: Next.js 16 + Postgres (Drizzle), deployed on Vercel at [trobat.cat](https://trobat.cat) |
| [`trobat-video/`](trobat-video) | The explainer and social videos, made in code with Remotion: real screen recordings, motion graphics, AI voice-over (ElevenLabs), music and subtitles |
| [`docs/`](docs) | Screenshots and images used in this README |

## The web app

<table>
<tr>
<td width="66%"><img src="docs/item.png" alt="Item page"></td>
<td width="34%"><img src="docs/mobile.png" alt="Mobile home page"></td>
</tr>
</table>

- **Search first.** Type what you lost and, optionally, where. The address search autocompletes streets,
  squares, stations and towns (OpenStreetMap via Photon) and filters results within 1 to 25 km.
- **Interactive map.** Explore by province and municipality (947 municipalities), with a count of items in each.
- **One page per item.** Photo, where and when it was found, where it's kept now (address, opening hours,
  directions in Google Maps), the proofs you'll be asked for, and a claim form.
- **Report a find in 4 steps.** No account needed: the finder gets a private management link to review claims,
  accept or reject them, and mark the item as returned. Private details (to verify the owner) are never shown publicly.
- **Staff panel** (`/admin`) for moderation, claims and support messages.
- **Three languages**: Catalan (default, `/`), Spanish (`/es`) and English (`/en`), including the videos.
- **Real by default, demo on demand.** The live site only shows real reports. A discreet "demo" switch in the
  footer shows 46 fictional items for presentations, with a banner so nobody confuses them with real ones.

![Search page in demo mode](docs/search.png)

**Stack:** Next.js 16 (App Router, Server Actions, Cache Components), React 19, Drizzle ORM on Postgres
(Neon in production, PGlite locally, so it runs with zero setup), Vercel Blob for photos, d3-geo + TopoJSON for the map,
Tailwind CSS 4, zod.

More in [`trobat/README.md`](trobat/README.md).

## The videos

<table>
<tr>
<td width="50%"><img src="docs/explainer-poster.jpg" alt="Explainer video"></td>
<td width="25%"><img src="docs/carousel-1.png" alt="Carousel post"></td>
<td width="25%"><img src="docs/carousel-2.png" alt="Carousel post"></td>
</tr>
</table>

Everything is generated from code, in three languages:

- **Explainer** (16:9, 70 s): published on the site's *How it works* page with WebVTT subtitles.
- **Three vertical social videos** (9:16, 25–30 s): *I lost something*, *I found something*, *What proofs will they ask for?*
- **Two six-slide carousels** (4:5) for Instagram.

The pipeline: Playwright records real screen captures of the site → the Codex CLI drives ElevenLabs for the
voice-over (with word timings) and music → Remotion composes scenes, captions and music → ffmpeg / Remotion
render the MP4s and PNGs. Finished files are in [`trobat-video/out/`](trobat-video/out).

More in [`trobat-video/README.md`](trobat-video/README.md).

## Quick start

```bash
cd trobat
npm install
npm run dev
```

Open http://localhost:3000. With no environment variables it uses an embedded Postgres (PGlite)
seeded with 46 fictional items (switch on *demo* in the footer to see them). The `/admin` password is `trobat-admin`.

## Licence

© 2026 trobat.cat. All rights reserved.
