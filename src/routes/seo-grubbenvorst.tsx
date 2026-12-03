import { createFileRoute } from "@tanstack/react-router";
import { LandingPage, landingHead } from "@/components/site/landing-page";
import { LANDINGS } from "@/content/landings";

const data = LANDINGS["seo-grubbenvorst"]!;

export const Route = createFileRoute("/seo-grubbenvorst")({
  head: () => landingHead(data, "/seo-grubbenvorst/"),
  component: () => <LandingPage data={data} />,
});
