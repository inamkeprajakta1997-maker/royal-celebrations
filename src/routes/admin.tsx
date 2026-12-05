import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "../royal/admin";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/admin")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/admin",
      "Administration",
      "The Royal Celebration administration workspace.",
      true,
    ),
  component: AdminPage,
});
