export type LandingSection = { h: string; p: string };
export type LandingFaq = { q: string; a: string };
export type LandingLink = { label: string; to: string };

export type Landing = {
  eyebrow: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  bullets: string[];
  sections: LandingSection[];
  faq: LandingFaq[];
  related: LandingLink[];
  /** Antwoordblok direct onder de H1, zie src/content/antwoordblokken.ts. */
  antwoord?: { kop: string; tekst: string };
};

import { LOCAL_LANDINGS } from "./landings-local";
import { TOPICAL_LANDINGS } from "./landings-topical";
import { ANTWOORDBLOKKEN } from "./antwoordblokken";

const ALLE: Record<string, Landing> = {
  ...LOCAL_LANDINGS,
  ...TOPICAL_LANDINGS,
};

export const LANDINGS: Record<string, Landing> = Object.fromEntries(
  Object.entries(ALLE).map(([slug, landing]) => [
    slug,
    ANTWOORDBLOKKEN[slug] ? { ...landing, antwoord: ANTWOORDBLOKKEN[slug] } : landing,
  ]),
);
