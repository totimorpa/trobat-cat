# Tercer encàrrec d'àudio (trobat.cat): refer 12 frases

Igual que els anteriors: compte d'ElevenLabs, cap clau a fitxers ni a la sortida, treballa dins `audio/`.
Mateixes veus, models i configuració que abans (mira `audio/resultat.json` i `audio/resultat-2.json`):
ca = Artur (wbmsWCrRorQfV2e8Pva9), es = Pepe Hidalgo (Bjo910sM1tlOHJqsdAWP), en = George (JBFqnCBsd6RMkjVDRZzb), eleven_v4,
amb with-timestamps. "trobat.cat" es diu "trobat punt cat". Velocitat social 1.08 com abans; explicatiu 1.

Torna a generar NOMÉS aquests segments (el text nou ja és als guions) i sobreescriu l'MP3 i el JSON d'alineació:
- Explicatiu ca: `audio/voice/s3` i `audio/voice/s7` (text a `audio/guio.json`)
- Explicatiu es i en: `audio/explainer/<lang>/s3` i `s7` (text a `audio/guions.json` > explainer)
- Xarxes: `audio/social/perdut/<ca|es|en>/s3` i `audio/social/corea/<ca|es|en>/s4` (text a `audio/guions.json` > social)

Valida que cada fitxer existeixi, no estigui buit i que l'alineació correspongui al text nou.
En acabar, escriu `audio/resultat-3.json` amb la llista i les durades.
