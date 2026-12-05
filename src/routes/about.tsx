import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/about")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/about",
      "About Us",
      "Meet The Royal Celebration, a birthday hall and mini hall for events in Kedgaon, Maharashtra.",
    ),
  component: AboutPage,
});
