import { createFileRoute } from "@tanstack/react-router";
import { LandingPage, landingHead } from "@/components/site/landing-page";
import { LANDINGS } from "@/content/landings";

const data = LANDINGS["online-marketing-strategie"]!;

export const Route = createFileRoute("/online-marketing-strategie")({
  head: () => landingHead(data, "/online-marketing-strategie/"),
  component: () => <LandingPage data={data} />,
});
