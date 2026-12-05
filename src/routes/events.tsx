import { createFileRoute } from "@tanstack/react-router";
import { EventsPage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/events")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/events",
      "Celebrations in Kedgaon",
      "Explore birthday celebrations and mini hall events in Kedgaon.",
    ),
  component: EventsPage,
});
