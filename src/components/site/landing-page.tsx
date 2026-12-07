import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { SiteLayout } from "./site-chrome";
import { CtaBand, FaqBlock, PageHero, Section, SectionHeading, faqJsonLd } from "./page-bits";
import { BrandIcon, type BrandIconName } from "./brand-icon";
import type { Landing } from "@/content/landings";
import { seoMetaWithFallback } from "@/data/seo-meta";
import { breadcrumbSchema, graph, localBusinessSchema, personSchema, productReviewSchema, serviceSchema } from "@/lib/schema";
import { ReviewsSection } from "./reviews";

const SECTION_ICONS: BrandIconName[] = ["seo", "geo", "keywords", "content", "linkbuilding", "grafiek"];

/** Naam voor schema en kruimelpad: de title zonder het merkachtervoegsel. */
function schemaNaam(data: Landing) {
  return data.title.replace(/\s*\|\s*B\. Analyzed\s*$/, "").split(" | ")[0].trim();
}

export function landingHead(data: Landing, path?: string, opts?: { reviewSnippet?: boolean }) {
  const scripts = [{ type: "application/ld+json", children: faqJsonLd(data.faq) }];
  if (path) {
    const naam = schemaNaam(data);
    // Zonder prijs: het standaardbedrag in serviceSchema geldt niet voor elke
    // dienst (linkbuilding, social media en losse tarieven wijken af).
    const { offers: _offers, ...dienst } = serviceSchema({ name: naam, description: data.description, path });
    scripts.push({
      type: "application/ld+json",
      children: graph(
        dienst,
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: naam, path },
        ]),
        ...(opts?.reviewSnippet ? [productReviewSchema({ name: naam, description: data.description, path })] : []),
      ),
    });
  }
  // Pagina's met een antwoordblok krijgen ook de vestiging en Britt als
  // persoon mee, zodat AI-zoekmachines naam, plaats en rol aan elkaar koppelen.
  if (data.antwoord) {
    scripts.push({ type: "application/ld+json", children: graph(localBusinessSchema(), personSchema()) });
  }
  return {
    meta: seoMetaWithFallback(path ?? "", data.title, data.description),
    scripts,
  };
}

export function LandingPage({ data, extra, reviews }: { data: Landing; extra?: React.ReactNode; reviews?: boolean }) {
  return (
    <SiteLayout>
      <PageHero eyebrow={data.eyebrow} title={data.h1} intro={data.intro} />
      {data.antwoord && (
        <div className="mx-auto max-w-6xl px-6 pt-12 sm:pt-16">
          <div className="rounded-2xl border border-brand-line border-l-4 border-l-brand-red bg-white p-7">
            <h2 className="text-xl font-semibold tracking-tight">{data.antwoord.kop}</h2>
            <p className="mt-3 text-base leading-relaxed text-brand-ink">{data.antwoord.tekst}</p>
          </div>
        </div>
      )}
      <Section className={data.antwoord ? "!pt-12 sm:!pt-16" : ""}>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-10">
            {data.sections.map((s, i) => (
              <div key={s.h} className="flex gap-5">
                <BrandIcon name={SECTION_ICONS[i % SECTION_ICONS.length]} className="mt-1" />
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">{s.h}</h2>
                  <p className="mt-3 text-base leading-relaxed text-brand-muted">{s.p}</p>
                </div>
              </div>
            ))}
          </div>
          <aside className="h-fit rounded-2xl border border-brand-line bg-white p-8">
            <BrandIcon name="strategie" size="sm" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-red">
              Waarom B. Analyzed
            </p>
            <ul className="mt-5 space-y-3">
              {data.bullets.map((b) => (
                <li key={b} className="flex gap-3 text-sm leading-relaxed text-brand-muted">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand-green" strokeWidth={2.5} />
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-brand-line pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-muted">
                Verder lezen
              </p>
              <ul className="mt-3 space-y-2">
                {data.related.map((r) => (
                  <li key={r.to}>
                    <Link to={r.to} className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-brand-red">
                      {r.label} <ArrowRight className="size-3.5 text-brand-red" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>
      {reviews && <ReviewsSection initial={3} linkToAll />}
      {extra}
      <FaqBlock items={data.faq} />
      <CtaBand />
    </SiteLayout>
  );
}

export function SimplePage({
  eyebrow,
  title,
  intro,
  sections,
  cta = true,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: { h: string; p: string }[];
  cta?: boolean;
}) {
  return (
    <SiteLayout>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} />
      <Section>
        <div className="max-w-3xl space-y-8">
          {sections.map((s) => (
            <div key={s.h}>
              <h2 className="text-xl font-semibold tracking-tight">{s.h}</h2>
              <p className="mt-2 text-base leading-relaxed text-brand-muted">{s.p}</p>
            </div>
          ))}
        </div>
      </Section>
      {cta && <CtaBand />}
    </SiteLayout>
  );
}
