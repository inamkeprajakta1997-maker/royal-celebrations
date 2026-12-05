import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { auth, rpc, statuses, uploadMedia, type Inquiry } from "./backend";
import {
  brand,
  eventSlug,
  isMiniHallEvent,
  mergeContent,
  today,
  type Content,
  type GalleryItem,
} from "./content";
import { Action, PageHero, Shell } from "./site";

type Availability = {
  blocked: { date: string; venue: string }[];
  slots: { venue: string; start: string; end: string }[];
};
type Dashboard = {
  content: Content;
  inquiries: Inquiry[];
  availability: Availability;
  revision: number;
};
type Value = string | boolean | number | undefined;
type RecordFields = Record<string, Value>;
type Field = [
  key: string,
  title: string,
  type?: "textarea" | "checkbox" | "media" | "number" | "url" | "select",
];
type Module =
  | "Overview"
  | "Inquiries"
  | "Calendar"
  | "Events"
  | "Gallery"
  | "Homepage"
  | "Venue"
  | "Packages"
  | "Testimonials"
  | "Settings";
const modules: Module[] = [
  "Overview",
  "Inquiries",
  "Calendar",
  "Events",
  "Gallery",
  "Homepage",
  "Venue",
  "Packages",
  "Testimonials",
  "Settings",
];
const venues = [
  ["hall", "Celebration Hall"],
  ["theatre", "Mini Hall"],
];
const settingsFields: Field[] = [
  ["phone", "Phone"],
  ["location", "Location"],
  ["address", "Complete address"],
  ["whatsapp", "WhatsApp number"],
  ["instagram", "Instagram profile URL", "url"],
  ["maps", "Google Maps URL", "url"],
  ["timings", "Business timings", "textarea"],
  ["logo", "Official logo", "media"],
  ["siteUrl", "Public website URL", "url"],
  ["intro", "Enable website preloader", "checkbox"],
];
const venueFields: Field[] = [
  ["title", "Name"],
  ["description", "Description", "textarea"],
  ["detail", "Page details", "textarea"],
  ["facilities", "Facilities (one per line)", "textarea"],
  ["capacity", "Capacity"],
  ["image", "Cover image", "media"],
];
const eventFields: Field[] = [
  ["slug", "URL slug"],
  ["title", "Name"],
  ["description", "Description", "textarea"],
  ["detail", "Page details", "textarea"],
  ["image", "Cover image", "media"],
  ["published", "Publish event", "checkbox"],
];
const galleryFields: Field[] = [
  ["url", "Media", "media"],
  ["type", "Media type", "select"],
  ["category", "Event category", "select"],
  ["caption", "Caption / alternative text"],
  ["order", "Display order", "number"],
  ["published", "Publish media", "checkbox"],
];
const packageFields: Field[] = [
  ["title", "Name"],
  ["category", "Event category", "select"],
  ["image", "Cover image", "media"],
  ["price", "Price"],
  ["showPrice", "Show price", "checkbox"],
  ["description", "Description", "textarea"],
  ["inclusions", "Inclusions (one per line)", "textarea"],
  ["duration", "Duration"],
  ["capacity", "Capacity"],
  ["options", "Additional options", "textarea"],
  ["published", "Publish package", "checkbox"],
];
const reviewFields: Field[] = [
  ["name", "Customer name"],
  ["quote", "Verified testimonial", "textarea"],
  ["photo", "Customer photo (with permission)", "media"],
  ["rating", "Rating out of five", "number"],
  ["published", "Publish testimonial", "checkbox"],
];
const slideFields: Field[] = [
  ["title", "Heading"],
  ["description", "Description", "textarea"],
  ["image", "Poster or image", "media"],
  ["video", "Optional MP4 or WebM video", "media"],
  ["label", "Button label"],
  ["href", "Button URL"],
];

