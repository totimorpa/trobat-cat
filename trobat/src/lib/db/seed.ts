import { count, eq } from "drizzle-orm";
import type { DB } from "./index";
import { items, claims } from "./schema";
import { buildSearchText, newRef, newToken } from "../ids";
import { municipi } from "../catalog";

/**
 * Dades de DEMOSTRACIÓ. Són fictícies: serveixen perquè el mapa i el cercador
 * no estiguin buits en local. Es poden esborrar des de /admin.
 */
type Seed = {
  t: string;
  c: string;
  d: string;
  priv: string;
  m: string;
  place: string;
  ago: number;
  ct: string;
  cn?: string;
  ca?: string;
  ch?: string;
  cp?: string;
  st?: string;
};

const OFI = (town: string) => ({
  ct: "oficina",
  cn: `Oficina d'objectes trobats de ${town}`,
  ca: "Edifici de serveis municipals, planta baixa",
  ch: "De dilluns a divendres, de 9 a 14 h",
  cp: "",
});
const POL = (town: string) => ({
  ct: "policia",
  cn: `Policia Local de ${town}`,
  ca: "Comissaria central, atenció ciutadana",
  ch: "Cada dia, 24 h",
  cp: "",
});

const SEEDS: Seed[] = [
  { t: "Cartera de pell marró", c: "cartera", d: "Cartera plegable de pell marró fosc, força gastada a les vores.", priv: "Dins: DNI, targeta sanitària i una foto petita d'un gos.", m: "08019", place: "Estació de Sants, vestíbul principal", ago: 1, ...OFI("Barcelona") },
  { t: "iPhone amb funda verda", c: "mobil", d: "Mòbil amb funda de silicona verd oliva. Pantalla amb una esquerda a la cantonada.", priv: "Fons de pantalla: una platja. Adhesiu a la part de dins de la funda.", m: "08019", place: "Línia L3, parada Liceu", ago: 2, ct: "transport", cn: "Atenció al client del metro", ca: "Vestíbul de l'estació de Diagonal", ch: "De dilluns a divendres, de 8 a 20 h" },
  { t: "Clauer amb tres claus i un ós de fusta", c: "claus", d: "Tres claus (una de seguretat) en un clauer amb un ós petit de fusta.", priv: "Una de les claus té una marca de pintura blava.", m: "08019", place: "Parc de la Ciutadella, prop del llac", ago: 3, ...POL("Barcelona") },
  { t: "Motxilla negra amb portàtil", c: "bosses", d: "Motxilla negra de tela tècnica. Dins hi ha un ordinador portàtil.", priv: "Model i número de sèrie del portàtil; apunts de la universitat a dins.", m: "08019", place: "Biblioteca, segona planta", ago: 5, ct: "establiment", cn: "Biblioteca de barri", ca: "Mostrador de préstec", ch: "De dilluns a dissabte, de 10 a 20.30 h" },
  { t: "Ulleres graduades de pasta negra", c: "ulleres", d: "Ulleres de pasta negra en una funda dura gris.", priv: "Nom de l'òptica gravat a la funda.", m: "08019", place: "Autobús V15", ago: 6, ct: "transport", cn: "Objectes trobats d'autobusos", ca: "Centre d'atenció al client", ch: "De dilluns a divendres, de 9 a 17 h" },
  { t: "Passaport", c: "documentacio", d: "Passaport estranger, tapa vermella.", priv: "Nom i nacionalitat del titular.", m: "08019", place: "Plaça de Catalunya", ago: 8, ...POL("Barcelona"), st: "retornat" },
  { t: "Auriculars sense fil blancs", c: "electronica", d: "Estoig d'auriculars blancs amb un adhesiu d'una maduixa.", priv: "Nom del dispositiu en connectar-los per Bluetooth.", m: "08101", place: "Rambla Just Oliveras", ago: 2, ...OFI("l'Hospitalet de Llobregat") },
  { t: "Paraigua llarg de ratlles", c: "altres", d: "Paraigua llarg amb ratlles blaves i blanques, mànec de fusta.", priv: "", m: "08101", place: "Estació de Bellvitge", ago: 4, ct: "transport", cn: "Atenció al client de l'estació", ca: "Taquilles de l'estació", ch: "Cada dia, de 6 a 22 h" },
  { t: "Rellotge daurat de dona", c: "joies", d: "Rellotge daurat amb corretja metàl·lica fina.", priv: "Gravat a la part posterior.", m: "08187", place: "Mercat Central", ago: 3, ...OFI("Sabadell") },
  { t: "Bicicleta infantil vermella", c: "altres", d: "Bicicleta de nen, roda 16, vermella amb rodetes laterals.", priv: "", m: "08187", place: "Parc Catalunya", ago: 10, ...POL("Sabadell") },
  { t: "Jaqueta texana", c: "roba", d: "Jaqueta texana talla M amb pegats a les mànigues.", priv: "Què hi ha a la butxaca interior.", m: "08279", place: "Raval de Montserrat", ago: 2, ct: "establiment", cn: "Cafeteria del Raval", ca: "Raval de Montserrat", ch: "De 8 a 21 h" },
  { t: "Targeta de transport amb funda", c: "documentacio", d: "Targeta de transport personalitzada dins una funda de plàstic groga.", priv: "Nom i foto de la targeta.", m: "08279", place: "Estació Terrassa Rambla", ago: 1, ct: "transport", cn: "Atenció al client de l'estació", ca: "Vestíbul de l'estació", ch: "De dilluns a divendres, de 7 a 21 h" },
  { t: "Cotxet de bebè plegable", c: "altres", d: "Cotxet gris plegable.", priv: "", m: "08015", place: "Platja de Badalona, passeig", ago: 6, ...POL("Badalona") },
  { t: "Samsung Galaxy negre", c: "mobil", d: "Mòbil negre sense funda, sona sovint.", priv: "Contactes recents; foto de la pantalla de bloqueig.", m: "08121", place: "Riera de Mataró", ago: 2, ...OFI("Mataró") },
  { t: "Bossa de mà de pell blava", c: "bosses", d: "Bossa de mà blava marí, amb cremallera daurada.", priv: "Contingut: agenda, pintallavis, ulleres de sol.", m: "08113", place: "Estació de Manresa", ago: 4, ...OFI("Manresa") },
  { t: "Anell de plata", c: "joies", d: "Anell de plata amb una pedra blava petita.", priv: "Inscripció a l'interior.", m: "08307", place: "Platja de Sant Sebastià", ago: 7, ...POL("Vilanova i la Geltrú") },
  { t: "Gorra i bufanda", c: "roba", d: "Gorra de llana gris i bufanda a joc.", priv: "", m: "08217", place: "Cinema del centre", ago: 3, ct: "establiment", cn: "Taquilla del cinema", ca: "Carrer Major", ch: "De 16 a 23 h" },
  { t: "DNI i carnet de conduir", c: "documentacio", d: "Dos documents d'identitat dins una funda transparent.", priv: "Nom del titular.", m: "17079", place: "Pont de les Peixateries Velles", ago: 1, ...OFI("Girona") },
  { t: "Càmera de fotos compacta", c: "electronica", d: "Càmera compacta platejada amb corretja negra.", priv: "Fotos de la targeta de memòria.", m: "17079", place: "Barri Vell, escales de la Catedral", ago: 5, ...POL("Girona") },
  { t: "Motxilla infantil de dinosaures", c: "bosses", d: "Motxilla petita verda amb dibuixos de dinosaures.", priv: "Nom escrit a l'etiqueta.", m: "17079", place: "Parc de la Devesa", ago: 2, ct: "particular" },
  { t: "Claus de cotxe", c: "claus", d: "Clau de cotxe amb comandament i una clau petita.", priv: "Marca del cotxe.", m: "17066", place: "Port de Figueres, aparcament", ago: 4, ...OFI("Figueres") },
  { t: "Ulleres de sol", c: "ulleres", d: "Ulleres de sol amb muntura de carei.", priv: "", m: "17079", place: "Estació d'autobusos", ago: 9, ...OFI("Girona"), st: "retornat" },
  { t: "Tauleta amb funda de tela", c: "electronica", d: "Tauleta amb funda de tela gris.", priv: "Fons de pantalla i nom del dispositiu.", m: "17095", place: "Platja Gran de Lloret", ago: 3, ...POL("Lloret de Mar") },
  { t: "Collaret amb medalla", c: "joies", d: "Collaret de cadena fina amb una medalla rodona.", priv: "Gravat de la medalla.", m: "17023", place: "Passeig Marítim de Blanes", ago: 6, ct: "particular" },
  { t: "Cartera de tela vermella", c: "cartera", d: "Cartera petita de tela amb velcro.", priv: "Contingut i targetes.", m: "25120", place: "Carrer Major de Lleida", ago: 2, ...OFI("Lleida") },
  { t: "Mòbil amb funda de flors", c: "mobil", d: "Mòbil amb funda transparent i flors seques a dins.", priv: "Foto de la pantalla de bloqueig.", m: "25120", place: "Estació de Lleida Pirineus", ago: 1, ct: "transport", cn: "Atenció al client de l'estació", ca: "Vestíbul principal", ch: "Cada dia, de 6 a 22 h" },
  { t: "Guants d'esquí", c: "roba", d: "Guants d'esquí negres i grocs.", priv: "", m: "25243", place: "Telecadira, estació d'esquí", ago: 4, ct: "establiment", cn: "Punt d'informació de l'estació d'esquí", ca: "Edifici de serveis, cota 1.500", ch: "En temporada, de 9 a 17 h" },
  { t: "Bastó de caminar plegable", c: "altres", d: "Bastó de muntanya d'alumini plegable.", priv: "", m: "25203", place: "Parc del Segre", ago: 11, ct: "particular" },
  { t: "Carnet d'estudiant", c: "documentacio", d: "Carnet universitari dins un porta-targetes.", priv: "Nom i universitat.", m: "25120", place: "Campus de Cappont", ago: 5, ct: "establiment", cn: "Consergeria del campus", ca: "Edifici principal", ch: "De dilluns a divendres, de 8 a 21 h" },
  { t: "Clauer de pell amb dues claus", c: "claus", d: "Clauer de pell marró amb dues claus planes.", priv: "Inicials gravades al clauer.", m: "43148", place: "Rambla Nova", ago: 2, ...OFI("Tarragona") },
  { t: "Motxilla de platja", c: "bosses", d: "Motxilla de ratlles amb tovallola i crema solar.", priv: "", m: "43148", place: "Platja del Miracle", ago: 7, ...POL("Tarragona") },
  { t: "Portàtil en una funda gris", c: "electronica", d: "Ordinador portàtil dins una funda de neoprè gris.", priv: "Usuari de la sessió i número de sèrie.", m: "43123", place: "Plaça del Mercadal", ago: 3, ...OFI("Reus") },
  { t: "Cartera negra amb cremallera", c: "cartera", d: "Moneder llarg negre amb cremallera.", priv: "Quantitat de diners i targetes.", m: "43155", place: "Mercat municipal", ago: 4, ...OFI("Tortosa") },
  { t: "Rellotge esportiu", c: "electronica", d: "Rellotge intel·ligent amb corretja taronja.", priv: "Nom del perfil vinculat.", m: "43905", place: "Passeig de Jaume I", ago: 1, ...POL("Salou") },
  { t: "Jaqueta de plomes blau marí", c: "roba", d: "Jaqueta de plomes lleugera, talla L.", priv: "Contingut de les butxaques.", m: "43038", place: "Platja de Cambrils", ago: 8, ct: "particular" },
  { t: "Patinet elèctric", c: "altres", d: "Patinet elèctric negre, plegat.", priv: "Número de sèrie sota la base.", m: "08205", place: "Estació de Sant Cugat", ago: 2, ...POL("Sant Cugat del Vallès") },
  { t: "Llibreta i estoig", c: "altres", d: "Llibreta de tapes negres i estoig de cremallera.", priv: "Què hi ha escrit a la primera pàgina.", m: "08096", place: "Biblioteca municipal", ago: 6, ct: "establiment", cn: "Biblioteca municipal", ca: "Taulell d'informació", ch: "De dilluns a divendres, de 15.30 a 20.30 h" },
  { t: "Arracades de perles", c: "joies", d: "Parell d'arracades amb perla petita.", priv: "", m: "08073", place: "Parc de Can Mercader", ago: 4, ...OFI("Cornellà de Llobregat") },
  { t: "Paraigua plegable negre", c: "altres", d: "Paraigua petit plegable amb funda.", priv: "", m: "08298", place: "Plaça Major de Vic, mercat", ago: 2, ...OFI("Vic") },
  { t: "Cartera amb targetes", c: "cartera", d: "Cartera prima de pell negra.", priv: "Nom de les targetes.", m: "17114", place: "Firal d'Olot", ago: 3, ...POL("Olot") },
  { t: "Casc de bicicleta", c: "altres", d: "Casc blanc de bicicleta de carretera.", priv: "Adhesiu a l'interior.", m: "17141", place: "Estany de Puigcerdà", ago: 5, ct: "particular" },
  { t: "Bossa de tela amb llibres", c: "bosses", d: "Bossa de cotó cru amb dos llibres.", priv: "Títols dels llibres.", m: "08270", place: "Passeig de la Ribera", ago: 1, ...OFI("Sitges") },
  { t: "Mòbil plegable", c: "mobil", d: "Mòbil plegable de color lila.", priv: "Foto de la pantalla exterior.", m: "43014", place: "Passeig del riu Ebre", ago: 4, ...POL("Amposta") },
  { t: "Claus amb clauer d'un equip de futbol", c: "claus", d: "Quatre claus amb un clauer d'escut de futbol.", priv: "Quin equip és.", m: "25040", place: "Plaça del Mercadal", ago: 6, ...OFI("Balaguer") },
  { t: "Abric de llana camel", c: "roba", d: "Abric llarg de llana, color camel, talla 40.", priv: "Contingut de les butxaques.", m: "08102", place: "Teatre municipal", ago: 2, ct: "establiment", cn: "Teatre municipal", ca: "Taquilles", ch: "De dimecres a diumenge, de 17 a 21 h" },
  { t: "Ulleres de bussejar", c: "ulleres", d: "Ulleres de bussejar amb tub.", priv: "", m: "17032", place: "Platja Gran de Cadaqués", ago: 9, ct: "particular" },
];

