import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/contact")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/contact",
      "Contact and Location",
      "Contact The Royal Celebration in Kedgaon, Maharashtra or arrange a venue visit.",
    ),
  component: ContactPage,
});
