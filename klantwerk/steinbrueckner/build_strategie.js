/*
 * B. Analyzed marketing - rapportsjabloon (docx-js)
 * ------------------------------------------------
 * Dit is een werkend voorbeeld: het SEO/GEO/AEO-auditrapport van b-analyzed.com.
 *
 * Wat je vervangt bij een nieuw document:
 *   - DATE_NL en DOMAIN bovenaan
 *   - de inhouds-arrays onder "content data": SCORES, PAGES, SEO_*, GEO_*, AEO_*,
 *     PRIORITIES, WORKING, en de tekst in summaryBox
 *   - bodyChildren als de sectie-indeling anders is
 *   - het uitvoerpad onderaan
 *
 * Wat je NIET verandert: het palet, de fonts, de coveropbouw en de tabelhelpers.
 * Die staan vast in SKILL.md.
 *
 * Na het genereren: valideren, naar PDF converteren en de pagina's bekijken.
 * De cover loopt snel over naar pagina 2 - stel dan whiteSpacer() bij.
 */

const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, Tab, TabStopType,
  TableLayoutType, HeightRule
} = require('docx');
const fs = require('fs');

const ANTRACIET = '3C3C3B';  // covervlak + tabelkoppen
const ROOD_DIEP = 'C81433';  // primair merkrood / status kritiek
const ROOD_LICHT = 'E03E33';
const NAVY = ANTRACIET;      // covervlak (was merkrood, nu antraciet)
const BLUE = ANTRACIET;
const LIGHTBLUE = 'D6D8DD';
const GREEN = '1F8A5B';      // .pass uit de brandsheet
const AMBER = 'B07000';      // .warn uit de brandsheet
const RED = ROOD_DIEP;       // .dont uit de brandsheet
const ROW_ALT = 'F4F4F5';    // mist
const BORDER = 'E2E2E4';     // lijn
const DARK = ANTRACIET;
const SECTION_BG = 'F4F4F5';
const GREEN_BG = 'F4F4F5';
const GRAY = '8A8A8D';
const INK = ANTRACIET;
const COVER_MUTED = 'A0A0A4';

const DISPLAY = 'Poppins';
const BODY = 'Inter';
const MONO = 'IBM Plex Mono';

const CW = 9360; // content width
const DATE_NL = '8 december 2026';
const DOMAIN = 'steinbrueckner.nl';

// ---------- helpers ----------
const noBorders = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};
const thinBorders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
  left: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
  right: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
};

function navySpacer(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(new Paragraph({
      shading: { type: ShadingType.CLEAR, fill: NAVY, color: 'auto' },
      spacing: { before: 0, after: 0, line: 240, lineRule: 'exact' },
      children: [new TextRun({ text: ' ', font: BODY, size: 22, color: NAVY })],
    }));
  }
  return out;
}

function navyText(text, opts = {}) {
  return new Paragraph({
    shading: { type: ShadingType.CLEAR, fill: NAVY, color: 'auto' },
    alignment: AlignmentType.CENTER,
    spacing: { before: opts.before || 0, after: opts.after || 0 },
    children: [new TextRun({
      text,
      font: opts.font || BODY,
      size: opts.size || 22,
      bold: opts.bold || false,
      italics: opts.italics || false,
      color: opts.color || 'FFFFFF',
    })],
  });
}

function scoreColor(score) {
  if (score >= 8) return GREEN;
  if (score >= 5) return AMBER;
  return RED;
}

function coverScoreCell(label, score, status) {
  const fill = scoreColor(score);
  return new TableCell({
    width: { size: 4080, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: 'FFFFFF', color: 'auto' },
    borders: noBorders,
    margins: { top: 300, bottom: 300, left: 100, right: 100 },
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [new TextRun({ text: label, font: DISPLAY, size: 20, bold: true, color: ANTRACIET })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [new TextRun({ text: String(score), font: DISPLAY, size: 72, bold: true, color: fill })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: status, font: BODY, size: 18, italics: true, color: GRAY })],
      }),
    ],
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 200 },
    children: [new TextRun({ text, font: DISPLAY, size: 48, bold: true, color: ROOD_DIEP })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 140 },
    children: [new TextRun({ text, font: DISPLAY, size: 36, bold: true, color: ANTRACIET })],
  });
}
function sub(text) {
  return new Paragraph({
    spacing: { before: 0, after: 200 },
    children: [new TextRun({ text, font: BODY, size: 22, italics: true, color: GRAY })],
  });
}
function body(text, opts = {}) {
  return new Paragraph({
    spacing: { before: opts.before || 0, after: opts.after === undefined ? 160 : opts.after },
    children: [new TextRun({ text, font: BODY, size: 22, color: DARK, bold: opts.bold || false })],
  });
}
function bullet(text) {
  return new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { after: 80 },
    children: [new TextRun({ text, font: BODY, size: 22, color: DARK })],
  });
}

