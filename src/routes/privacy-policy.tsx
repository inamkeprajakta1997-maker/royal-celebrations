import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/privacy-policy")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/privacy-policy",
      "Privacy Policy",
      "Read how The Royal Celebration uses the information you provide in an inquiry.",
    ),
  component: LegalPage,
});
