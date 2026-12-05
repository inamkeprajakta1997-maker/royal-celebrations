import { createFileRoute, redirect } from "@tanstack/react-router";
import { EventPage } from "../royal/pages";
import { pageHead } from "../royal/seo";
import { baseContent, type Content } from "../royal/content";

export const Route = createFileRoute("/events_/$slug")({
  beforeLoad: ({ params }) => {
    if (params.slug === "mini-theatre") {
      throw redirect({ to: "/events/$slug", params: { slug: "mini-hall" }, statusCode: 301 });
    }
  },
  head: ({ matches, params }) => {
    const content = (matches[0]?.loaderData as Content | undefined) ?? baseContent;
    const event = content.events.find((item) => item.slug === params.slug && item.published);
    return pageHead(
      content,
      "/events/" + params.slug,
      event ? event.title + " in Kedgaon" : "Celebrations",
      event?.description || "Explore celebration experiences at The Royal Celebration in Kedgaon.",
      !event,
    );
  },
  component: EventRoute,
});

function EventRoute() {
  return <EventPage slug={Route.useParams().slug} />;
}
