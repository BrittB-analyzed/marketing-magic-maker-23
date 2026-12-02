#!/usr/bin/env node
/**
 * Meldt pagina's aan bij IndexNow (Bing, Yandex, Seznam, Naver). Bing deelt de
 * melding met Copilot en ChatGPT-search, die op de Bing-index leunen.
 *
 * Gebruik:
 *   node scripts/indexnow.mjs                    alle URL's uit de live sitemap
 *   node scripts/indexnow.mjs --dagen 2          alleen URL's met lastmod in de laatste 2 dagen
 *   node scripts/indexnow.mjs /seo-venlo/ /seo-limburg/   alleen deze pagina's
 *
 * Draai dit pas NA een geslaagde uitrol: IndexNow controleert of het
 * sleutelbestand live op de site staat.
 */

const HOST = "b-analyzed.com";
const SITE_URL = `https://${HOST}`;
const KEY = "eae5f3ea346d095d38a197b57bfc3d48";
const KEY_LOCATION = `${SITE_URL}/${KEY}.txt`;

const args = process.argv.slice(2);
const dagenIdx = args.indexOf("--dagen");
const dagen = dagenIdx >= 0 ? Number(args[dagenIdx + 1]) : null;
const paden = args.filter((a, i) => a.startsWith("/") && !(dagenIdx >= 0 && i === dagenIdx + 1));

async function urlsUitSitemap() {
  const res = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!res.ok) throw new Error(`Sitemap niet bereikbaar: HTTP ${res.status}`);
  const xml = await res.text();
  const grens = dagen ? Date.now() - dagen * 86_400_000 : null;
  const urls = [];
  for (const blok of xml.split("<url>").slice(1)) {
    const loc = blok.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const lastmod = blok.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (!loc) continue;
    if (grens && (!lastmod || Date.parse(lastmod) < grens)) continue;
    urls.push(loc);
  }
  return urls;
}

const urlList = paden.length ? paden.map((p) => `${SITE_URL}${p}`) : await urlsUitSitemap();

if (!urlList.length) {
  console.log("Geen URL's om aan te melden.");
  process.exit(0);
}

const sleutel = await fetch(KEY_LOCATION);
if (!sleutel.ok || (await sleutel.text()).trim() !== KEY) {
  console.error(`Sleutelbestand ${KEY_LOCATION} staat (nog) niet live. Eerst uitrollen.`);
  process.exit(1);
}

// IndexNow accepteert maximaal 10.000 URL's per verzoek.
for (let i = 0; i < urlList.length; i += 10_000) {
  const deel = urlList.slice(i, i + 10_000);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: deel }),
  });
  // 200 = ontvangen, 202 = ontvangen, sleutel wordt nog gecontroleerd.
  if (res.status !== 200 && res.status !== 202) {
    console.error(`IndexNow gaf HTTP ${res.status}: ${await res.text()}`);
    process.exit(1);
  }
  console.log(`IndexNow: ${deel.length} URL's aangemeld (HTTP ${res.status}).`);
}
