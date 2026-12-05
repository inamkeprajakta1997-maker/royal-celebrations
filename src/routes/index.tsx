import { createFileRoute } from "@tanstack/react-router";
import { Home } from "../royal/site";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/",
      "Birthday Hall & Mini Hall in Kedgaon",
      "Plan a birthday celebration or mini hall event at The Royal Celebration in Kedgaon, Maharashtra.",
    ),
  component: Home,
});
