export type Lang = "ca" | "es" | "en";
export const LANGS: Lang[] = ["ca", "es", "en"];

/* Textos de les animacions del vídeo explicatiu */
export const EXPLAINER = {
  ca: {
    intro: [["La cartera,", "a Girona.", "Girona"], ["El mòbil,", "al metro de Barcelona.", "Barcelona"], ["Les claus,", "en un parc de Lleida.", "Lleida"]],
    question: "On ho vas a buscar?",
    problem: "Avui, cadascú pel seu compte.",
    silos: ["Ajuntament", "Comissaria", "Estació", "Aeroport", "Metro"],
    counterLabel: "objectes trobats cada any, només a Barcelona",
    solution: "Un sol registre públic, obert a tothom.",
    solutionStat: "947 municipis, 4 províncies",
    searchTag: "Busca-ho",
    searchNotesA: ["Tria una província", "Després, el municipi"],
    searchNotesB: ["Escriu què has perdut", "Obre la fitxa"],
    proofTag: "Demostra que és teu",
    proofTitle: "Quan hi vagis, et demanaran:",
    proofs: ["Document d'identitat", "Detalls que no surten a la foto", "Factura, número de sèrie o IMEI"],
    noProofTitle: "No tens proves?",
    noProofText: "L'equip de suport t'ajuda a trobar una altra manera.",
    reportTag: "Has trobat alguna cosa?",
    reportSteps: ["L'objecte", "On i quan", "On es recull", "Enllaç privat"],
    speed: (x: string) => `Vídeo accelerat ×${x}`,
    tagline: "El que perds, en un sol lloc.",
    locale: "ca-ES",
  },
  es: {
    intro: [["La cartera,", "en Girona.", "Girona"], ["El móvil,", "en el metro de Barcelona.", "Barcelona"], ["Las llaves,", "en un parque de Lleida.", "Lleida"]],
    question: "¿Dónde vas a buscarlo?",
    problem: "Hoy, cada uno por su cuenta.",
    silos: ["Ayuntamiento", "Comisaría", "Estación", "Aeropuerto", "Metro"],
    counterLabel: "objetos encontrados cada año, solo en Barcelona",
    solution: "Un solo registro público, abierto a todo el mundo.",
    solutionStat: "947 municipios, 4 provincias",
    searchTag: "Búscalo",
    searchNotesA: ["Elige una provincia", "Después, el municipio"],
    searchNotesB: ["Escribe qué has perdido", "Abre la ficha"],
    proofTag: "Demuestra que es tuyo",
    proofTitle: "Cuando vayas, te pedirán:",
    proofs: ["Documento de identidad", "Detalles que no salen en la foto", "Factura, número de serie o IMEI"],
    noProofTitle: "¿No tienes pruebas?",
    noProofText: "El equipo de soporte te ayuda a encontrar otra forma.",
    reportTag: "¿Has encontrado algo?",
    reportSteps: ["El objeto", "Dónde y cuándo", "Dónde se recoge", "Enlace privado"],
    speed: (x: string) => `Vídeo acelerado ×${x}`,
    tagline: "Lo que pierdes, en un solo lugar.",
    locale: "es-ES",
  },
  en: {
    intro: [["Your wallet,", "in Girona.", "Girona"], ["Your phone,", "on the Barcelona metro.", "Barcelona"], ["Your keys,", "in a park in Lleida.", "Lleida"]],
    question: "Where do you start looking?",
    problem: "Today, everyone keeps their own.",
    silos: ["Town hall", "Police", "Station", "Airport", "Metro"],
    counterLabel: "items found every year, in Barcelona alone",
    solution: "One public register, open to everyone.",
    solutionStat: "947 towns, 4 provinces",
    searchTag: "Search",
    searchNotesA: ["Pick a province", "Then the town"],
    searchNotesB: ["Type what you lost", "Open its page"],
    proofTag: "Prove it's yours",
    proofTitle: "When you go, they'll ask for:",
    proofs: ["ID document", "Details not in the photo", "Receipt, serial number or IMEI"],
    noProofTitle: "No proof?",
    noProofText: "Our support team helps you find another way.",
    reportTag: "Found something?",
    reportSteps: ["The item", "Where and when", "Pick-up point", "Private link"],
    speed: (x: string) => `Sped up ×${x}`,
    tagline: "Everything you lose, in one place.",
    locale: "en-GB",
  },
};

