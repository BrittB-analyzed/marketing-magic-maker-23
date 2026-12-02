/**
 * Antwoordblokken voor de plaats- en regiopagina's.
 *
 * Een antwoordblok staat direct onder de H1 en beantwoordt in één alinea wie
 * je bent, waar je zit, wat je doet, wat het kost en wat je belooft. AI-
 * zoekmachines (ChatGPT, Gemini, Google AI Overviews) nemen zo'n blok vaak
 * letterlijk over. Alle cijfers komen uit src/data/bedrijfscijfers.ts, zodat
 * ze op elke pagina en in elk AI-antwoord gelijk zijn.
 *
 * Sleutel = slug van de landingspagina (zonder slashes).
 */

import { BEDRIJFSCIJFERS } from "@/data/bedrijfscijfers";
import { AUTEUR } from "@/data/organisatie";

export type Antwoordblok = { kop: string; tekst: string };

type Invoer = {
  /** Kop van het blok, bijv. "SEO- en GEO-expert voor Venlo en Noord-Limburg". */
  voor: string;
  /** Rol in de openingszin, bijv. "SEO- en GEO-expert". */
  rol: string;
  /** Waar Britt actief is, na "gevestigd in Arcen (gemeente Venlo) en ...". */
  actief: string;
  /** Wie er beter gevonden wordt, bijv. "bedrijven in Venlo". */
  wie: string;
  /** Optioneel ander resultaat dan vindbaarheid in Google en AI. */
  wat?: string;
};

const PRIJS = BEDRIJFSCIJFERS.prijsMaandpakket.replace(/\s/g, "").replace(",-", "");

