# The Royal Celebration website

Build the supplied luxury celebration-venue brief into a usable, multi-page experience. The official logo and reference video were not included in the upload; use clearly identified illustrative visuals until the user supplies them. Never present generated imagery as photographs of this venue or invent prices, capacity, facilities, testimonials, hours, or availability.

## Build

1. Establish the black, gold, ivory and burgundy visual system, accessible typography, responsive navigation and reduced-motion behavior. Add a short, skippable, once-per-session brand introduction and a cinematic, interactive homepage with celebration and private-theatre storytelling.
2. Add the requested public pages: About, Venue, Celebration Hall, Mini Theatre, Events and its nine detail pages, Gallery, Packages, Booking, Contact, Privacy Policy and Terms. Keep unconfirmed business details absent or clearly marked as not yet supplied.
3. Create the multi-step booking inquiry flow with validation, inquiry reference and WhatsApp follow-up; make clear that an inquiry is not a confirmed booking. Add a protected admin sign-in and dashboard for inquiry status, content/settings and package/event/gallery management, using persistent storage only after Lovable Cloud is enabled.
4. Check routes, metadata, accessibility, mobile layouts and the end-to-end inquiry flow; fix any preview build/runtime issues.

## Technical approach

Use the existing TanStack Start and Tailwind v4 setup. Keep public pages shareable and give each route unique metadata. Use Lovable Cloud for persistence and authentication; protect administrator-only records and actions server-side. Do not hand-author database migrations because the repository's Lovable-managed database rule reserves schema changes for its managed workflow. Seed no fictional business data.
