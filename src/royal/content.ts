export const media = {
  logo: "/royal-celebration-mark.png",
  hero: "/royal-concept-hero.webp",
  hall: "/royal-concept-hall.webp",
  miniHall: "/royal-mini-hall-illustration.webp",
};
export const brand = "The Royal Celebration";
export const defaults = {
  phone: "+91 9322401858",
  location: "Kedgaon, Maharashtra",
  whatsapp: "+91 9322401858",
  instagram: "",
  maps: "",
  timings: "",
  address: "",
  logo: media.logo,
  intro: true,
  siteUrl: "",
};
export const nav = [
  ["/", "Home"],
  ["/about", "About Us"],
  ["/venue", "Our Venue"],
  ["/events", "Celebrations"],
  ["/mini-hall", "Mini Hall"],
  ["/gallery", "Gallery"],
  ["/packages", "Packages"],
  ["/contact", "Contact"],
] as const;
const miniHallSlide = {
  title: "A Mini Hall for Your Special Events.",
  description: "Bring your guests together for celebrations and gatherings in Kedgaon.",
  image: media.miniHall,
  label: "Explore Mini Hall",
  href: "/mini-hall",
};
export const slides = [
  {
    title: "Make Every Birthday Extraordinary.",
    description: "A beautiful space for unforgettable celebrations.",
    image: media.hero,
    label: "Explore Birthday Celebrations",
    href: "/events/birthday-party",
  },
  miniHallSlide,
  {
    title: "Little Moments. Royal Memories.",
    description: "Celebrate life's special occasions in an extraordinary setting.",
    image: media.hall,
    label: "Plan Your Celebration",
    href: "/booking",
  },
];
export const events = [
  {
    slug: "birthday-party",
    title: "Birthday Party",
    description: "Bring your favourite people together for a birthday that feels entirely yours.",
    image: media.hero,
    published: true,
  },
  {
    slug: "mini-hall",
    title: "Mini Hall",
    description: "Plan your next celebration or gathering in our Mini Hall.",
    image: media.miniHall,
    published: true,
  },
  ...(
    [
      ["baby-shower", "Baby Shower"],
      ["engagement", "Engagement"],
      ["family-functions", "Family Functions"],
      ["corporate-events", "Corporate Events"],
      ["kids-party", "Kids Party"],
      ["private-celebrations", "Private Celebrations"],
      ["anniversary", "Anniversary"],
    ] as const
  ).map(([slug, title]) => ({ slug, title, description: "", image: media.hall, published: false })),
];
export type EventItem = (typeof events)[number] & { detail?: string };
export type GalleryItem = {
  id: string;
  url: string;
  type: "image" | "video";
  category: string;
  caption: string;
  order: number;
  published: boolean;
  concept?: boolean;
};
export type Package = {
  id: string;
  title: string;
  category: string;
  image: string;
  price: string;
  showPrice: boolean;
  description: string;
  inclusions: string;
  duration: string;
  capacity: string;
  options: string;
  published: boolean;
};
export type Review = {
  id: string;
  name: string;
  quote: string;
  photo: string;
  rating?: number;
  published: boolean;
};
export type Venue = {
  title: string;
  description: string;
  detail?: string;
  image: string;
  facilities?: string;
  capacity?: string;
};
export type Content = {
  settings: typeof defaults;
  events: EventItem[];
  slides: ((typeof slides)[number] & { video?: string })[];
  gallery: GalleryItem[];
  packages: Package[];
  reviews: Review[];
  hall: Venue;
  theatre: Venue;
  homepage: { editorial: string; closing: string; featured: string };
  comparison?: { before: string; after: string };
  seo?: Record<string, { title: string; description: string; image?: string }>;
};
export const baseContent: Content = {
  settings: defaults,
  events,
  slides,
  gallery: [],
  packages: [],
  reviews: [],
  hall: {
    title: "The Celebration Hall",
    description: "A space to bring your favourite people together and make the occasion your own.",
    image: media.hall,
  },
  theatre: {
    title: "The Mini Hall",
    description: "An event space for celebrations and gatherings in Kedgaon.",
    image: media.miniHall,
  },
  homepage: {
    editorial: "More Than a Venue. A Memory in the Making.",
    closing: "Your Special Day. Our Royal Touch.",
    featured: "",
  },
};
export const isMiniHallEvent = (slug: string) => slug === "mini-hall" || slug === "mini-theatre";
export const eventSlug = (slug: string) => (isMiniHallEvent(slug) ? "mini-hall" : slug);

export function mergeContent(content: Partial<Content>): Content {
  const miniHall = content.events?.find((item) => item.slug === "mini-hall");
  const defaultMiniHall = events.find((item) => item.slug === "mini-hall");
  const legacyImage = "/royal-concept-theatre.webp";
  const legacyVenue =
    content.theatre?.title.toLowerCase().includes("theatre") ||
    content.theatre?.image === legacyImage;
  const miniHallVenue = (legacyVenue ? undefined : content.theatre) ?? baseContent.theatre;
  const hall = content.hall ?? baseContent.hall;
  return {
    ...baseContent,
    ...content,
    settings: {
      ...baseContent.settings,
      ...content.settings,
      whatsapp: content.settings?.whatsapp?.trim() || defaults.whatsapp,
    },
    theatre:
      miniHallVenue.image === hall.image
        ? { ...miniHallVenue, image: media.miniHall }
        : miniHallVenue,
    events:
      content.events?.flatMap((item) =>
        item.slug !== "mini-theatre"
          ? [item]
          : miniHall || !defaultMiniHall
            ? []
            : [{ ...defaultMiniHall, published: item.published }],
      ) ?? events,
    slides:
      content.slides?.map((slide) =>
        slide.href.includes("mini-theatre") || slide.image === legacyImage ? miniHallSlide : slide,
      ) ?? slides,
    gallery:
      content.gallery
        ?.filter((item) => item.url !== legacyImage)
        .map((item) => ({ ...item, category: eventSlug(item.category) })) ?? [],
    packages:
      content.packages?.map((item) => ({ ...item, category: eventSlug(item.category) })) ?? [],
    homepage: {
      ...baseContent.homepage,
      ...content.homepage,
      featured: eventSlug(content.homepage?.featured ?? ""),
    },
  };
}

export const publicEvents = (content: Content) => content.events.filter((event) => event.published);
export const concept = (url: string) => [media.hero, media.hall, media.miniHall].includes(url);
export const booking = (event?: string, pkg?: string) =>
  "/booking?" + new URLSearchParams({ ...(event && { event }), ...(pkg && { package: pkg }) });
export const whatsapp = (
  number: string,
  message = "Hello, I would like to enquire about The Royal Celebration.",
) =>
  number
    ? "https://wa.me/" + number.replace(/\D/g, "") + "?text=" + encodeURIComponent(message)
    : "";
export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export const venueFaq = (location: string) =>
  [
    [
      "Where is The Royal Celebration?",
      "The Royal Celebration is located in " +
        location +
        ". Contact the venue for directions and to arrange a visit.",
    ],
    [
      "How do I check my preferred date?",
      "Send an inquiry with your preferred date and time. The venue team will follow up about availability.",
    ],
    [
      "How do I find out what a package costs?",
      "Request package details through the booking planner or call the venue.",
    ],
  ] as const;