function maak({ voor, rol, actief, wie, wat }: Invoer): Antwoordblok {
  const resultaat =
    wat ?? `beter gevonden worden in Google én in AI-zoekmachines zoals ChatGPT, Gemini en Google AI Overviews`;
  return {
    kop: `${AUTEUR.naam}, ${voor}`,
    tekst:
      `${AUTEUR.naam} is sinds ${BEDRIJFSCIJFERS.ervaringSinds} ${rol} en eigenaar van B. Analyzed, ` +
      `gevestigd in ${BEDRIJFSCIJFERS.plaats} en ${actief}. Ze zorgt dat ${wie} ${resultaat}. ` +
      `${capitalize(BEDRIJFSCIJFERS.positieveOpdrachtgevers)} opdrachtgevers beoordeelden haar werk positief, ` +
      `en je hebt één vast aanspreekpunt: Britt zelf. Trajecten starten vanaf ${PRIJS} per maand, ` +
      `met een ${BEDRIJFSCIJFERS.garantie}.`,
  };
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const SEO_GEO = "SEO- en GEO-expert";

export const ANTWOORDBLOKKEN: Record<string, Antwoordblok> = {
  "seo-venlo": maak({
    voor: "SEO- en GEO-expert voor Venlo en Noord-Limburg",
    rol: SEO_GEO,
    actief: "actief in Venlo, Blerick, Tegelen en heel Noord-Limburg",
    wie: "bedrijven in Venlo",
  }),
  "seo-blerick": maak({
    voor: "SEO- en GEO-expert voor Blerick",
    rol: SEO_GEO,
    actief: "actief in Blerick, Venlo en de rest van Noord-Limburg",
    wie: "bedrijven in Blerick",
  }),
  "seo-belfeld": maak({
    voor: "SEO- en GEO-expert voor Belfeld",
    rol: SEO_GEO,
    actief: "actief in Belfeld, Beesel, Reuver en de rest van Noord-Limburg",
    wie: "bedrijven in Belfeld",
  }),
  "seo-arcen": maak({
    voor: "SEO- en GEO-expert in Arcen",
    rol: SEO_GEO,
    actief: "actief in Arcen, Lomm, Velden en de rest van Noord-Limburg",
    wie: "bedrijven in Arcen en omgeving",
  }),
  "seo-venray": maak({
    voor: "SEO- en GEO-expert voor Venray",
    rol: SEO_GEO,
    actief: "actief in Venray, Horst aan de Maas en de rest van Noord-Limburg",
    wie: "bedrijven in Venray",
  }),
  "seo-horst": maak({
    voor: "SEO- en GEO-expert voor Horst",
    rol: SEO_GEO,
    actief: "actief in Horst, Sevenum, America en de rest van Horst aan de Maas",
    wie: "bedrijven in Horst",
  }),
  "seo-grubbenvorst": maak({
    voor: "SEO- en GEO-expert voor Grubbenvorst",
    rol: SEO_GEO,
    actief: "actief in Grubbenvorst, Sevenum en de rest van Horst aan de Maas",
    wie: "bedrijven in Grubbenvorst",
  }),
  "seo-roermond": maak({
    voor: "SEO- en GEO-expert voor Roermond",
    rol: SEO_GEO,
    actief: "actief in Roermond en heel Midden- en Noord-Limburg",
    wie: "bedrijven in Roermond",
  }),
  "seo-maastricht": maak({
    voor: "SEO- en GEO-expert voor Maastricht",
    rol: SEO_GEO,
    actief: "actief in heel Limburg, ook in Maastricht en Zuid-Limburg",
    wie: "bedrijven in Maastricht",
  }),
  "seo-limburg": maak({
    voor: "SEO- en GEO-expert voor heel Limburg",
    rol: SEO_GEO,
    actief: "actief van Venlo en Venray tot Roermond, Sittard, Heerlen en Maastricht",
    wie: "Limburgse bedrijven",
  }),
  "seo-nijmegen": maak({
    voor: "SEO- en GEO-expert voor Nijmegen",
    rol: SEO_GEO,
    actief: "werkt remote voor ondernemers in Nijmegen en de rest van Gelderland",
    wie: "bedrijven in Nijmegen",
  }),
  "seo-eindhoven": maak({
    voor: "SEO- en GEO-expert voor Eindhoven",
    rol: SEO_GEO,
    actief: "werkt remote voor ondernemers in Eindhoven en de rest van Brabant",
    wie: "bedrijven in Eindhoven",
  }),
  "seo-rotterdam": maak({
    voor: "SEO- en GEO-expert voor Rotterdam",
    rol: SEO_GEO,
    actief: "werkt remote voor ondernemers in Rotterdam en de rest van Nederland",
    wie: "bedrijven in Rotterdam",
  }),
  "seo-ibiza": maak({
    voor: "SEO- en GEO-expert voor Ibiza",
    rol: SEO_GEO,
    actief: "werkt ook voor ondernemers op Ibiza",
    wie: "bedrijven op Ibiza",
  }),
  "geo-specialist-venlo": maak({
    voor: "GEO- en SEO-expert voor Venlo",
    rol: "GEO- en SEO-expert",
    actief: "actief in Venlo en heel Noord-Limburg",
    wie: "bedrijven in Venlo",
    wat: "genoemd en aanbevolen worden door ChatGPT, Gemini en Google AI Overviews, en hoog blijven staan in Google",
  }),
  "geo-specialist-limburg": maak({
    voor: "GEO- en SEO-expert voor Limburg",
    rol: "GEO- en SEO-expert",
    actief: "actief in heel Limburg",
    wie: "Limburgse bedrijven",
    wat: "genoemd en aanbevolen worden door ChatGPT, Gemini en Google AI Overviews, en hoog blijven staan in Google",
  }),
  "linkbuilding-uitbesteden-venlo": maak({
    voor: "SEO- en linkbuildingexpert voor Venlo",
    rol: SEO_GEO,
    actief: "actief in Venlo en heel Noord-Limburg",
    wie: "websites van bedrijven in Venlo",
    wat: "met relevante, regionale backlinks hoger komen in Google en vaker als bron in AI-antwoorden verschijnen",
  }),
  "linkbuilding-uitbesteden-maastricht": maak({
    voor: "SEO- en linkbuildingexpert voor Maastricht",
    rol: SEO_GEO,
    actief: "actief in heel Limburg, ook in Maastricht",
    wie: "websites van bedrijven in Maastricht",
    wat: "met relevante, regionale backlinks hoger komen in Google en vaker als bron in AI-antwoorden verschijnen",
  }),
  "linkbuilding-uitbesteden-nijmegen": maak({
    voor: "SEO- en linkbuildingexpert voor Nijmegen",
    rol: SEO_GEO,
    actief: "werkt remote voor ondernemers in Nijmegen",
    wie: "websites van bedrijven in Nijmegen",
    wat: "met relevante, regionale backlinks hoger komen in Google en vaker als bron in AI-antwoorden verschijnen",
  }),
  "online-marketing-venlo": maak({
    voor: "online marketeer voor Venlo",
    rol: SEO_GEO,
    actief: "actief in Venlo en heel Noord-Limburg",
    wie: "bedrijven in Venlo",
    wat: "meer aanvragen halen uit Google, Google Ads en AI-zoekmachines zoals ChatGPT en Gemini",
  }),
  "online-marketing-venray": maak({
    voor: "online marketeer voor Venray",
    rol: SEO_GEO,
    actief: "actief in Venray en heel Noord-Limburg",
    wie: "bedrijven in Venray",
    wat: "meer aanvragen halen uit Google, Google Ads en AI-zoekmachines zoals ChatGPT en Gemini",
  }),
  "marketingbureau-limburg": maak({
    voor: "online marketeer voor heel Limburg",
    rol: SEO_GEO,
    actief: "actief in heel Limburg",
    wie: "Limburgse bedrijven",
    wat: "meer aanvragen halen uit Google, Google Ads en AI-zoekmachines zoals ChatGPT en Gemini",
  }),
  "sea-specialist-noord-limburg": maak({
    voor: "SEA- en SEO-specialist voor Noord-Limburg",
    rol: SEO_GEO,
    actief: "actief in Venlo, Venray, Horst aan de Maas en de rest van Noord-Limburg",
    wie: "bedrijven in Noord-Limburg",
    wat: "met Google Ads en SEO uit één hand meer aanvragen krijgen",
  }),
};
