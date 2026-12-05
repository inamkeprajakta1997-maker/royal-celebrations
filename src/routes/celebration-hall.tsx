import { createFileRoute } from "@tanstack/react-router";
import { SpacePage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/celebration-hall")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/celebration-hall",
      "Birthday Celebration Hall in Kedgaon",
      "Plan your next birthday at The Royal Celebration birthday hall in Kedgaon, Maharashtra.",
    ),
  component: SpacePage,
});