function cell(text, widthDxa, opts = {}) {
  return new TableCell({
    width: { size: widthDxa, type: WidthType.DXA },
    shading: opts.fill ? { type: ShadingType.CLEAR, fill: opts.fill, color: 'auto' } : undefined,
    borders: opts.borders || thinBorders,
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: opts.align || AlignmentType.LEFT,
      children: [new TextRun({
        text,
        font: opts.font || BODY,
        size: opts.size || 20,
        bold: opts.bold || false,
        color: opts.color || DARK,
      })],
    })],
  });
}

function headerRow(labels, widths) {
  return new TableRow({
        cantSplit: true,
    tableHeader: true,
    children: labels.map((l, i) => cell(l, widths[i], { fill: INK, color: 'FFFFFF', bold: true, font: DISPLAY })),
  });
}

const STATUS_FILL = { 'Goed': GREEN, 'Aandacht': AMBER, 'Ontbreekt': RED, 'Te verifiëren': GRAY };

// Signal | Finding | Status  table
function signalTable(rows) {
  const widths = [2350, 5210, 1800];
  return new Table({
    width: { size: CW, type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    rows: [
      headerRow(['Signaal', 'Bevinding', 'Status'], widths),
      ...rows.map((r, idx) => new TableRow({
        cantSplit: true,
        children: [
          cell(r[0], widths[0], { fill: idx % 2 ? ROW_ALT : undefined, bold: true }),
          cell(r[1], widths[1], { fill: idx % 2 ? ROW_ALT : undefined }),
          cell(r[2], widths[2], { fill: STATUS_FILL[r[2]] || GRAY, color: 'FFFFFF', bold: true, align: AlignmentType.CENTER }),
        ],
      })),
    ],
  });
}
function whiteSpacer(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(new Paragraph({
      spacing: { before: 0, after: 0, line: 240, lineRule: 'exact' },
      children: [new TextRun({ text: ' ', font: BODY, size: 22 })],
    }));
  }
  return out;
}

function coverLine(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: opts.before || 0, after: opts.after || 0 },
    border: opts.rule ? { bottom: { style: BorderStyle.SINGLE, size: 12, color: ROOD_DIEP, space: 10 } } : undefined,
    indent: opts.rule ? { left: 3200, right: 3200 } : undefined,
    children: [new TextRun({
      text,
      font: opts.font || BODY,
      size: opts.size || 22,
      bold: opts.bold || false,
      italics: opts.italics || false,
      color: opts.color || ANTRACIET,
    })],
  });
}

function whiteScoreCell(label, score, status) {
  return new TableCell({
    width: { size: 3120, type: WidthType.DXA },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: BORDER },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: BORDER },
      left: { style: BorderStyle.SINGLE, size: 6, color: BORDER },
      right: { style: BorderStyle.SINGLE, size: 6, color: BORDER },
    },
    margins: { top: 340, bottom: 340, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [new TextRun({ text: label, font: MONO, size: 17, bold: true, color: GRAY })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [new TextRun({ text: String(score), font: DISPLAY, size: 80, bold: true, color: scoreColor(score) })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: status, font: BODY, size: 19, italics: true, color: GRAY })],
      }),
    ],
  });
}

// ================= Steinbrückner SEO-strategie =================
const TITLE = 'SEO-STRATEGIE 2027';
const PRIO_FILL2 = { 'Kritiek': RED, 'Hoog': ROOD_LICHT, 'Midden': AMBER, 'Quick win': GREEN };

