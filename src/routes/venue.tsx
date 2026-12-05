import { createFileRoute } from "@tanstack/react-router";
import { VenuePage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/venue")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/venue",
      "Our Venue in Kedgaon",
      "Explore the celebration hall and mini hall for events and arrange a venue visit in Kedgaon.",
    ),
  component: VenuePage,
});
