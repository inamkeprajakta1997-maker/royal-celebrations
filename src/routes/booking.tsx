import { createFileRoute } from "@tanstack/react-router";
import { BookingPage } from "../royal/inquiry";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/booking")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/booking",
      "Book Your Celebration",
      "Send a booking inquiry for a celebration or mini hall event in Kedgaon.",
    ),
  component: BookingPage,
});
