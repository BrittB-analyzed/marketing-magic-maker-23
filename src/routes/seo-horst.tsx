import { createFileRoute } from "@tanstack/react-router";
import { LandingPage, landingHead } from "@/components/site/landing-page";
import { LANDINGS } from "@/content/landings";

const data = LANDINGS["seo-horst"]!;

export const Route = createFileRoute("/seo-horst")({
  head: () => landingHead(data, "/seo-horst/"),
  component: () => <LandingPage data={data} />,
});