/* Textos dels vídeos verticals per a xarxes */
export const SOCIAL = {
  ca: {
    perdut: { hook: ["La cartera?", "El mòbil?", "Les claus?"], silos: ["Ajuntament", "Policia", "Estació"], oneTitle: "Tots els objectes, en un sol lloc", search: "Busca-ho", open: "On és ara", cta: "Busca-ho a" },
    trobat: { hook: "Has trobat unes claus.", hook2: "I ara què?", twoMin: "2 min", privateTitle: "Sense donar el teu telèfon", privateLink: "Enllaç privat", privateText: "Veus qui ho reclama", cta: "Registra-ho a" },
    corea: { place: "Seül, Corea del Sud", lost: "Bossa perduda", found: "Registrada", back: "Recuperada", hour: "1 hora", here: "I aquí?", silos: ["Ajuntament", "Policia", "Estació", "Aeroport"], idea: "Un sol registre", cta: "Comença a" },
    proves: { hook: "I si algú es fa passar per tu?", photo: "Es veu a la foto", hidden: "Només ho sap el propietari", hiddenLines: ["Què hi ha a dins", "Una marca", "El fons de pantalla"], checks: ["DNI", "Detalls amagats", "Suport si no tens proves"], cta: "Les teves coses, a" },
    common: { swipe: "trobat.cat", free: "Gratuït. Sense comptes." },
  },
  es: {
    perdut: { hook: ["¿La cartera?", "¿El móvil?", "¿Las llaves?"], silos: ["Ayuntamiento", "Policía", "Estación"], oneTitle: "Todos los objetos, en un solo lugar", search: "Búscalo", open: "Dónde está", cta: "Búscalo en" },
    trobat: { hook: "Has encontrado unas llaves.", hook2: "¿Y ahora qué?", twoMin: "2 min", privateTitle: "Sin dar tu teléfono", privateLink: "Enlace privado", privateText: "Ves quién lo reclama", cta: "Regístralo en" },
    corea: { place: "Seúl, Corea del Sur", lost: "Bolso perdido", found: "Registrado", back: "Recuperado", hour: "1 hora", here: "¿Y aquí?", silos: ["Ayuntamiento", "Policía", "Estación", "Aeropuerto"], idea: "Un solo registro", cta: "Empieza en" },
    proves: { hook: "¿Y si alguien se hace pasar por ti?", photo: "Se ve en la foto", hidden: "Solo lo sabe su dueño", hiddenLines: ["Qué hay dentro", "Una marca", "El fondo de pantalla"], checks: ["DNI", "Detalles ocultos", "Soporte si no tienes pruebas"], cta: "Tus cosas, en" },
    common: { swipe: "trobat.cat", free: "Gratis. Sin cuentas." },
  },
  en: {
    perdut: { hook: ["Your wallet?", "Your phone?", "Your keys?"], silos: ["Town hall", "Police", "Station"], oneTitle: "Every found item, in one place", search: "Search it", open: "Where it is", cta: "Search on" },
    trobat: { hook: "You found some keys.", hook2: "Now what?", twoMin: "2 min", privateTitle: "No phone number needed", privateLink: "Private link", privateText: "See who claims it", cta: "Register it on" },
    corea: { place: "Seoul, South Korea", lost: "Handbag lost", found: "Registered", back: "Back with her", hour: "1 hour", here: "And here?", silos: ["Town hall", "Police", "Station", "Airport"], idea: "One register", cta: "Start on" },
    proves: { hook: "What if someone pretends to be you?", photo: "In the photo", hidden: "Only the owner knows", hiddenLines: ["What's inside", "A mark", "The lock screen"], checks: ["ID", "Hidden details", "Support if you have no proof"], cta: "Your things, on" },
    common: { swipe: "trobat.cat", free: "Free. No accounts." },
  },
};

