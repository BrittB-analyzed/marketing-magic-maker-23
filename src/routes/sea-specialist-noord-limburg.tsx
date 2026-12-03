import { createFileRoute } from "@tanstack/react-router";
import { LandingPage, landingHead } from "@/components/site/landing-page";
import { LANDINGS } from "@/content/landings";

const data = LANDINGS["sea-specialist-noord-limburg"]!;

export const Route = createFileRoute("/sea-specialist-noord-limburg")({
  head: () => landingHead(data, "/sea-specialist-noord-limburg/"),
  component: () => <LandingPage data={data} />,
});
