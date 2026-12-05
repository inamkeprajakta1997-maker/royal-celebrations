import { media, brand, venueFaq, type Content } from "./content";

export function pageHead(
  content: Content,
  path: string,
  title: string,
  description: string,
  noIndex = false,
) {
  const override = content.seo?.[path];
  const name = override?.title || title + " | " + brand;
  const summary = override?.description || description;
  const base = content.settings.siteUrl.replace(/\/+$/, "");
  const canonical = /^https?:\/\//.test(base) ? base + path : "";
  const picture = override?.image || content.slides[0]?.image || media.hero;
  const image = /^https?:\/\//.test(picture)
    ? picture
    : canonical && picture.startsWith("/")
      ? base + picture
      : "";
  const business = {
    "@type": "LocalBusiness",
    name: brand,
    description: "Birthday celebration hall and mini hall for events in Kedgaon, Maharashtra.",
    telephone: content.settings.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kedgaon",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
      ...(content.settings.address && { streetAddress: content.settings.address }),
    },
    ...(base && { url: base }),
    ...(content.settings.instagram && { sameAs: [content.settings.instagram] }),
  };
  const structured: object[] = [business];
  if (path === "/celebration-hall" || path === "/mini-hall" || path.startsWith("/events/")) {
    structured.push(
      {
        "@type": "Service",
        serviceType: title,
        description: summary,
        provider: business,
        areaServed: content.settings.location,
      },
      {
        "@type": "FAQPage",
        mainEntity: venueFaq(content.settings.location).map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    );
  }
  if (canonical && path !== "/") {
    structured.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: base + "/" },
        { "@type": "ListItem", position: 2, name: title, item: canonical },
      ],
    });
  }
  return {
    meta: [
      { title: name },
      { name: "description", content: summary },
      { property: "og:title", content: name },
      { property: "og:description", content: summary },
      ...(canonical ? [{ property: "og:url", content: canonical }] : []),
      ...(image
        ? [
            { property: "og:image", content: image },
            { name: "twitter:image", content: image },
          ]
        : []),
      ...(noIndex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: canonical && !noIndex ? [{ rel: "canonical", href: canonical }] : [],
    scripts: noIndex
      ? []
      : [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": structured,
            }).replace(/</g, "\\u003c"),
          },
        ],
  };
}
