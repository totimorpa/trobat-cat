# trobat.cat: videos

The explainer video, the vertical social videos and the carousel posts for [trobat.cat](https://trobat.cat),
all made in code with [Remotion](https://remotion.dev), in Catalan, Spanish and English.

## Output

| File | Format |
| --- | --- |
| `../trobat/public/video/com-funciona-{ca,es,en}.mp4` | Explainer, 1600×900, 70 s, with `.vtt` subtitles (shown on the site) |
| `out/xarxes/{ca,es,en}/{perdut,trobat,proves}.mp4` | Vertical social videos, 1080×1920, 25–30 s, burned-in captions |
| `out/carrusels/{ca,es,en}/{perdut,trobat}-{1..6}.png` | Instagram carousels, 1080×1350 |

Social videos: **perdut** ("I lost something"), **trobat** ("I found something"), **proves** ("What proofs will
they ask for?").

## How it's made

1. **Screen recordings**: `capture/record.mjs` drives Chrome with `playwright-core` against a running copy of
   the site, records with the CDP screencast and an injected cursor, and assembles 30 fps MP4s with ffmpeg into
   `public/clips/` (desktop 1440×900 and mobile 390×844 clips, per language).
2. **Voice and music**: the scripts are in `audio/guio.json` and `audio/guions.json`. The briefs in
   `audio/ENCARREC*.md` were given to the Codex CLI, which used ElevenLabs to generate one MP3 per line with
   character-level timestamps (`eleven_v4`, one native voice per language) and the music beds in `audio/music/`.
   No API keys are stored in this repo.
3. **Timelines**: `capture/timelines.mjs` turns the audio durations and alignments into
   `src/data/timelines.json` (scene timings and word-by-word captions). `capture/clips.mjs` records clip
   lengths, `capture/vtt.mjs` writes the WebVTT subtitles, and `capture/geo.mjs` builds the SVG map paths.
4. **Composition**: `src/Root.tsx` registers every composition: `explainer-{lang}`, `social-{video}-{lang}` and
   `carousel-{id}-{lang}-{n}`. Scenes are in `src/scenes/` and `src/social/`, copy in `src/texts.ts`, and
   colours and type in `src/theme.ts`.
5. **Render**: `capture/render.mjs` bundles the project and renders with retries.

## Commands

Requires Node 22+, ffmpeg and Google Chrome.

```bash
npm install
npx remotion studio                         # preview every composition
node capture/record.mjs                     # re-record clips (site running at BASE, default http://localhost:3100)
node capture/timelines.mjs && node capture/vtt.mjs
node capture/render.mjs all                 # or: carousels | social | explainer, optionally + lang
```

`capture/geo.mjs` reads the map data from the sibling `../trobat` project, so install that one too.