function errorText(error: unknown) {
  if (typeof error === "object" && error && "message" in error && typeof error.message === "string")
    return error.message;
  return "The request could not be completed.";
}
export function AdminLogin() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const { error } = await auth().signInWithPassword({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      if (error) throw error;
      await navigate({ to: "/admin" });
    } catch {
      setError("Sign-in is unavailable or the email and password could not be verified.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell>
      <PageHero title="Admin Sign In" label="Admin Sign In" />
      <section className="royal-section royal-form-section">
        <form className="royal-inquiry" onSubmit={login}>
          <p className="royal-kicker">
            <span /> {brand}
          </p>
          <h2>Admin sign in</h2>
          <div className="royal-form-grid">
            <label>
              Email
              <input name="email" required type="email" autoComplete="username" />
            </label>
            <label>
              Password
              <input name="password" required type="password" autoComplete="current-password" />
            </label>
          </div>
          {error && (
            <p className="royal-form-error" role="alert">
              {error}
            </p>
          )}
          <button disabled={busy} className="royal-button">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </Shell>
  );
}
function Fields({
  fields,
  item,
  change,
  options = {},
  uploadState,
}: {
  fields: Field[];
  item: RecordFields;
  change: (key: string, value: Value) => void;
  options?: Record<string, [string, string][]>;
  uploadState: (busy: boolean, message?: string) => void;
}) {
  return (
    <div className="royal-form-grid">
      {fields.map(([key, label, type]) => {
        const value = String(item[key] ?? "");
        if (type === "checkbox")
          return (
            <label key={key}>
              <input
                type="checkbox"
                checked={Boolean(item[key])}
                onChange={(e) => change(key, e.target.checked)}
              />
              {label}
            </label>
          );
        if (type === "select")
          return (
            <label key={key}>
              {label}
              <select value={value} onChange={(e) => change(key, e.target.value)}>
                <option value="">Select</option>
                {(options[key] ?? []).map(([id, title]) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
          );
        if (type === "textarea")
          return (
            <label key={key}>
              {label}
              <textarea
                rows={3}
                maxLength={5000}
                value={value}
                onChange={(e) => change(key, e.target.value)}
              />
            </label>
          );
        return (
          <label key={key}>
            {label}
            <input
              type={type === "number" || type === "url" ? type : "text"}
              value={value}
              onChange={(e) =>
                change(
                  key,
                  type === "number" ? e.target.valueAsNumber || undefined : e.target.value,
                )
              }
            />
            {type === "media" && (
              <input
                aria-label={"Upload " + label.toLowerCase()}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  uploadState(true);
                  try {
                    change(key, await uploadMedia(file));
                  } catch (error) {
                    uploadState(false, errorText(error));
                    return;
                  } finally {
                    e.target.value = "";
                  }
                  uploadState(false);
                }}
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
function InquiryCard({
  inquiry,
  save,
  busy,
}: {
  inquiry: Inquiry;
  save: (id: string, status: string, notes: string) => void;
  busy: boolean;
}) {
  return (
    <article className="royal-admin-card">
      <details>
        <summary>
          <strong>
            {inquiry.reference} · {inquiry.name}
          </strong>{" "}
          · {inquiry.status} · {inquiry.date || inquiry.created_at.slice(0, 10)}
        </summary>
        <dl className="royal-summary">
          {Object.entries(inquiry)
            .filter(
              ([key, value]) =>
                value && !["id", "status", "reference", "notes", "name"].includes(key),
            )
            .map(([key, value]) => (
              <div key={key}>
                <dt>{key.replaceAll("_", " ")}</dt>
                <dd>{String(value)}</dd>
              </div>
            ))}
        </dl>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            save(inquiry.id, String(data.get("status")), String(data.get("notes")));
          }}
        >
          <div className="royal-form-grid">
            <label>
              Status
              <select name="status" defaultValue={inquiry.status}>
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            <label>
              Internal notes
              <textarea name="notes" defaultValue={inquiry.notes || ""} rows={3} maxLength={3000} />
            </label>
          </div>
          <button className="royal-button" disabled={busy}>
            Update inquiry
          </button>
        </form>
      </details>
    </article>
  );
}
function downloadCsv(inquiries: Inquiry[]) {
  const keys = [
    "reference",
    "created_at",
    "kind",
    "event",
    "date",
    "time",
    "guests",
    "name",
    "phone",
    "email",
    "decoration",
    "package",
    "requirements",
    "message",
    "source",
    "status",
    "notes",
  ] as const;
  const escape = (value: unknown) => {
    const text = String(value ?? "");
    return (
      '"' + (/^[\s]*[=+\-@]|^[\t\r\n]/.test(text) ? "'" + text : text).replaceAll('"', '""') + '"'
    );
  };
  const csv = [
    keys.join(","),
    ...inquiries.map((inquiry) => keys.map((key) => escape(inquiry[key])).join(",")),
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "royal-inquiries.csv";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Calendar({
  availability,
  inquiries,
  save,
  busy,
}: {
  availability: Availability;
  inquiries: Inquiry[];
  save: (availability: Availability) => void;
  busy: boolean;
}) {
  const [date, setDate] = useState(today);
  const [venue, setVenue] = useState("hall");
  const month = date.slice(0, 7);
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5));
  const first = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const confirmed = inquiries.filter(
    (item) =>
      item.status === "Confirmed" && (isMiniHallEvent(item.event) ? "theatre" : "hall") === venue,
  );
  const blocked = availability.blocked.some((item) => item.date === date && item.venue === venue);
  return (
    <div className="royal-admin-card">
      <div className="royal-form-grid">
        <label>
          Venue
          <select value={venue} onChange={(e) => setVenue(e.target.value)}>
            {venues.map(([key, title]) => (
              <option value={key} key={key}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Month
          <input
            type="month"
            value={month}
            onChange={(e) => {
              if (e.target.value) setDate(e.target.value + "-01");
            }}
          />
        </label>
      </div>
      <div className="royal-calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <span key={day}>{day}</span>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <span key={"blank" + i} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const day = month + "-" + String(i + 1).padStart(2, "0");
          const count = confirmed.filter((item) => item.date === day).length;
          const closed = availability.blocked.some(
            (item) => item.date === day && item.venue === venue,
          );
          return (
            <button
              key={day}
              aria-label={
                day + (closed ? " blocked" : "") + (count ? " · " + count + " confirmed" : "")
              }
              aria-pressed={day === date}
              onClick={() => setDate(day)}
            >
              {i + 1}
              {closed && <small>Blocked</small>}
              {count > 0 && <small>{count} booked</small>}
            </button>
          );
        })}
      </div>
      <h3>{date}</h3>
      {confirmed
        .filter((item) => item.date === date)
        .map((item) => (
          <p key={item.id}>
            {item.time} · {item.reference} · {item.name}
          </p>
        ))}
      <button
        className="royal-button"
        disabled={busy}
        onClick={() =>
          save({
            ...availability,
            blocked: blocked
              ? availability.blocked.filter((item) => item.date !== date || item.venue !== venue)
              : [...availability.blocked, { date, venue }],
          })
        }
      >
        {blocked ? "Unblock date" : "Block date"}
      </button>
      <h3 className="royal-spaced">Available time slots</h3>
      {availability.slots
        .filter((item) => item.venue === venue)
        .map((slot) => (
          <div className="royal-actions" key={slot.start + slot.end}>
            <span>
              {slot.start}–{slot.end}
            </span>
            <button
              className="royal-text-link"
              disabled={busy}
              onClick={() =>
                save({ ...availability, slots: availability.slots.filter((item) => item !== slot) })
              }
            >
              Remove
            </button>
          </div>
        ))}
      <form
        className="royal-spaced"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const start = String(data.get("start"));
          const end = String(data.get("end"));
          if (
            start >= end ||
            availability.slots.some(
              (item) => item.venue === venue && start < item.end && end > item.start,
            )
          ) {
            const endInput = event.currentTarget.elements.namedItem("end") as HTMLInputElement;
            endInput.setCustomValidity(
              "Choose an end time after the start and outside existing slots.",
            );
            endInput.reportValidity();
            return;
          }
          save({ ...availability, slots: [...availability.slots, { venue, start, end }] });
        }}
      >
        <div className="royal-form-grid">
          <label>
            Start time
            <input
              required
              type="time"
              name="start"
              onInput={(e) => {
                const end = e.currentTarget.form?.elements.namedItem(
                  "end",
                ) as HTMLInputElement | null;
                end?.setCustomValidity("");
              }}
            />
          </label>
          <label>
            End time
            <input
              required
              type="time"
              name="end"
              onInput={(e) => e.currentTarget.setCustomValidity("")}
            />
          </label>
        </div>
        <button className="royal-button" disabled={busy}>
          Add time slot
        </button>
      </form>
    </div>
  );
}
export function AdminPage() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [draft, setDraft] = useState<Content | null>(null);
  const [module, setModule] = useState<Module>("Overview");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [filter, setFilter] = useState({ event: "", date: "", status: "" });
  const navigate = useNavigate();
  const query = useQueryClient();
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data, error } = await auth().getSession();
        if (!active) return;
        if (error || !data.session) {
          await navigate({ to: "/admin/login", replace: true });
          return;
        }
        const protectedData = await rpc<Dashboard>("royal_admin_snapshot");
        if (active) {
          setDashboard(protectedData);
          setDraft(mergeContent(protectedData.content));
        }
      } catch (error) {
        if (active) setError("The admin workspace could not be opened. " + errorText(error));
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [navigate]);
  async function signOut() {
    try {
      await auth().signOut({ scope: "local" });
    } finally {
      setDashboard(null);
      setDraft(null);
      await navigate({ to: "/admin/login", replace: true });
    }
  }
  async function save(method: string, args: Record<string, unknown>, notice: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const next = await rpc<Dashboard>(method, args);
      setDashboard(next);
      if (method === "royal_admin_save_content") {
        setDraft(next.content);
        await query.invalidateQueries({ queryKey: ["royal-content"] });
      }
      setMessage(notice);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }
  const setUpload = (state: boolean, issue?: string) => {
    setUploading((count) => Math.max(0, count + (state ? 1 : -1)));
    if (issue) setError(issue);
  };
  const adminDisabled = busy || uploading > 0;
  if (!dashboard || !draft)
    return (
      <div className="royal">
        <PageHero title="Royal Administration" label="Administration" />
        <div className="royal-admin">
          <header className="royal-admin-header">
            <Action quiet href="/">
              View website
            </Action>
          </header>
          {error ? (
            <>
              <p className="royal-form-error" role="alert">
                {error}
              </p>
              <button className="royal-text-link" onClick={signOut}>
                Return to sign in
              </button>
            </>
          ) : (
            <p role="status">Opening admin workspace…</p>
          )}
        </div>
      </div>
    );
  const { inquiries, availability } = dashboard;
  const filtered = inquiries.filter(
    (item) =>
      (!filter.event || eventSlug(item.event) === filter.event) &&
      (!filter.date || item.date === filter.date) &&
      (!filter.status || item.status === filter.status),
  );
  const options: Record<string, [string, string][]> = {
    category: draft.events.map((item) => [item.slug, item.title]),
    type: [
      ["image", "Photo"],
      ["video", "Video"],
    ],
  };
  function group<K extends "settings" | "hall" | "theatre" | "homepage" | "comparison">(
    key: K,
    title: string,
    fields: Field[],
  ) {
    return (
      <section className="royal-admin-card">
        <h3>{title}</h3>
        <Fields
          fields={fields}
          item={(draft?.[key] ?? {}) as RecordFields}
          change={(field, value) =>
            setDraft((data) => data && { ...data, [key]: { ...data[key], [field]: value } })
          }
          uploadState={setUpload}
        />
      </section>
    );
  }
  type ListKey = "events" | "gallery" | "packages" | "reviews" | "slides";
  function list(key: ListKey, fields: Field[], initial: RecordFields) {
    const entries = (draft?.[key] ?? []) as RecordFields[];
    return (
      <>
        <div className="royal-actions">
          <button
            className="royal-text-link"
            disabled={adminDisabled}
            onClick={() =>
              setDraft(
                (data) =>
                  data && {
                    ...data,
                    [key]: [...data[key], { ...initial, id: crypto.randomUUID() }],
                  },
              )
            }
          >
            Add item
          </button>
          {key === "gallery" && (
            <label>
              Upload multiple media
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
                onChange={async (e) => {
                  const input = e.currentTarget;
                  const files = [...(input.files ?? [])];
                  input.value = "";
                  if (!files.length) return;
                  setUpload(true);
                  const uploads = await Promise.allSettled(
                    files.map(async (file): Promise<GalleryItem> => ({
                      id: crypto.randomUUID(),
                      url: await uploadMedia(file),
                      type: file.type.startsWith("video/") ? "video" : "image",
                      category: "",
                      caption: "",
                      order: 0,
                      published: false,
                    })),
                  );
                  setDraft(
                    (data) =>
                      data && {
                        ...data,
                        gallery: [
                          ...data.gallery,
                          ...uploads.flatMap((result) =>
                            result.status === "fulfilled" ? [result.value] : [],
                          ),
                        ],
                      },
                  );
                  const failures = uploads.filter((result) => result.status === "rejected").length;
                  setUpload(false, failures ? failures + " upload(s) failed." : undefined);
                }}
              />
            </label>
          )}
        </div>
        {entries.map((entry, index) => (
          <section className="royal-admin-card" key={String(entry["id"] ?? index)}>
            <details>
              <summary>
                {String(
                  entry["title"] || entry["name"] || entry["caption"] || "Item " + (index + 1),
                )}
              </summary>
              <Fields
                fields={fields}
                item={entry}
                options={options}
                change={(field, value) =>
                  setDraft(
                    (data) =>
                      data && {
                        ...data,
                        [key]: data[key].map((item, i) =>
                          i === index ? { ...item, [field]: value } : item,
                        ),
                      },
                  )
                }
                uploadState={setUpload}
              />
              <button
                className="royal-text-link"
                disabled={adminDisabled}
                onClick={() =>
                  setDraft(
                    (data) => data && { ...data, [key]: data[key].filter((_, i) => i !== index) },
                  )
                }
              >
                Remove item
              </button>
            </details>
          </section>
        ))}
      </>
    );
  }
  const updateInquiry = (id: string, status: string, notes: string) => {
    void save(
      "royal_admin_update_inquiry",
      { inquiry_id: id, next_status: status, internal_notes: notes },
      "Inquiry updated.",
    );
  };
  return (
    <div className="royal">
      <PageHero title="Royal Administration" label="Administration" />
      <div className="royal-admin">
        <header className="royal-admin-header">
          <div className="royal-actions">
            <Action quiet href="/">
              View website
            </Action>
            <button onClick={signOut} className="royal-text-link">
              Sign out
            </button>
          </div>
        </header>
        <div className="royal-admin-layout">
          <nav className="royal-admin-sidebar" aria-label="Admin modules">
            {modules.map((item) => (
              <button
                key={item}
                aria-pressed={item === module}
                onClick={() => {
                  setModule(item);
                  setMessage("");
                  setError("");
                }}
              >
                {item}
              </button>
            ))}
          </nav>
          <main className="royal-admin-content">
            <h2>{module}</h2>
            {error && (
              <p className="royal-form-error" role="alert">
                {error}
              </p>
            )}
            {message && <p role="status">{message}</p>}
            {uploading > 0 && <p role="status">Uploading media…</p>}
            {module === "Overview" && (
              <>
                <div className="royal-admin-metrics">
                  {(
                    [
                      ["Total inquiries", inquiries.length],
                      ["New inquiries", inquiries.filter((item) => item.status === "New").length],
                      [
                        "Confirmed bookings",
                        inquiries.filter((item) => item.status === "Confirmed").length,
                      ],
                      [
                        "Upcoming celebrations",
                        inquiries.filter(
                          (item) => item.status === "Confirmed" && item.date >= today(),
                        ).length,
                      ],
                      [
                        "Mini Hall inquiries",
                        inquiries.filter((item) => isMiniHallEvent(item.event)).length,
                      ],
                      [
                        "Published media",
                        dashboard.content.gallery.filter((item) => item.published).length,
                      ],
                    ] as const
                  ).map(([label, count]) => (
                    <div className="royal-admin-card" key={label}>
                      <strong>{count}</strong>
                      {label}
                    </div>
                  ))}
                </div>
                <h3>Recent inquiries</h3>
                {inquiries.slice(0, 5).map((item) => (
                  <InquiryCard
                    key={item.id + item.status + item.notes}
                    inquiry={item}
                    save={updateInquiry}
                    busy={busy}
                  />
                ))}
              </>
            )}
            {module === "Inquiries" && (
              <>
                <div className="royal-form-grid">
                  <label>
                    Event
                    <select
                      value={filter.event}
                      onChange={(e) => setFilter({ ...filter, event: e.target.value })}
                    >
                      <option value="">All events</option>
                      {draft.events.map((item) => (
                        <option value={item.slug} key={item.slug}>
                          {item.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Preferred date
                    <input
                      value={filter.date}
                      type="date"
                      onChange={(e) => setFilter({ ...filter, date: e.target.value })}
                    />
                  </label>
                  <label>
                    Status
                    <select
                      value={filter.status}
                      onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                    >
                      <option value="">All statuses</option>
                      {statuses.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="royal-actions">
                  <button
                    className="royal-button"
                    disabled={!filtered.length}
                    onClick={() => downloadCsv(filtered)}
                  >
                    Export filtered CSV
                  </button>
                </div>
                {filtered.length ? (
                  filtered.map((item) => (
                    <InquiryCard
                      key={item.id + item.status + item.notes}
                      inquiry={item}
                      save={updateInquiry}
                      busy={busy}
                    />
                  ))
                ) : (
                  <p>No matching inquiries.</p>
                )}
              </>
            )}
            {module === "Calendar" && (
              <Calendar
                availability={availability}
                inquiries={inquiries}
                busy={busy}
                save={(value) => {
                  void save(
                    "royal_admin_save_availability",
                    { payload: value, expected_revision: dashboard.revision },
                    "Calendar updated.",
                  );
                }}
              />
            )}
            {module === "Events" &&
              list("events", eventFields, {
                slug: "",
                title: "",
                description: "",
                image: "",
                published: false,
              })}
            {module === "Gallery" &&
              list("gallery", galleryFields, {
                url: "",
                type: "image",
                category: "",
                caption: "",
                order: 0,
                published: false,
              })}
            {module === "Homepage" && (
              <>
                {group("homepage", "Homepage headings", [
                  ["editorial", "Editorial heading"],
                  ["featured", "Featured event slug"],
                ])}
                {group("comparison", "Before and after", [
                  ["before", "Before image", "media"],
                  ["after", "After image", "media"],
                ])}
                <h3>Hero slides</h3>
                {list("slides", slideFields, {
                  title: "",
                  description: "",
                  image: "",
                  label: "Book Your Celebration",
                  href: "/booking",
                })}
              </>
            )}
            {module === "Venue" && (
              <>
                {group("hall", "Celebration Hall", venueFields)}
                {group("theatre", "Mini Hall", venueFields)}
              </>
            )}
            {module === "Packages" &&
              list("packages", packageFields, {
                title: "",
                category: "",
                image: "",
                price: "",
                description: "",
                inclusions: "",
                duration: "",
                capacity: "",
                options: "",
                showPrice: false,
                published: false,
              })}
            {module === "Testimonials" &&
              list("reviews", reviewFields, { name: "", quote: "", photo: "", published: false })}
            {module === "Settings" && (
              <>
                {group("settings", "Business and brand", settingsFields)}
                <section className="royal-admin-card">
                  <h3>Search and social metadata</h3>
                  <SeoFields draft={draft} setDraft={setDraft} uploadState={setUpload} />
                </section>
              </>
            )}
            {!["Overview", "Inquiries", "Calendar"].includes(module) && (
              <button
                className="royal-button"
                disabled={adminDisabled}
                onClick={() =>
                  save(
                    "royal_admin_save_content",
                    { payload: draft, expected_revision: dashboard.revision },
                    "Website content saved.",
                  )
                }
              >
                Save website content
              </button>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
function SeoFields({
  draft,
  setDraft,
  uploadState,
}: {
  draft: Content;
  setDraft: (update: (value: Content | null) => Content | null) => void;
  uploadState: (busy: boolean, message?: string) => void;
}) {
  const [path, setPath] = useState("/");
  return (
    <>
      <label>
        Page path
        <input value={path} onChange={(e) => setPath(e.target.value)} placeholder="/about" />
      </label>
      <Fields
        fields={[
          ["title", "SEO title"],
          ["description", "Meta description", "textarea"],
          ["image", "Social image", "media"],
        ]}
        item={draft.seo?.[path] ?? {}}
        change={(key, value) =>
          setDraft(
            (data) =>
              data && {
                ...data,
                seo: {
                  ...data.seo,
                  [path]: { title: "", description: "", ...data.seo?.[path], [key]: value },
                },
              },
          )
        }
        uploadState={uploadState}
      />
    </>
  );
}