function table(headers, widths, rows, opts = {}) {
  return new Table({
    width: { size: CW, type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    rows: [
      headerRow(headers, widths),
      ...rows.map((r, i) => new TableRow({
        cantSplit: true,
        children: r.map((v, c) => {
          const alt = i % 2 ? ROW_ALT : undefined;
          if (opts.prioCol === c) return cell(v, widths[c], { fill: PRIO_FILL2[v] || GRAY, color: 'FFFFFF', bold: true, align: AlignmentType.CENTER });
          if (opts.statusCol === c) return cell(v, widths[c], { fill: STATUS_FILL[v] || GRAY, color: 'FFFFFF', bold: true, align: AlignmentType.CENTER });
          return cell(v, widths[c], { fill: alt, bold: c === 0 && !opts.noBoldFirst, align: (opts.center || []).includes(c) ? AlignmentType.CENTER : AlignmentType.LEFT });
        }),
      })),
    ],
  });
}
function box(text) {
  return new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: [CW], layout: TableLayoutType.FIXED,
    rows: [new TableRow({ cantSplit: true, children: [new TableCell({
      width: { size: CW, type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, fill: SECTION_BG, color: 'auto' },
      borders: noBorders, margins: { top: 240, bottom: 240, left: 240, right: 240 },
      children: (Array.isArray(text) ? text : [text]).map((t, i, a) => new Paragraph({ spacing: { after: i < a.length - 1 ? 140 : 0 }, children: [new TextRun({ text: t, font: BODY, size: 22, color: DARK })] })),
    })] })],
  });
}
const gap = () => new Paragraph({ spacing: { after: 200 }, children: [] });
const pb = () => new Paragraph({ children: [new PageBreak()] });

function kpiCell(label, value, note) {
  return new TableCell({
    width: { size: 3120, type: WidthType.DXA },
    borders: { top: { style: BorderStyle.SINGLE, size: 6, color: BORDER }, bottom: { style: BorderStyle.SINGLE, size: 6, color: BORDER }, left: { style: BorderStyle.SINGLE, size: 6, color: BORDER }, right: { style: BorderStyle.SINGLE, size: 6, color: BORDER } },
    margins: { top: 340, bottom: 340, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: label, font: MONO, size: 17, bold: true, color: GRAY })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: value, font: DISPLAY, size: 80, bold: true, color: ANTRACIET })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: note, font: BODY, size: 19, italics: true, color: GRAY })] }),
    ],
  });
}

const coverChildren = [
  ...whiteSpacer(13),
  coverLine(DOMAIN, { size: 68, bold: true, font: DISPLAY, after: 60, color: ANTRACIET }),
  coverLine('', { size: 2, rule: true, after: 260 }),
  coverLine('SEO-strategie voor B2B-wasinstallaties', { size: 30, font: DISPLAY, color: '6E6E71', after: 300 }),
  coverLine('1 2 - M A A N D E N P L A N', { size: 30, bold: true, font: MONO, color: ANTRACIET, after: 560 }),
  new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: [3120, 3120, 3120], layout: TableLayoutType.FIXED,
    rows: [new TableRow({ cantSplit: true, children: [
      kpiCell('TOP-5 POSITIES', '39', 'van 249 zoekwoorden'),
      kpiCell('KANSEN 6-20', '81', 'binnen bereik van top 5'),
      kpiCell('REF. DOMEINEN', '106', 'deels spam, 72 dofollow'),
    ] })],
  }),
  ...whiteSpacer(11),
  coverLine('DATUM ' + DATE_NL.toUpperCase(), { size: 16, font: MONO, color: GRAY, after: 80 }),
  coverLine('B. ANALYZED MARKETING', { size: 16, font: MONO, bold: true, color: ROOD_DIEP }),
];

// ---------- data ----------
const BASE = [
  ['Zoekwoorden in top 100 (NL)', '249', 'Top 1-5: 39 · 6-10: 27 · 11-20: 54 · 21-50: 156 · 51-100: 154 (overlap in telling SE Ranking)'],
  ['Geschat organisch verkeer', '± 39 / mnd', 'Laag in absolute zin; de zoekmarkt is klein maar elke lead is een order van €75.000+'],
  ['Mutaties laatste meting', '8 nieuw · 18 verloren', '4 gestegen, 1 gedaald: het profiel kalft licht af zonder nieuwe impulsen'],
  ['Backlinks', '187 / 106 domeinen', '72 dofollow-domeinen; domein-inlinkrank 33. Opvallend veel spam (.sbs, .top, .monster)'],
  ['AI-zoekzichtbaarheid', 'Linkvermelding 7', 'Site wordt geciteerd in Google AI Overviews; merkvermelding en AI-verkeer nog nul'],
  ['Track record', 'Jan 2025 – jan 2026', 'Top-5 zoekwoorden van 1 naar 28, organisch verkeer +733%'],
];

const WINS = [
  ['truckwash installatie', '#1'], ['wasinstallatie vrachtwagen', '#1'], ['truck wasstraat te koop', '#1'],
  ['wasstraat installatie kopen', '#1'], ['mobiele truckwash installatie', '#1'], ['mobiele wasstraat vrachtwagens', '#1'],
  ['vrachtwagen schoonmaken', '#1'], ['truckwash te koop', '#2'], ['vrachtwagen wasstraat kopen', '#2'],
  ['vrachtwagen wasborstel', '#2'], ['mobiele wasstraat kopen', '#2'], ['carwash installatie te koop', '#2'],
];
const WINS_ROWS = [];
for (let i = 0; i < WINS.length; i += 2) WINS_ROWS.push([WINS[i][0], WINS[i][1], WINS[i + 1][0], WINS[i + 1][1]]);