export async function seedIfEmpty(db: DB) {
  const [{ n }] = await db.select({ n: count() }).from(items).where(eq(items.isDemo, true));
  if (n > 0) return;
  await seed(db);
}

export async function seed(db: DB) {
  const today = new Date();
  const rows = SEEDS.map((s) => {
    const d = new Date(today.getTime() - s.ago * 86400000);
    const foundOn = d.toISOString().slice(0, 10);
    const ref = newRef();
    const base = {
      ref,
      title: s.t,
      category: s.c,
      description: s.d,
      municipalityCode: s.m,
      placeFound: s.place,
      custodyName: s.cn ?? "",
    };
    const m = municipi(s.m)!;
    // posició aproximada dins el municipi (dades fictícies)
    const jitter = () => (Math.random() - 0.5) * 0.012;
    return {
      ...base,
      isDemo: true,
      foundLat: m.y + jitter(),
      foundLon: m.x + jitter(),
      privateDetails: s.priv,
      provinceCode: s.m.slice(0, 2),
      foundOn,
      custodyType: s.ct,
      custodyAddress: s.ca ?? "",
      custodyHours: s.ch ?? "",
      custodyPhone: s.cp ?? "",
      reporterName: "Demo",
      status: s.st ?? "custodiat",
      manageToken: newToken(),
      searchText: buildSearchText(base),
      createdAt: d,
      returnedAt: s.st === "retornat" ? today : null,
    };
  });
  const inserted = await db.insert(items).values(rows).returning({ id: items.id });
  // Una reclamació d'exemple al primer objecte
  await db.insert(claims).values({
    itemId: inserted[0].id,
    name: "Marta (demo)",
    email: "marta@example.com",
    proof: "És marró i a dins hi ha el meu DNI i una foto del meu gos, en Pinyol.",
  });
  console.log(`[trobat] ${rows.length} objectes de demostració creats`);
}