/* Carrusels (1080×1350) */
export const CAROUSELS = {
  ca: {
    perdut: {
      title: "Has perdut alguna cosa?",
      slides: [
        ["01", "Busca-la", "Pel nom, la categoria o l'adreça on la vas perdre. O navega pel mapa."],
        ["02", "Obre la fitxa", "Veuràs on es va trobar i on és ara: oficina, comissaria, estació o qui l'ha trobat."],
        ["03", "Demostra que és teva", "DNI i detalls que no surten a la foto. Sense proves? Suport t'ajuda."],
        ["04", "Recupera-la", "Ves-hi amb Google Maps o envia una sol·licitud a qui la té."],
      ],
      end: "trobat.cat",
      endSub: "Tots els objectes trobats, en un sol lloc.",
    },
    trobat: {
      title: "Has trobat alguna cosa? Fes-ho bé en 2 minuts",
      slides: [
        ["01", "Fes-hi una foto", "Que es vegi l'objecte, però no el contingut ni documents."],
        ["02", "Registra-ho", "Què és, on l'has trobat i on es pot recollir. Sense compte."],
        ["03", "Guarda un secret", "Anota un detall que només sàpiga el propietari. No es publica."],
        ["04", "Retorna-ho", "Amb el teu enllaç privat veus qui ho reclama i comproves que és seu."],
      ],
      end: "trobat.cat",
      endSub: "Qui ho busca, ho troba.",
    },
  },
  es: {
    perdut: {
      title: "¿Has perdido algo?",
      slides: [
        ["01", "Búscalo", "Por el nombre, la categoría o la dirección donde lo perdiste. O navega por el mapa."],
        ["02", "Abre la ficha", "Verás dónde se encontró y dónde está ahora: oficina, comisaría, estación o quien lo encontró."],
        ["03", "Demuestra que es tuyo", "DNI y detalles que no salen en la foto. ¿Sin pruebas? Soporte te ayuda."],
        ["04", "Recupéralo", "Ve con Google Maps o envía una solicitud a quien lo tiene."],
      ],
      end: "trobat.cat",
      endSub: "Todos los objetos encontrados, en un solo lugar.",
    },
    trobat: {
      title: "¿Has encontrado algo? Hazlo bien en 2 minutos",
      slides: [
        ["01", "Hazle una foto", "Que se vea el objeto, pero no el contenido ni documentos."],
        ["02", "Regístralo", "Qué es, dónde lo encontraste y dónde se puede recoger. Sin cuenta."],
        ["03", "Guarda un secreto", "Anota un detalle que solo sepa su dueño. No se publica."],
        ["04", "Devuélvelo", "Con tu enlace privado ves quién lo reclama y compruebas que es suyo."],
      ],
      end: "trobat.cat",
      endSub: "Quien lo busca, lo encuentra.",
    },
  },
  en: {
    perdut: {
      title: "Lost something?",
      slides: [
        ["01", "Search for it", "By name, category or the address where you lost it. Or browse the map."],
        ["02", "Open its page", "See where it was found and where it is now: office, police, station or the finder."],
        ["03", "Prove it's yours", "ID and details that aren't in the photo. No proof? Support helps."],
        ["04", "Get it back", "Go there with Google Maps or send a request to whoever has it."],
      ],
      end: "trobat.cat",
      endSub: "Every found item, in one place.",
    },
    trobat: {
      title: "Found something? Do it right in 2 minutes",
      slides: [
        ["01", "Take a photo", "Show the item, but not its contents or documents."],
        ["02", "Register it", "What it is, where you found it and where it can be collected. No account."],
        ["03", "Keep a secret", "Note a detail only the owner would know. It's not published."],
        ["04", "Return it", "Your private link shows who claims it so you can check it's theirs."],
      ],
      end: "trobat.cat",
      endSub: "Whoever's looking, finds it.",
    },
  },
};