const OPPS = [
  ['wasstraat (voor) vrachtwagen(s) / vrachtauto', '480', '#3 – #9', 'DBA-wasstraat', 'Eén pagina laten winnen; kannibalisatie opheffen'],
  ['bus wasstraat', '260', 'niet top 20', 'Nieuw: wasstraat voor bussen', 'Eigen landingspagina OV/touringcar'],
  ['wasstraat kopen / te koop', '210', '#10 – #16', 'Wasstraat kopen', 'Prijs-, levertijd- en tweedehandsblok toevoegen'],
  ['truckwasstraat / truck wasstraat', '140', '#6 / #24', 'DBA-wasstraat', 'Variant in H2, alt-teksten en interne ankers'],
  ['wasboxen kopen / wasbox te koop', '140 + 90', '#16 – #22', 'Bewust niet', 'Personenauto-intentie; alleen als Steinbrückner wasboxen levert'],
  ['carwash kopen', '110', '#16', 'Wasstraat kopen', 'Afbakenen: bedrijfsvoertuigen, niet consumentencarwash'],
  ['wasstraat bestelbus', '110', 'niet top 20', 'Nieuw: bestelwagens & bakwagens', 'Gat in de markt voor vlootbeheerders'],
  ['vrachtwagen(s) wassen', '110', '#9 / #13', 'Kennisartikel', 'Gids "vrachtwagen wassen: zelf, laten doen of eigen installatie"'],
  ['olieafscheider wasplaats', '70', 'niet top 20', 'Kennisartikel', 'Vergunning, olieafscheider en waterrecycling'],
  ['wasstraat borstels / wasborstel vrachtwagen', '70 + 70', '#5 (laatste)', 'EBA-wasborstel', 'Vervangingsborstels → doorlinken naar truckwash.shop'],
  ['wat kost een wasstraat (installatie)', '40 + 20', '#24', 'Nieuw: kosten & TCO', 'Prijsbandbreedtes, kosten per wasbeurt, terugverdientijd'],
  ['wasplaats aanleggen', '40', 'niet top 20', 'Kennisartikel', 'Stappenplan bouwkundig, riolering, stroom'],
];

const ISSUES = [
  ['Kannibalisatie', 'Voor "wasstraat vrachtwagen" en varianten wisselen blogberichten en de HACCP-projectpagina elkaar af met /wasstraat-vrachtwagen/. Google weet niet welke pagina de autoriteit is, waardoor geen enkele boven #3 komt op het grootste cluster (480/mnd).', 'Ontbreekt'],
  ['Fragment-URL’s', 'Meerdere pagina’s ranken met #:~:text=-fragmenten. Dat wijst erop dat Google een passage belangrijker vindt dan de pagina zelf: het antwoord staat te diep.', 'Aandacht'],
  ['Overlap met truckwash.shop', '/webshop/ op steinbrueckner.nl rankt voor "carwash onderdelen" en "wasstraat onderdelen". Dat concurreert met de eigen zustersite, die juist voor onderdelen is opgezet.', 'Aandacht'],
  ['Zoekintentie "wasstraat"', 'Een groot deel van het volume op "wasstraat kopen", "carwash kopen" en "wasbox" komt van ondernemers met een personenautocarwash. Die leads zijn niet waardeloos, maar de pagina moet direct filteren op bedrijfsvoertuigen.', 'Aandacht'],
  ['Spamlinks', 'Een deel van de 106 verwijzende domeinen zijn buitenlandse spamdomeinen (.sbs, .top, .monster). Niet acuut schadelijk, wel ruis in rapportages en een risico bij verdere groei.', 'Te verifiëren'],
  ['Oude URL met links', '/wasstraat-verkoop-vrachtwagen/ heeft 5 verwijzende domeinen. Bij de migratie moet deze URL met een 301 naar de nieuwe koop-pagina, anders gaat die autoriteit verloren.', 'Aandacht'],
  ['Meting', 'Google Search Console en conversiemeting op offerte- en belaanvragen zijn niet gekoppeld aan deze analyse. Zonder die data sturen we op posities in plaats van op leads.', 'Te verifiëren'],
];

