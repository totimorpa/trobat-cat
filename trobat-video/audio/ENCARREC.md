# Encàrrec d'àudio per al vídeo de trobat.cat

Fes servir el compte d'ElevenLabs al qual tens accés. No escriguis cap clau d'API en cap fitxer ni a la sortida.

## 1. Veu en off (català)
- Llegeix `guio.json`. Per a CADA segment genera un MP3 separat: `audio/voice/<id>.mp3` (44.1 kHz, 128 kbps o més).
- Idioma: català, pronúncia nativa (cal que diguin "trobat punt cat" bé). Tria un model que suporti el català
  (per exemple `eleven_v3` o el millor multilingüe disponible) i una veu càlida, propera, de to informatiu i pausat,
  com un anunci de servei públic modern. Fes servir la MATEIXA veu i configuració per a tots els segments.
- Si l'API ho permet, fes servir l'endpoint amb marques de temps (with-timestamps) i desa l'alineació de caràcters
  de cada segment a `audio/voice/<id>.json` (camps characters, character_start_times_seconds, character_end_times_seconds).
- Escolta/valida que cada fitxer no estigui buit i que la durada sigui raonable.

## 2. Música de fons
- Genera una pista instrumental (sense veu) d'uns 100 segons a `audio/music/bed.mp3`: electrònica minimalista,
  tecnològica però elegant i càlida, pulsació suau ~100 BPM, sense percussió agressiva, apta per anar sota una veu.
  Fes servir la generació de música d'ElevenLabs si hi tens accés; si no, la generació d'efectes de so per fer un
  loop ambient, i indica-ho.

## 3. Resum
En acabar, escriu `audio/resultat.json` amb la llista de fitxers, la durada de cada un en segons (fes servir ffprobe,
que està instal·lat), el model i el nom de la veu fets servir, i qualsevol problema.
