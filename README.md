# The Royal Celebration

The public website is built with React, TypeScript, Tailwind CSS and TanStack Start. It uses the brand mark retrieved from the existing Lovable project and labels the temporary celebration hall images as concept imagery.

## Local development

```sh
bun install
bun run dev
bun run build
bun run test
bunx tsc --noEmit
```

## Lovable Cloud setup

The booking and admin screens use the existing Supabase integration. Provision the database, policies, functions, Storage bucket and authorised admin account through the [Lovable project editor](https://lovable.dev/projects/47bc4486-fc67-42a0-9219-798c301d8703). The public pages can render from built-in content while Lovable Cloud is being configured. The planner displays an inquiry reference only after Supabase returns a saved reference.

The code expects these Supabase functions:

| Function                        | Parameters                                               | Returns                                                                     |
| ------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------- |
| `royal_public_content`          | None                                                     | Public `Content` fields, with unpublished entries and hidden prices omitted |
| `royal_submit_inquiry`          | `payload jsonb`                                          | `{ "reference": "..." }` after a successful insert                          |
| `royal_admin_snapshot`          | None                                                     | `{ content, inquiries, availability, revision }`                            |
| `royal_admin_update_inquiry`    | `inquiry_id uuid, next_status text, internal_notes text` | Updated admin snapshot                                                      |
| `royal_admin_save_content`      | `payload jsonb, expected_revision integer`               | Updated admin snapshot                                                      |
| `royal_admin_save_availability` | `payload jsonb, expected_revision integer`               | Updated admin snapshot                                                      |

Use the exact JSON keys and allowed values in [content.ts](src/royal/content.ts), [backend.ts](src/royal/backend.ts) and [admin.tsx](src/royal/admin.tsx). Store event and package references with the inquiry and preserve historical inquiry details when content is removed. Use a monotonic revision to reject conflicting concurrent admin edits.

- Grant public callers only published-content reads and the validated inquiry submission operation. Keep inquiry tables, staff notes, blocked dates, internal availability and administrative actions private. Verify the admin role for every privileged database function and Storage mutation, and keep role assignments under staff control.
- Validate inquiry fields again in the database. Enforce bounded inputs, Indian mobile format, valid dates in the venue’s timezone, a published event for bookings, and matching published packages. Apply durable rate limits to inquiry submissions and make retries idempotent with the unique request UUID. Generate the reference server-side.
- Model bookings and configured slots by venue. In a transaction, reject a confirmation without a valid venue, date and slot, a confirmation on a blocked date, and overlapping confirmed bookings for the same venue. Enforce the overlap rule with a database constraint or equivalent concurrency-safe locking. Preserve existing confirmed bookings when changing slot settings.
- Configure the `royal-media` bucket for approved public media only, with administrator-only mutations. Allow JPEG, PNG, WebP, AVIF, MP4 and WebM, validate content and file sizes on the trusted upload path, and limit images to 8 MB and video to 30 MB. Use a private staging workflow if uploaded media is awaiting approval. The dashboard removes gallery entries from public content when unpublished. Manage unused files in Storage after confirming no published content references them.
- Seed only the verified business information from the brief. Publish additional categories, prices, timings, capacity, customer reviews and venue imagery after business approval. Add the confirmed WhatsApp number, Instagram profile, map URL, exact address and public website URL under Settings. The website uses the public URL to produce canonical links and absolute social sharing image URLs.
- Test a new inquiry through the planner and verify its reference in the admin dashboard. Check that anonymous clients cannot read any customer records and that two overlapping bookings cannot both be confirmed.

The reference video and matching before-and-after venue photos were not provided. Add approved assets to the homepage through the admin dashboard after Lovable Cloud setup.