const KEYMAP = [
  ['/', 'steinbrückner, truckwash installatie, wasinstallatie vrachtwagen', 'Merk + overzicht; verwijst door naar oplossingen'],
  ['/…/wasstraten-voor-bussen-en-vrachtwagens-dba/', 'wasstraat vrachtwagen(s), truckwasstraat, wasstraat vrachtauto', 'Dé pagina voor het 480-cluster'],
  ['/…/mobiele-truckwash-borstels-eba/', 'mobiele wasborstel, wasborstel vrachtwagen, mobiele truckwash', 'Mobiele oplossing, specificaties, video'],
  ['Nieuw: /wasstraat-bussen/', 'bus wasstraat, wasinstallatie bus, wasstraat touringcar', 'OV-bedrijven, touringcar, gemeenten'],
  ['Nieuw: /wasstraat-bestelwagens/', 'wasstraat bestelbus, bedrijfswagen wassen, bakwagen wassen', 'Vlootbeheer, installateurs, koeriers'],
  ['/wasstraat-kopen/', 'wasstraat kopen, truckwash te koop, vrachtwagen wasstraat kopen', 'Koopintentie: proces, levertijd, financiering'],
  ['Nieuw: /kosten-wasstraat/', 'wat kost een wasstraat, truckwash prijs, kosten per wasbeurt', 'Prijsbandbreedte, TCO, rekentool'],
  ['Nieuw: /tweedehands-wasstraat/', 'tweedehands wasstraat, gebruikte wasstraat, wasstraat kopen tweedehands', 'Refurbished/inruil; alleen als aanbod bestaat'],
  ['/service-onderhoud/', 'onderhoud wasstraat, wasstraat storing, servicecontract', 'Bestaande klanten + nieuwe klanten met ander merk'],
  ['/berichten/ (kennisbank)', 'olieafscheider wasplaats, wasplaats aanleggen, vrachtwagen wassen', 'Informatief; linkt naar commerciële pagina’s'],
];

const CLUSTERS = [
  ['Kopen & kosten', 'Wat kost een truckwash-installatie? · Kopen, leasen of huren · Terugverdientijd eigen wasstraat vs. externe truckwash · Tweedehands of nieuw', 'Beslissers (eigenaar, financieel)'],
  ['Branches', 'Busbedrijven & OV · Food/HACCP (koel- en bakwagens) · Silo- en bulktransport · Afvalinzameling & gemeenten · Landbouw & loonwerk', 'Fleetmanager per sector'],
  ['Installatie & vergunning', 'Wasplaats aanleggen · Olieafscheider en lozingsvergunning · Waterrecycling en waterverbruik · Stroom- en ruimte-eisen (4,2 m wasbereik)', 'Technisch/facilitair'],
  ['Gebruik & onderhoud', 'Vrachtwagen wassen: methoden vergeleken · Welke borstel voor welk voertuig · Onderhoudsschema · Storingen voorkomen', 'Bestaande klant, chauffeur, werkplaats'],
  ['Bewijs', 'Projecten per sector (TCV, Cologne TruckWash, HACCP-klant) met cijfers: wasbeurten per dag, besparing, levertijd', 'Alle fases; voedt GEO'],
];

const LINKS = [
  ['Vakmedia', 'Transport & Logistiek, Truckstar, Nieuwsblad Transport, OV-Magazine, Bus & Touringcar: projectverhaal of expertartikel per kwartaal', 'Hoog'],
  ['Klanten & partners', 'Referentiepagina’s bij klanten (TCV, Poiesz, Cologne TruckWash), leverancierslijsten, brancheverenigingen (TLN, evofenedex, KNV)', 'Hoog'],
  ['Eigen erfgoed', 'Het boek "150 jaar logistiek" en de historie als haakje voor regionale pers en lokale business-sites', 'Midden'],
  ['Beurzen', 'Exposantenpagina’s (bijv. Truckstar Festival, Transport Compleet, Busworld) met link naar de relevante oplossing', 'Midden'],
  ['Opschonen', 'Spamdomeinen inventariseren; disavow alleen bij aantoonbaar patroon of handmatige actie', 'Laag'],
];

