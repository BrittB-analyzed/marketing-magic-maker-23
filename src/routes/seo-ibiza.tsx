import { createFileRoute } from "@tanstack/react-router";
import { LandingPage, landingHead } from "@/components/site/landing-page";
import { LANDINGS } from "@/content/landings";

const data = LANDINGS["seo-ibiza"]!;

export const Route = createFileRoute("/seo-ibiza")({
  head: () => landingHead(data, "/seo-ibiza/"),
  component: () => <LandingPage data={data} />,
});
