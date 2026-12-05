import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, Play, X } from "lucide-react";
import { Link, useLocation } from "@tanstack/react-router";
import { useContent } from "./backend";
import {
  booking,
  brand,
  media,
  publicEvents,
  venueFaq,
  whatsapp,
  type Content,
  type GalleryItem,
} from "./content";
import { InquiryForm } from "./inquiry";
import {
  Action,
  EventRail,
  LocationLine,
  PageHero,
  Photo,
  Shell,
  VenuePanels,
} from "./site";

export function AboutPage() {
  const content = useContent();
  return (
    <Shell>
      <PageHero title="Every Moment Deserves a Royal Celebration." label="About Us" />
      <section className="royal-editorial royal-section">
        <div>
          <p className="royal-kicker">
            <span /> The Art of Celebration
          </p>
          <h2>A space for the people who matter.</h2>
          <p>
            {brand} is a birthday hall and mini hall in {content.settings.location}. Come together
            to celebrate a birthday or host a gathering.
          </p>
          <Action quiet href="/venue">
            Discover Our Spaces
          </Action>
        </div>
        <div className="royal-editorial-visual">
          <div className="royal-photo">
            <Photo src={content.hall.image} alt="Celebration hall concept" />
          </div>
          <div className="royal-photo">
            <Photo src={content.theatre.image} alt="Mini hall concept" />
          </div>
        </div>
      </section>
    </Shell>
  );
}
export function VenuePage() {
  const content = useContent();
  return (
    <Shell>
      <PageHero
        title="Two Spaces. A World of Possibilities."
        label="Our Venue"
        description="Explore our celebration hall and mini hall in Kedgaon."
      />
      <section className="royal-section">
        <VenuePanels content={content} />
        <div className="royal-actions royal-spaced">
          <Action href="/contact?visit=1">Schedule a Venue Visit</Action>
          <LocationLine content={content} />
        </div>
      </section>
    </Shell>
  );
}
function FAQ({ location }: { location: string }) {
  return (
    <section className="royal-section royal-faq">
      <h2>Before You Visit.</h2>
      {venueFaq(location).map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}
export function SpacePage({ miniHall = false }: { miniHall?: boolean }) {
  const content = useContent();
  const venue = miniHall ? content.theatre : content.hall;
  const eventSlug = miniHall ? "mini-hall" : "birthday-party";
  const pictures = content.gallery.filter((item) => item.published && item.category === eventSlug);
  return (
    <Shell>
      <PageHero
        title={
          miniHall ? "A Mini Hall for Your Special Events." : "Make Every Birthday Extraordinary."
        }
        label={venue.title}
        description={venue.description}
      />
      <section className={"royal-section royal-theatre" + (miniHall ? "" : " royal-hall-detail")}>
        <div className="royal-photo">
          <Photo src={venue.image} alt={venue.title} />
        </div>
        <div>
          <p className="royal-kicker">
            <span /> {content.settings.location}
          </p>
          <h2>{miniHall ? "Bring your guests together." : "Make the occasion your own."}</h2>
          <p>{venue.detail || venue.description}</p>
          {venue.capacity && <p>Capacity · {venue.capacity}</p>}
          {venue.facilities && (
            <ul>
              {venue.facilities
                .split("\n")
                .filter(Boolean)
                .map((item) => (
                  <li key={item}>{item}</li>
                ))}
            </ul>
          )}
          <div className="royal-actions">
            <Action href={booking(eventSlug)}>Book Your Experience</Action>
            <Action quiet href="/contact">
              Check Availability
            </Action>
          </div>
        </div>
      </section>
      {pictures.length > 0 && (
        <section className="royal-section">
          <GalleryGrid items={pictures} />
        </section>
      )}
      <FAQ location={content.settings.location} />
    </Shell>
  );
}
export function EventsPage() {
  const content = useContent();
  const events = publicEvents(content);
  return (
    <Shell>
      <PageHero
        title="One Space. Endless Celebrations."
        label="Celebrations"
        description="Find an experience for the moment you want to celebrate."
      />
      <section className="royal-section royal-rail-section">
        <div className="royal-section-heading">
          <h2>
            Find Your <em>Occasion.</em>
          </h2>
        </div>
        {events.length ? (
          <EventRail events={events} />
        ) : (
          <p>Contact us to discuss your occasion.</p>
        )}
      </section>
    </Shell>
  );
}
export function EventPage({ slug }: { slug: string }) {
  const content = useContent();
  const event = content.events.find((item) => item.slug === slug && item.published);
  if (!event)
    return (
      <Shell>
        <PageHero title="Explore Our Celebrations." label="Celebrations" />
        <section className="royal-section">
          <p>This experience is currently unavailable. Our team can help you plan an occasion.</p>
          <Action href="/events">Browse Celebrations</Action>
        </section>
      </Shell>
    );
  const gallery = content.gallery.filter((item) => item.category === slug && item.published);
  return (
    <Shell>
      <PageHero title={event.title} label={event.title} description={event.description} />
      <section className="royal-section royal-theatre">
        <div className="royal-photo">
          <Photo src={event.image} alt={event.title} />
        </div>
        <div>
          <p className="royal-kicker">
            <span /> {content.settings.location}
          </p>
          <h2>Celebrate it your way.</h2>
          <p>{event.detail || event.description}</p>
          <Action href={booking(slug)}>Plan This Celebration</Action>
        </div>
      </section>
      {gallery.length > 0 && (
        <section className="royal-section">
          <GalleryGrid items={gallery} />
        </section>
      )}
      <FAQ location={content.settings.location} />
    </Shell>
  );
}
const galleryPreview: GalleryItem[] = [
  {
    id: "mini-hall-preview",
    url: media.miniHall,
    type: "image",
    category: "mini-hall",
    caption: "Mini hall event concept",
    order: 1,
    published: true,
    concept: true,
  },
  {
    id: "decor-preview",
    url: media.hero,
    type: "image",
    category: "birthday-party",
    caption: "Birthday décor concept",
    order: 2,
    published: true,
    concept: true,
  },
];
function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef(0);
  const [current, setCurrent] = useState<string | null>(null);
  const index = items.findIndex((item) => item.id === current);
  const item = items.at(index < 0 ? items.length : index);
  const move = (direction: number) => {
    if (items.length)
      setCurrent(items[(Math.max(index, 0) + direction + items.length) % items.length]?.id ?? null);
  };
  const open = (id: string) => {
    setCurrent(id);
    dialog.current?.showModal();
  };
  return (
    <>
      <div className="royal-gallery-grid">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className="royal-gallery-tile royal-photo"
            onClick={() => open(item.id)}
            aria-label={"Open " + (item.caption || item.type)}
          >
            {item.type === "video" ? (
              <video src={item.url} preload="none" muted playsInline />
            ) : (
              <Photo src={item.url} alt={item.caption} />
            )}
            <span>{item.caption}</span>
            {item.type === "video" ? <Play /> : <Expand />}
          </button>
        ))}
      </div>
      <dialog
        className="royal-lightbox"
        ref={dialog}
        aria-label="Gallery viewer"
        onClose={() => setCurrent(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <button aria-label="Close gallery" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        {item && (
          <figure
            onTouchStart={(e) => {
              touch.current = e.touches[0]?.clientX ?? 0;
            }}
            onTouchEnd={(e) => {
              const distance = touch.current - (e.changedTouches[0]?.clientX ?? touch.current);
              if (Math.abs(distance) > 45) move(Math.sign(distance));
            }}
          >
            {item.type === "video" ? (
              <video key={item.id} src={item.url} controls playsInline />
            ) : (
              <img src={item.url} alt={item.caption} />
            )}
            <figcaption>
              {item.caption}
              {item.concept || item.caption.toLowerCase().includes("concept")
                ? " · Concept imagery"
                : ""}
            </figcaption>
          </figure>
        )}
        {items.length > 1 && (
          <div>
            <button aria-label="Previous item" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <span>
              {index + 1} / {items.length}
            </span>
            <button aria-label="Next item" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
export function GalleryPage() {
  const content = useContent();
  const [filter, setFilter] = useState("all");
  const items = content.gallery.filter((item) => item.published).sort((a, b) => a.order - b.order);
  const visible = items.length ? items : galleryPreview;
  const filters = publicEvents(content).filter((event) =>
    visible.some((item) => item.category === event.slug),
  );
  return (
    <Shell>
      <PageHero title="Moments Worth Remembering." label="Royal Memories" />
      <section className="royal-section">
        <div className="royal-filters" role="group" aria-label="Gallery filters">
          {(
            [
              ["all", "All media"],
              ...filters.map((item) => [item.slug, item.title] as const),
              ...(visible.some((item) => item.type === "video")
                ? ([["video", "Videos & reels"]] as const)
                : []),
            ] as const
          ).map(([key, label]) => (
            <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label}
            </button>
          ))}
        </div>
        <GalleryGrid
          items={visible.filter(
            (item) => filter === "all" || item.category === filter || item.type === filter,
          )}
        />
      </section>
    </Shell>
  );
}
export function PackagesPage() {
  const content = useContent();
  const packages = content.packages.filter((item) => item.published);
  return (
    <Shell>
      <PageHero
        title="Make It Entirely Yours."
        label="Packages"
        description="Explore celebration options or ask us to put together something personal."
      />
      <section className="royal-section">
        {packages.length ? (
          <div className="royal-packages">
            {packages.map((item) => (
              <article key={item.id}>
                {item.image && (
                  <div className="royal-photo">
                    <Photo src={item.image} alt="" />
                  </div>
                )}
                <div>
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                  <p>{item.showPrice && item.price ? item.price : "Request Package Details"}</p>
                  {item.duration && <p>Duration · {item.duration}</p>}
                  {item.capacity && <p>Capacity · {item.capacity}</p>}
                  {item.inclusions && (
                    <ul>
                      {item.inclusions
                        .split("\n")
                        .filter(Boolean)
                        .map((entry) => (
                          <li key={entry}>{entry}</li>
                        ))}
                    </ul>
                  )}
                  {item.options && <p>{item.options}</p>}
                  <Action href={booking(item.category, item.id)}>Book Now</Action>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="royal-empty">
            <h2>Request Package Details.</h2>
            <p>Tell us about your occasion and we’ll share the options.</p>
            <Action href="/booking">Request Package Details</Action>
          </div>
        )}
      </section>
    </Shell>
  );
}
export function ContactPage() {
  const content = useContent();
  const { settings } = content;
  const isVisit =
    new URLSearchParams(useLocation({ select: (location) => location.searchStr })).get("visit") ===
    "1";
  const wa = whatsapp(settings.whatsapp);
  return (
    <Shell>
      <PageHero
        title="Let’s Talk About Your Celebration."
        label="Contact"
        description={settings.location}
      />
      <section className="royal-section royal-contact">
        <div>
          <p className="royal-kicker">
            <span /> Find us
          </p>
          <h2>{brand}</h2>
          <LocationLine content={content} />
          {settings.address && <p>{settings.address}</p>}
          {settings.timings && <p>{settings.timings}</p>}
          <div className="royal-contact-links">
            <Action quiet href={"tel:" + settings.phone.replace(/[^+\d]/g, "")}>
              {settings.phone}
            </Action>
            {wa && (
              <Action quiet href={wa}>
                WhatsApp inquiry
              </Action>
            )}
            {settings.instagram && (
              <Action quiet href={settings.instagram}>
                Instagram
              </Action>
            )}
            {settings.maps && (
              <Action quiet href={settings.maps}>
                Get Directions
              </Action>
            )}
          </div>
          {!isVisit && <Action href="/contact?visit=1">Schedule a Venue Visit</Action>}
        </div>
        <InquiryForm key={String(isVisit)} kind={isVisit ? "visit" : "contact"} />
      </section>
    </Shell>
  );
}
export function LegalPage({ terms = false }: { terms?: boolean }) {
  const content: Content = useContent();
  return (
    <Shell>
      <PageHero
        title={terms ? "Terms and Conditions" : "Privacy Policy"}
        label={terms ? "Terms and Conditions" : "Privacy Policy"}
      />
      <section className="royal-section royal-legal">
        {terms ? (
          <>
            <h2>Booking inquiries</h2>
            <p>
              Submitting an inquiry requests a conversation about your occasion. A booking is
              confirmed once the venue approves it. Ask the venue to confirm the date, time, price,
              inclusions and cancellation terms for your event.
            </p>
            <h2>Website imagery</h2>
            <p>
              Images marked “Concept imagery” illustrate the design and event ideas. Contact the
              venue for details about the actual spaces and available setups.
            </p>
          </>
        ) : (
          <>
            <h2>Information you provide</h2>
            <p>
              The inquiry form collects the contact information and event details you choose to
              share. The venue uses this information to respond to your inquiry and coordinate your
              requested celebration or visit.
            </p>
            <h2>Questions about your information</h2>
            <p>
              Contact {brand} at {content.settings.phone} to ask about your inquiry data or request
              a correction.
            </p>
          </>
        )}
        <Link className="royal-text-link" to="/contact">
          Contact the venue
        </Link>
      </section>
    </Shell>
  );
}
