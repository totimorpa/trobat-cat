# Segon encàrrec d'àudio (trobat.cat)

Igual que l'anterior: fes servir el compte d'ElevenLabs, no escriguis cap clau a cap fitxer ni a la sortida,
i treballa dins `audio/`. Els guions són a `audio/guions.json`.

## 1. Veus
Per a cada guió i idioma, genera un MP3 per segment AMB alineació de caràcters (with-timestamps), igual que
`audio/voice/s1.mp3` + `s1.json`:

- Vídeo explicatiu: `audio/explainer/<lang>/<id>.mp3` i `.json` per a `es` i `en` (el català ja existeix, no el refacis).
- Vídeos per a xarxes: `audio/social/<video>/<lang>/<id>.mp3` i `.json` per als 4 vídeos (perdut, trobat, corea, proves)
  i els 3 idiomes (ca, es, en).

Veus (sempre la mateixa veu per idioma, en tots els fitxers d'aquell idioma):
- `ca`: la mateixa que vas fer servir abans ("Artur - Warm Native Catalan", voice_id wbmsWCrRorQfV2e8Pva9, model eleven_v4).
- `es`: una veu nativa de castellà peninsular (d'Espanya, no llatinoamericana), càlida i propera, to semblant a l'Artur.
- `en`: una veu nativa anglesa natural i propera (britànica o americana neutra), to semblant.
- Per als vídeos de xarxes, el ritme pot ser una mica més viu que a l'explicatiu, però sense sonar a anunci cridaner.
- "trobat.cat" s'ha de pronunciar sempre com "trobat punt cat" (també en castellà i anglès).

## 2. Música per a xarxes
Una pista instrumental d'uns 40 segons a `audio/music/social.mp3`: electrònica minimalista més enèrgica que la
primera (~115 BPM), elegant, amb un inici que enganxi des del primer segon i un final net. Sense veu.

## 3. Resum
Escriu `audio/resultat-2.json` amb la llista de fitxers i durades (ffprobe), veus i models fets servir, i problemes.
Valida que cada MP3 no sigui buit i que cada JSON d'alineació correspongui al text.
