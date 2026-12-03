import { createFileRoute } from "@tanstack/react-router";
import { LandingPage, landingHead } from "@/components/site/landing-page";
import { LANDINGS } from "@/content/landings";

const data = LANDINGS["seo-content"]!;

export const Route = createFileRoute("/seo-content")({
  head: () => landingHead(data, "/seo-content/"),
  component: () => <LandingPage data={data} />,
});
