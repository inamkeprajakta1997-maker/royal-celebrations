import { createFileRoute } from "@tanstack/react-router";
import { AdminLogin } from "../royal/admin";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/admin_/login")({
  head: ({ matches }) =>
    pageHead(
      (matches[0]?.loaderData as Content | undefined) ?? baseContent,
      "/admin/login",
      "Admin Sign In",
      "Sign in to The Royal Celebration administration workspace.",
      true,
    ),
  component: AdminLogin,
});
