import { createFileRoute } from "@tanstack/react-router";
import { SpacePage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/mini-hall")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/mini-hall",
      "Mini Hall for Events in Kedgaon",
      "Explore The Royal Celebration Mini Hall for celebrations and gatherings in Kedgaon.",
    ),
  component: () => <SpacePage miniHall />,
});
