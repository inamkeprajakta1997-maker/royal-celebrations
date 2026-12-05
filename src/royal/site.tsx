import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowDown,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  Instagram,
  MapPin,
  Menu,
  MessageCircle,
  Pause,
  Phone,
  Play,
  X,
} from "lucide-react";
import { Link, useLocation } from "@tanstack/react-router";
import { useContent } from "./backend";
import {
  booking,
  brand,
  concept,
  media,
  nav,
  publicEvents,
  whatsapp,
  type Content,
  type EventItem,
} from "./content";

export function Action({
  href,
  children,
  quiet = false,
}: {
  href: string;
  children: ReactNode;
  quiet?: boolean;
}) {
  const className = quiet ? "royal-text-link" : "royal-button";
  const label = (
    <>
      {children}
      <ArrowUpRight size={15} aria-hidden="true" />
    </>
  );
  return href.startsWith("/") ? (
    <Link to={href} className={className}>
      {label}
    </Link>
  ) : (
    <a href={href} className={className}>
      {label}
    </a>
  );
}
export function Photo({ src, alt, eager = false }: { src: string; alt: string; eager?: boolean }) {
  const [failed, setFailed] = useState("");
  return (
    <>
      {src && failed !== src && (
        <picture>
          {src === media.hero && (
            <source media="(max-width: 720px)" srcSet="/royal-concept-hero-mobile.webp" />
          )}
          <img
            src={src}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "auto"}
            onError={() => setFailed(src)}
          />
        </picture>
      )}
      {concept(src) && <span className="royal-image-credit">Concept imagery</span>}
    </>
  );
}
function Brand({ logo }: { logo: string }) {
  const [failed, setFailed] = useState("");
  return (
    <Link to="/" className="royal-brand" aria-label={brand + " home"}>
      {logo && failed !== logo && <img src={logo} alt="" onError={() => setFailed(logo)} />}
      <span>
        <small>THE</small>ROYAL CELEBRATION
      </span>
    </Link>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  const { settings } = useContent();
  const pathname = useLocation({ select: (location) => location.pathname });
  const [menu, setMenu] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 30);
      const amount =
        window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progress.current) progress.current.style.transform = "scaleX(" + amount + ")";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);
  useEffect(() => {
    if (!menu) return;
    const desktop = window.matchMedia("(min-width: 1131px)");
    const resize = () => {
      if (desktop.matches) setMenu(false);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", resize);
    window.addEventListener("keydown", close);
    return () => {
      desktop.removeEventListener("change", resize);
      window.removeEventListener("keydown", close);
      document.body.style.overflow = previous;
    };
  }, [menu]);
  const wa = whatsapp(settings.whatsapp);
  return (
    <div className="royal" id="royal-top">
      <a className="royal-skip" href="#main-content">
        Skip to content
      </a>
      <header className={"royal-header" + (scrolled || menu ? " is-glass" : "")}>
        <Brand logo={settings.logo} />
        <nav aria-label="Main navigation" className="royal-nav">
          {nav.map(([href, title]) => (
            <Link key={href} to={href} aria-current={pathname === href ? "page" : undefined}>
              {title}
            </Link>
          ))}
        </nav>
        <div className="royal-header-book">
          <Action href="/booking">Book Your Celebration</Action>
        </div>
        <button
          ref={menuButton}
          type="button"
          className="royal-menu-button"
          aria-expanded={menu}
          aria-controls="royal-mobile-nav"
          aria-label={menu ? "Close navigation" : "Open navigation"}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <div className="royal-scroll-progress" ref={progress} />
      </header>
      {menu && (
        <nav className="royal-mobile-nav" id="royal-mobile-nav" aria-label="Mobile navigation">
          {nav.map(([href, title], index) => (
            <Link
              style={{ animationDelay: index * 45 + "ms" }}
              key={href}
              to={href}
              onClick={() => setMenu(false)}
            >
              {title}
            </Link>
          ))}
          <Link to="/booking" onClick={() => setMenu(false)}>
            Book Your Celebration <ArrowUpRight />
          </Link>
        </nav>
      )}
      <main id="main-content" inert={menu}>
        {children}
      </main>
      <footer className="royal-footer" inert={menu}>
        {pathname !== "/" && (
          <div className="royal-footer-cta">
            <div>
              <h2>Planning a celebration?</h2>
              <p>Share your occasion, preferred date, and guest count.</p>
            </div>
            <Action href="/booking">Book Your Celebration</Action>
          </div>
        )}
        <div className="royal-footer-grid">
          <div className="royal-footer-brand">
            <Brand logo={settings.logo} />
            <p>A birthday hall and mini hall for celebrations in {settings.location}.</p>
          </div>
          <nav className="royal-footer-links" aria-label="Explore">
            <h3>Explore</h3>
            <Link to="/about">About Us</Link>
            <Link to="/venue">Our Venue</Link>
            <Link to="/events">Celebrations</Link>
            <Link to="/gallery">Gallery</Link>
          </nav>
          <nav className="royal-footer-links" aria-label="Plan your event">
            <h3>Plan Your Event</h3>
            <Link to="/celebration-hall">Celebration Hall</Link>
            <Link to="/mini-hall">Mini Hall</Link>
            <Link to="/packages">Packages</Link>
            <Link to="/contact" search={() => ({ visit: "1" })}>
              Schedule a Venue Visit
            </Link>
          </nav>
          <div className="royal-footer-links royal-footer-contact">
            <h3>Get in Touch</h3>
            <a href={"tel:" + settings.phone.replace(/[^+\d]/g, "")}>
              <Phone size={16} aria-hidden="true" /> {settings.phone}
            </a>
            {wa && (
              <a href={wa}>
                <MessageCircle size={16} aria-hidden="true" /> WhatsApp
              </a>
            )}
            {settings.maps ? (
              <a href={settings.maps}>
                <MapPin size={16} aria-hidden="true" /> Get directions
              </a>
            ) : (
              <Link to="/contact">
                <MapPin size={16} aria-hidden="true" /> {settings.location}
              </Link>
            )}
            {settings.instagram && (
              <a href={settings.instagram}>
                <Instagram size={16} aria-hidden="true" /> Instagram
              </a>
            )}
          </div>
        </div>
        <div className="royal-footer-bottom">
          <p className="royal-copyright">
            &copy; {new Date().getFullYear()} {brand}
          </p>
          <nav aria-label="Legal">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
          </nav>
          <a className="royal-footer-top" href="#royal-top">
            Back to top <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </footer>
      {wa && (
        <a
          className="royal-whatsapp-float"
          href={wa}
          aria-label="Chat on WhatsApp"
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={23} aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      )}
      <div className="royal-mobile-actions">
        <a href={"tel:" + settings.phone.replace(/[^+\d]/g, "")}>
          <Phone size={15} />
          Call
        </a>
        {wa && (
          <a href={wa}>
            <MessageCircle size={15} />
            WhatsApp
          </a>
        )}
        <Link to="/booking">
          <CalendarDays size={15} />
          Book Now
        </Link>
      </div>
    </div>
  );
}
function Hero({ content }: { content: Content }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visited, setVisited] = useState<number[]>([0]);
  const fallback = {
    title: brand,
    description: "Birthday hall & mini hall",
    image: media.hero,
    href: "/booking",
    label: "Book Your Celebration",
  };
  const slides: Content["slides"] = content.slides.length ? content.slides : [fallback];
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotion(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const current = index % slides.length;
  const slide = slides[current] ?? fallback;
  useEffect(() => {
    if (paused || slides.length < 2 || !motion) return;
    const timer = window.setTimeout(() => setIndex((current + 1) % slides.length), 7500);
    return () => window.clearTimeout(timer);
  }, [current, motion, paused, slides.length]);
  useEffect(() => {
    setVisited((items) => (items.includes(current) ? items : [...items, current]));
  }, [current]);
  return (
    <section className="royal-hero">
      {slides.map((item, position) => (
        <div
          key={position}
          className={"royal-hero-photo royal-photo" + (position === current ? " active" : "")}
          aria-hidden={position !== current}
        >
          {(position === current || visited.includes(position)) && (
            <Photo src={item.image} alt="" eager={position === 0} />
          )}
          {position === current && item.video && motion && !paused && (
            <video
              className="royal-hero-video"
              src={item.video}
              poster={item.image}
              muted
              autoPlay
              playsInline
              loop
              preload="none"
            />
          )}
        </div>
      ))}
      <div className="royal-hero-copy" key={current}>
        <p className="royal-kicker">
          <span /> Birthday Hall & Mini Hall
        </p>
        <h1>
          {slide.title.split(" ").slice(0, -1).join(" ")} <em>{slide.title.split(" ").at(-1)}</em>
        </h1>
        <p className="royal-hero-description">{slide.description}</p>
        <Action href={slide.href}>{slide.label}</Action>
      </div>
      <div className="royal-hero-bottom">
        <a href="#experience">
          <ArrowDown size={16} /> Scroll to explore
        </a>
        {slides.length > 1 && (
          <div className="royal-slide-controls">
            <span>
              0{current + 1} / 0{slides.length}
            </span>
            <div className="royal-slide-line">
              <i key={current} style={{ animationPlayState: paused ? "paused" : "running" }} />
            </div>
            <button
              aria-label="Previous slide"
              onClick={() => setIndex((current - 1 + slides.length) % slides.length)}
            >
              <ArrowLeft size={17} />
            </button>
            <button aria-label="Next slide" onClick={() => setIndex((current + 1) % slides.length)}>
              <ArrowRight size={17} />
            </button>
            <button
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
export function VenuePanels({ content }: { content: Content }) {
  return (
    <div className="royal-panels">
      {[
        [content.hall, "/celebration-hall", "Explore Celebration Hall"],
        [content.theatre, "/mini-hall", "Explore Mini Hall"],
      ].map(([entry, href, text]) => {
        const venue = entry as Content["hall"];
        return (
          <article key={String(href)} className="royal-panel royal-photo">
            <Photo src={venue.image} alt={venue.title} />
            <div>
              <h3>{venue.title}</h3>
              <p>{venue.description}</p>
              <Action quiet href={String(href)}>
                {String(text)}
              </Action>
            </div>
          </article>
        );
      })}
    </div>
  );
}
function Walkthrough({ content }: { content: Content }) {
  const ref = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const scenes = [
    ["Welcome to Royal Celebration.", media.hero],
    ["Enter the Celebration Hall.", content.hall.image],
    ["Discover the Birthday Setup.", media.hero],
    ["Experience the Mini Hall.", content.theatre.image],
    ["Create Your Royal Memories.", media.hall],
  ] as const;
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;
    const node = ref.current;
    if (!node) return;
    async function initialise() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || !node) return;
      gsap.registerPlugin(ScrollTrigger);
      const trigger = ScrollTrigger.create({
        trigger: node,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => setScene(Math.min(4, Math.floor(self.progress * 5))),
        onRefresh: (self) => setScene(Math.min(4, Math.floor(self.progress * 5))),
      });
      cleanup = () => trigger.kill();
    }
    function fallback() {
      const update = () => {
        if (!node) return;
        const range = Math.max(1, node.offsetHeight - window.innerHeight);
        setScene(
          Math.max(0, Math.min(4, Math.floor((-node.getBoundingClientRect().top / range) * 5))),
        );
      };
      if (cancelled) return;
      update();
      window.addEventListener("scroll", update, { passive: true });
      cleanup = () => window.removeEventListener("scroll", update);
    }
    const load = () => {
      observer?.disconnect();
      void initialise().catch(fallback);
    };
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) load();
        },
        { rootMargin: "350px" },
      );
      observer.observe(node);
    } else load();
    return () => {
      cancelled = true;
      observer?.disconnect();
      cleanup?.();
    };
  }, []);
  return (
    <section className="royal-walkthrough" ref={ref} aria-label="Venue walkthrough">
      <div className="royal-walkthrough-pin">
        {scenes.map(([title, src], i) => (
          <article
            key={title}
            className={"royal-walkthrough-scene royal-photo" + (scene === i ? " active" : "")}
            aria-hidden={i !== scene}
          >
            <Photo src={src} alt="" />
            <div>
              <p className="royal-kicker">The venue walkthrough</p>
              <h2>{title}</h2>
            </div>
          </article>
        ))}
        <div
          className="royal-walkthrough-progress"
          aria-label={"Scene " + (scene + 1) + " of " + scenes.length}
        >
          {scenes.map(([title], i) => (
            <i key={title} className={i <= scene ? "active" : ""} />
          ))}
        </div>
      </div>
    </section>
  );
}
export function EventRail({ events }: { events: EventItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="royal-rail-actions">
        <button
          aria-label="Scroll celebrations left"
          onClick={() => ref.current?.scrollBy({ left: -380, behavior: "smooth" })}
        >
          <ArrowLeft />
        </button>
        <button
          aria-label="Scroll celebrations right"
          onClick={() => ref.current?.scrollBy({ left: 380, behavior: "smooth" })}
        >
          <ArrowRight />
        </button>
      </div>
      <div className="royal-event-rail" ref={ref}>
        {events.map((event, index) => (
          <Link
            to={"/events/" + event.slug}
            className="royal-event-card royal-photo"
            key={event.slug}
          >
            <Photo src={event.image} alt="" />
            <div>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{event.title}</h3>
              <span>
                Explore Experience <ArrowUpRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
function Transformation({ content }: { content: Content }) {
  const available = publicEvents(content);
  const [slug, setSlug] = useState("");
  const [position, setPosition] = useState(50);
  const event = available.find((item) => item.slug === slug) ?? available[0];
  if (!event) return null;
  const images = content.gallery
    .filter((item) => item.published && item.type === "image" && item.category === event.slug)
    .slice(0, 3);
  return (
    <section className="royal-section royal-transform">
      <div className="royal-section-heading">
        <p className="royal-kicker">
          <span /> Make it yours
        </p>
        <h2>
          One Space.
          <br />
          <em>Endless Celebrations.</em>
        </h2>
      </div>
      <div className="royal-filters" role="group" aria-label="Celebration types">
        {available.map((item) => (
          <button
            key={item.slug}
            aria-pressed={item.slug === event.slug}
            onClick={() => setSlug(item.slug)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <article key={event.slug} className="royal-transform-stage royal-photo">
        <Photo src={event.image} alt="" />
        <div>
          <h3>{event.title}</h3>
          <p>{event.description}</p>
          <Action href={booking(event.slug)}>Plan This Celebration</Action>
        </div>
      </article>
      {images.length > 0 && (
        <div className="royal-event-thumbs">
          {images.map((image) => (
            <div className="royal-photo" key={image.id}>
              <Photo src={image.url} alt={image.caption} />
            </div>
          ))}
        </div>
      )}
      {content.comparison?.before && content.comparison.after && (
        <div className="royal-comparison" style={{ "--position": position + "%" } as CSSProperties}>
          <div className="royal-photo">
            <Photo src={content.comparison.before} alt="Venue before decoration" />
          </div>
          <div className="royal-photo">
            <Photo src={content.comparison.after} alt="Venue after decoration" />
          </div>
          <input
            type="range"
            aria-label="Compare before and after decoration"
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
          />
        </div>
      )}
    </section>
  );
}
export function Home() {
  const content = useContent();
  const published = publicEvents(content);
  const featured = published.find((event) => event.slug === content.homepage.featured);
  const visibleEvents = featured
    ? [featured, ...published.filter((event) => event !== featured)]
    : published;
  return (
    <Shell>
      <Hero content={content} />
      <section className="royal-editorial royal-section" id="experience">
        <div>
          <p className="royal-kicker">
            <span /> The Art of Celebration
          </p>
          <h2>{content.homepage.editorial}</h2>
          <p>
            In Kedgaon, birthdays, gatherings and special occasions have a space of their own. Bring
            the people you love and make the moment yours.
          </p>
          <Action quiet href="/about">
            Discover Our Story
          </Action>
        </div>
        <div className="royal-editorial-visual">
          <div className="royal-photo">
            <Photo src={content.hall.image} alt="Celebration hall inspiration" />
          </div>
          <div className="royal-photo">
            <Photo src={media.hero} alt="Birthday decoration inspiration" />
          </div>
        </div>
      </section>
      <section className="royal-section royal-experiences">
        <div className="royal-section-heading">
          <p className="royal-kicker">
            <span /> Our spaces
          </p>
          <h2>
            Two Extraordinary <em>Experiences.</em>
          </h2>
        </div>
        <VenuePanels content={content} />
      </section>
      <Walkthrough content={content} />
      <Transformation content={content} />
      <section className="royal-theatre royal-section">
        <div className="royal-photo">
          <Photo src={content.theatre.image} alt="Mini hall concept" />
        </div>
        <div>
          <p className="royal-kicker">
            <span /> The Mini Hall
          </p>
          <h2>
            Small Gatherings.
            <br />
            <em>Special Occasions.</em>
          </h2>
          <p>{content.theatre.description}</p>
          <div className="royal-actions">
            <Action href="/mini-hall">Explore Mini Hall</Action>
            <Action quiet href={booking("mini-hall")}>
              Check Availability
            </Action>
          </div>
        </div>
      </section>
      {visibleEvents.length > 0 && (
        <section className="royal-section royal-rail-section">
          <div className="royal-section-heading">
            <p className="royal-kicker">
              <span /> Find your occasion
            </p>
            <h2>
              Celebrate <em>Your Way.</em>
            </h2>
          </div>
          <EventRail events={visibleEvents} />
        </section>
      )}
      {content.reviews.some((item) => item.published) && (
        <section className="royal-section royal-reviews">
          <h2>
            Beautiful Moments. <em>Happy Memories.</em>
          </h2>
          {content.reviews
            .filter((item) => item.published)
            .map((item) => (
              <figure key={item.id}>
                {item.photo && <img src={item.photo} alt="" loading="lazy" />}
                <blockquote>{item.quote}</blockquote>
                <figcaption>
                  {item.name}
                  {item.rating ? " · " + item.rating + "/5" : ""}
                </figcaption>
              </figure>
            ))}
        </section>
      )}
    </Shell>
  );
}
const bannerImages: Record<string, string> = {
  "/about": "about",
  "/venue": "venue",
  "/celebration-hall": "celebration-hall",
  "/mini-hall": "mini-hall",
  "/events": "events",
  "/events/birthday-party": "birthday-party",
  "/events/mini-hall": "mini-hall-event",
  "/events/baby-shower": "baby-shower",
  "/events/engagement": "engagement",
  "/events/family-functions": "family-functions",
  "/events/corporate-events": "corporate-events",
  "/events/kids-party": "kids-party",
  "/events/private-celebrations": "private-celebrations",
  "/events/anniversary": "anniversary",
  "/gallery": "gallery",
  "/packages": "packages",
  "/booking": "booking",
  "/contact": "contact",
  "/privacy-policy": "privacy",
  "/terms-and-conditions": "terms",
  "/admin": "admin",
  "/admin/login": "admin-login",
};

export function PageHero({
  title,
  label,
  description,
}: {
  title: string;
  label: string;
  description?: string;
}) {
  const path = useLocation({ select: (location) => location.pathname.replace(/\/$/, "") });
  const eventDetail = path.startsWith("/events/");
  const banner = bannerImages[path] ?? (eventDetail ? "events" : "about");
  return (
    <section className="royal-page-hero royal-photo">
      <img src={"/breadcrumb/" + banner + ".webp"} alt="" fetchPriority="high" />
      <span className="royal-image-credit">Illustrative photo</span>
      <div>
        <nav className="royal-crumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={12} aria-hidden="true" />
          {eventDetail && (
            <>
              <Link to="/events">Celebrations</Link>
              <ChevronRight size={12} aria-hidden="true" />
            </>
          )}
          <span aria-current="page">{label}</span>
        </nav>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </section>
  );
}
export function LocationLine({ content }: { content: Content }) {
  return (
    <p className="royal-location">
      <MapPin size={17} />
      {content.settings.location}
    </p>
  );
}
