import { createFileRoute } from "@tanstack/react-router";
import { readContent } from "../royal/backend";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { settings } = await readContent();
        const origin = (
          /^https?:\/\//.test(settings.siteUrl) ? settings.siteUrl : new URL(request.url).origin
        ).replace(/\/+$/, "");
        return new Response(
          "User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: " + origin + "/sitemap.xml\n",
          { headers: { "Content-Type": "text/plain; charset=utf-8" } },
        );
      },
    },
  },
});
