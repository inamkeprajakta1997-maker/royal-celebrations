import { createFileRoute } from "@tanstack/react-router";
import { PackagesPage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/packages")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/packages",
      "Celebration Packages",
      "Request package details for your celebration or mini hall event in Kedgaon.",
    ),
  component: PackagesPage,
});