const ROADMAP = [
  ['Q1 2027', 'Fundament', 'GSC + GA4-conversies koppelen · kannibalisatie "wasstraat vrachtwagen" oplossen (blogs canonical/herschrijven, HACCP-pagina andere focus) · webshop-intentie naar truckwash.shop · 301-plan voor nieuwe site definitief'],
  ['Q2 2027', 'Migratie & architectuur', 'Nieuwe site live met 301’s (incl. /wasstraat-verkoop-vrachtwagen/) · nieuwe pagina’s bussen, bestelwagens, kosten · schema (Product, FAQ, Organization) · interne links volgens zoekwoordkaart'],
  ['Q3 2027', 'Contentclusters', '2 kennisartikelen per maand uit clusters kosten en installatie · 3 branchepagina’s · 2 projectcases met cijfers · eerste vakmedia-publicatie'],
  ['Q4 2027', 'Autoriteit & uitbreiding', 'Linkbuilding via klanten en beurzen · GEO-check op 20 vaste prompts · evaluatie BE/DE-uitbreiding · jaarplan 2028 op basis van leaddata'],
];

const KPIS = [
  ['Gekwalificeerde aanvragen via organisch', 'Nog niet gemeten', 'Basislijn in Q1; doel +50% jaar-op-jaar', 'GA4 + CRM'],
  ['Top-5 posities (NL)', '39', '60+', 'SE Ranking'],
  ['Positie cluster "wasstraat vrachtwagen" (480/mnd)', '#3 – #9', 'Top 3 met één URL', 'SE Ranking / GSC'],
  ['Positie "bus wasstraat" (260/mnd)', 'niet top 20', 'Top 5', 'SE Ranking'],
  ['Organische klikken', '± 39 / mnd (schatting)', '150+ / mnd', 'GSC'],
  ['Dofollow verwijzende domeinen (relevant)', '72 (incl. ruis)', '+15 relevante NL/BE-domeinen', 'SE Ranking'],
  ['AI-vermeldingen merk', '0', 'Genoemd in 5 van 20 testprompts', 'Handmatige promptset'],
];

const PRIOS = [
  ['Kritiek', 'Conversiemeting (offerte, bellen, mail) en Search Console koppelen', 'Meting', 'Laag', 'Hoog'],
  ['Kritiek', '301-plan bij livegang nieuwe site, inclusief URL’s met backlinks', 'Techniek', 'Midden', 'Hoog'],
  ['Hoog', 'Kannibalisatie "wasstraat vrachtwagen" opheffen: één doel-URL', 'On-page', 'Laag', 'Hoog'],
  ['Hoog', 'Landingspagina "wasstraat voor bussen" (260/mnd, KD 5)', 'Content', 'Midden', 'Hoog'],
  ['Hoog', 'Kostenpagina met prijsbandbreedtes en TCO-rekentool', 'Content/CRO', 'Midden', 'Hoog'],
  ['Midden', 'Pagina bestelwagens & bakwagens (110/mnd)', 'Content', 'Midden', 'Midden'],
  ['Midden', 'Onderdelen-intentie overdragen aan truckwash.shop', 'Architectuur', 'Laag', 'Midden'],
  ['Midden', 'Vakmedia- en klantlinks (4 per kwartaal)', 'Autoriteit', 'Hoog', 'Hoog'],
  ['Quick win', 'Antwoord bovenaan pagina’s die met #:~:text ranken', 'On-page', 'Laag', 'Midden'],
  ['Quick win', '"Truckwasstraat" en "wasstraat vrachtauto" als varianten in H2/alt/ankers', 'On-page', 'Laag', 'Midden'],
];

