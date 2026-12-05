import { createFileRoute } from "@tanstack/react-router";
import { readContent } from "../royal/backend";
import { nav, publicEvents } from "../royal/content";

const escape = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const content = await readContent();
        const configured = content.settings.siteUrl;
        const origin = (
          /^https?:\/\//.test(configured) ? configured : new URL(request.url).origin
        ).replace(/\/+$/, "");
        const paths = [
          ...nav.map(([path]) => path),
          "/celebration-hall",
          "/booking",
          "/privacy-policy",
          "/terms-and-conditions",
          ...publicEvents(content).map((event) => "/events/" + event.slug),
        ];
        const xml =
          '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          paths.map((path) => "<url><loc>" + escape(origin + path) + "</loc></url>").join("") +
          "</urlset>";
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
      },
    },
  },
});
