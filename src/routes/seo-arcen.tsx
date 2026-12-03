import { createFileRoute } from "@tanstack/react-router";
import { LandingPage, landingHead } from "@/components/site/landing-page";
import { LANDINGS } from "@/content/landings";

const data = LANDINGS["seo-arcen"]!;

export const Route = createFileRoute("/seo-arcen")({
  head: () => landingHead(data, "/seo-arcen/"),
  component: () => <LandingPage data={data} />,
});
