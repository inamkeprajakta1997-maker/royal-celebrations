import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/terms-and-conditions")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/terms-and-conditions",
      "Terms and Conditions",
      "Read the terms for celebration and mini hall inquiries at The Royal Celebration.",
    ),
  component: () => <LegalPage terms />,
});