// ---------- body ----------
const bodyChildren = [
  h1('Samenvatting'),
  box([
    'Steinbrückner staat in Nederland al bovenaan voor de meeste koopgerichte zoektermen: truckwash installatie, wasinstallatie vrachtwagen, truckwash te koop en vrachtwagen wasstraat kopen staan op #1 of #2. Het vorige traject leverde 28 top-5-posities en +733% organisch verkeer op. De volgende groei komt daarom niet uit nóg meer van hetzelfde, maar uit drie gaten.',
    'Ten eerste het grootste cluster, "wasstraat (voor) vrachtwagens" met ± 480 zoekopdrachten per maand, waar meerdere eigen pagina’s met elkaar concurreren en geen enkele boven #3 komt. Ten tweede doelgroepen die nu geen eigen pagina hebben: busbedrijven (260/mnd, nauwelijks concurrentie) en vlootbeheerders met bestelwagens (110/mnd). Ten derde de vraag die elke koper stelt maar die de site niet beantwoordt: wat kost het en wanneer verdien je het terug?',
    'Omdat één order al €75.000+ waard is, sturen we niet op verkeer maar op gekwalificeerde aanvragen. Daarvoor moet eerst de meting staan. De lancering van de nieuwe site in Q2 2027 is het moment om architectuur, 301’s en de nieuwe pagina’s in één keer goed te zetten.',
  ]),
  gap(),
  h2('Uitgangspositie'),
  table(['Meetpunt', 'Waarde', 'Toelichting'], [2700, 1900, 4760], BASE, { center: [1] }),

  pb(),
  h1('Wat al werkt'),
  body('Deze posities zijn het fundament. Bij de migratie naar de nieuwe site mogen ze niet zakken: elke URL die hier rankt krijgt een 1-op-1-redirect en behoudt titel, H1 en kernalinea’s.'),
  table(['Zoekwoord', 'Positie', 'Zoekwoord', 'Positie'], [3480, 1200, 3480, 1200], WINS_ROWS, { center: [1, 3] }),
  gap(),
  body('Daarnaast: de site wordt geciteerd in Google AI Overviews, heeft echte projectverhalen (TCV, Cologne TruckWash sinds 1998 met 40 machines, HACCP-klant) en gedetailleerde specificaties (DBA 4200, EBA 2000). Dat zijn bewijsstukken die concurrenten — vooral wasstraatlocaties, geen fabrikanten — niet hebben.'),

  h1('Knelpunten'),
  signalTable(ISSUES),

  pb(),
  h1('Zoekwoordkansen'),
  body('Volumes zijn maandelijkse zoekopdrachten in Nederland (SE Ranking, december 2026). Posities zijn de huidige beste positie van steinbrueckner.nl. Het hoofdwoord "truckwash" (3.200/mnd) is niet opgenomen: dat zoekt vrijwel altijd een wasplaats in de buurt, geen installatie.'),
  table(['Zoekwoord(en)', 'Volume', 'Nu', 'Doelpagina', 'Actie'], [2300, 1100, 1100, 2000, 2860], OPPS, { center: [1, 2] }),
  gap(),
  h2('Buitenland'),
  body('België levert weinig extra volume (wasstraat voor vrachtwagens 30, wasborstel vrachtwagen 30, carwash kopen 70) en wordt al bediend door de Nederlandse pagina’s; een Vlaamse referentie en vermelding van levering in België is voldoende. Duitsland is groter — "lkw waschbürste" 320, "waschbürste lkw" 210, "lkw waschanlage kaufen" 110, "bus waschanlage" 110 — maar alleen zinvol als de distributieafspraken verkoop over de grens toestaan. Dat is een vraag aan Steinbrückner, geen SEO-keuze.'),

  h1('Strategie in vijf pijlers'),
  h2('1. Eén pagina per intentie'),
  body('Elke zoekintentie krijgt precies één doel-URL; alle andere pagina’s linken daar met een beschrijvend anker naartoe. Dit is de zoekwoordkaart voor de nieuwe site:'),
  table(['Pagina', 'Primaire zoekwoorden', 'Rol'], [2900, 3700, 2760], KEYMAP, { noBoldFirst: false }),
  gap(),
  body('Blogberichten die nu voor "wasstraat vrachtwagen" ranken worden herschreven naar een eigen invalshoek (bijv. "vrachtwagen wassen in de winter") en linken door naar de DBA-pagina. De HACCP-projectpagina richt zich op hygiëne in foodtransport.'),

  h2('2. Migratie zonder verlies'),
  bullet('Volledige URL-inventaris van de huidige site plus alle URL’s met backlinks of posities (SE Ranking + GSC).'),
  bullet('1-op-1-redirects (301) naar de inhoudelijk gelijke nieuwe pagina, nooit alles naar de homepage. Specificatie- en afbeeldingssubpagina’s gaan naar het #uitvoeringen-blok van de productpagina.'),
  bullet('Titels, H1’s en kernalinea’s van rankende pagina’s blijven inhoudelijk gelijk bij livegang; optimaliseren pas na 4-6 weken stabiliteit.'),
  bullet('Nieuwe XML-sitemap indienen, oude sitemap 4 weken laten staan; dagelijks crawlfouten in GSC controleren in de eerste twee weken.'),
  bullet('Gestructureerde data zoals in het prototype: Organization, Product, BreadcrumbList en FAQPage.'),

  h2('3. Content die de koper helpt beslissen'),
  body('Een installatie kopen is een traject van maanden met meerdere betrokkenen. De content volgt die beslissing, in vijf clusters:'),
  table(['Cluster', 'Onderwerpen', 'Voor wie'], [1900, 5160, 2300], CLUSTERS),
  gap(),
  body('Ritme: twee kennisartikelen of cases per maand. Elk artikel opent met een direct antwoord in 2-3 zinnen, bevat minimaal één tabel of rekenvoorbeeld en eindigt met een link naar de passende oplossing en de keuzehulp.'),

  pb(),
  h2('4. Autoriteit uit de eigen branche'),
  body('Het linkprofiel is klein en bevat veel ruis. Een handvol relevante links uit transport, OV en food weegt zwaarder dan tientallen algemene links.'),
  table(['Bron', 'Aanpak', 'Prioriteit'], [1900, 6060, 1400], LINKS, { center: [2] }),

  h2('5. Zichtbaar in AI-antwoorden'),
  body('Kopers vragen ChatGPT, Perplexity en Google AI Mode steeds vaker "welke leveranciers van truckwash-installaties zijn er in Nederland" of "wat kost een wasstraat voor vrachtwagens". Steinbrückner wordt al geciteerd in AI Overviews, maar niet als merk genoemd.'),
  bullet('Feitelijke bedrijfsgegevens overal gelijk: oprichtingsjaar, vestiging, KvK, aantal geïnstalleerde machines.'),
  bullet('Citeerbare passages: korte, op zichzelf staande antwoorden met getallen (wasbereik 4.200 mm, waterverbruik 80-100 l/min, ± 200 kg).'),
  bullet('Vermeldingen buiten de eigen site: vakmedia, branchelijsten en klantpagina’s noemen de merknaam in de context van truckwash-installaties.'),
  bullet('Elk kwartaal een vaste set van 20 prompts testen en bijhouden of en hoe het merk wordt genoemd.'),

  h1('Planning'),
  table(['Periode', 'Focus', 'Activiteiten'], [1300, 2000, 6060], ROADMAP),

  pb(),
  h1('Doelen en KPI’s'),
  body('Het belangrijkste doel is het aantal gekwalificeerde aanvragen. Posities en verkeer zijn voorlopende indicatoren. Eén extra installatie per jaar uit organisch verkeer verdient het volledige traject ruimschoots terug.'),
  table(['KPI', 'Nu', 'Doel eind 2027', 'Bron'], [3400, 1900, 2560, 1500], KPIS),

  h1('Prioriteiten'),
  body('Gerangschikt op urgentie. Inspanning is een schatting van de doorlooptijd, impact van het effect op aanvragen.'),
  table(['Prioriteit', 'Actie', 'Gebied', 'Inspanning', 'Impact'], [1300, 3500, 1600, 1460, 1500], PRIOS, { prioCol: 0, center: [2, 3, 4] }),

  h1('Wat deze analyse niet kon meten'),
  bullet('Werkelijke klikken, vertoningen en indexatie: Google Search Console was niet gekoppeld. Volumes en verkeer zijn schattingen van SE Ranking.'),
  bullet('Aantal en kwaliteit van aanvragen per kanaal: er is geen conversiedata beschikbaar.'),
  bullet('Of Steinbrückner wasboxen, tweedehands installaties of levering in Duitsland aanbiedt; de bijbehorende pagina’s zijn voorwaardelijk.'),
  bullet('Core Web Vitals en laadsnelheid van de huidige site; meet dit na livegang opnieuw via PageSpeed Insights.'),
  bullet('Voor veel long-tail termen (wasstraat onderhoud, silowagen reinigen, waterrecycling wasstraat) gaf SE Ranking geen volume. Ze zijn opgenomen omdat ze bij de koopbeslissing horen, niet om verkeer.'),
];

const doc = new Document({
  styles: { default: { document: { run: { font: BODY, size: 21, color: ANTRACIET } } } },
  numbering: { config: [{ reference: 'bullets', levels: [{ level: 0, format: 'bullet', text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 460, hanging: 260 } } } }] }] },
  sections: [
    { properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } }, children: coverChildren },
    {
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440, header: 720, footer: 720 } } },
      headers: { default: new Header({ children: [new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: CW }],
        border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: ROOD_DIEP, space: 6 } },
        children: [
          new TextRun({ text: DOMAIN, font: MONO, size: 17, bold: true, color: ROOD_DIEP }),
          new TextRun({ children: [new Tab(), TITLE], font: MONO, size: 16, color: GRAY }),
        ] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: CW }],
        border: { top: { style: BorderStyle.SINGLE, size: 6, color: BORDER, space: 6 } },
        children: [
          new TextRun({ text: 'B. ANALYZED MARKETING', font: MONO, size: 16, bold: true, color: ROOD_DIEP }),
          new TextRun({ children: [new Tab(), PageNumber.CURRENT], font: MONO, size: 16, color: GRAY }),
        ] })] }) },
      children: bodyChildren,
    },
  ],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(process.argv[2], buf); console.log('DOCX written'); });
