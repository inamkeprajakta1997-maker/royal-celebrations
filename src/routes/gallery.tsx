import { createFileRoute } from "@tanstack/react-router";
import { GalleryPage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/gallery")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/gallery",
      "Gallery",
      "Explore imagery and celebration inspiration from The Royal Celebration.",
    ),
  component: GalleryPage,
});
