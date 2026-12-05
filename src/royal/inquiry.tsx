import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, MessageCircle } from "lucide-react";
import { Link, useLocation } from "@tanstack/react-router";
import { inquirySchema, submitInquiry, useContent } from "./backend";
import { eventSlug, publicEvents, today, whatsapp } from "./content";
import { Action, PageHero, Photo, Shell } from "./site";

const empty = {
  event: "",
  date: "",
  guests: "",
  time: "",
  decoration: "",
  package: "",
  requirements: "",
  name: "",
  phone: "",
  email: "",
  message: "",
};
const headings = [
  "Choose your celebration",
  "Choose your preferred date",
  "Personalise your experience",
  "Your contact details",
  "Review your inquiry",
];

export function InquiryForm({ kind = "booking" }: { kind?: "booking" | "contact" | "visit" }) {
  const content = useContent();
  const params = new URLSearchParams(useLocation({ select: (location) => location.searchStr }));
  const available = publicEvents(content);
  const packages = content.packages.filter((item) => item.published);
  const [selection, setSelection] = useState({
    ...empty,
    event: eventSlug(params.get("event") ?? ""),
    package: params.get("package") ?? "",
  });
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [requestId, setRequestId] = useState("");
  const event = available.find((item) => item.slug === selection.event);
  const pkg = packages.find(
    (item) => item.id === selection.package && (!item.category || item.category === event?.slug),
  );
  const update = (key: keyof typeof empty, value: string) => {
    setError("");
    setSelection((data) => ({ ...data, [key]: value }));
  };
  const field = (
    label: string,
    name: keyof typeof empty,
    type = "text",
    options: Record<string, string | number | boolean> = {},
  ) => (
    <label>
      {label}
      <input
        type={type}
        value={selection[name]}
        onChange={(e) => update(name, e.target.value)}
        {...options}
      />
    </label>
  );
  const area = (label: string, name: keyof typeof empty, maxLength = 1000, required = false) => (
    <label>
      {label}
      <textarea
        rows={3}
        value={selection[name]}
        onChange={(e) => update(name, e.target.value)}
        maxLength={maxLength}
        required={required}
      />
    </label>
  );
  const summary = [
    ["Celebration", event?.title],
    ["Preferred date", selection.date],
    ["Preferred time", selection.time],
    ["Guests", selection.guests],
    ["Package", pkg?.title],
    ["Decoration", selection.decoration],
    ["Requirements", selection.requirements],
    ["Name", selection.name],
    ["Mobile", selection.phone],
    ["Email", selection.email],
    ["Message", selection.message],
  ] as const;
  const completed = summary.filter(([, value]) => Boolean(value));
  const wa = whatsapp(
    content.settings.whatsapp,
    [
      "Hello, I would like to enquire about The Royal Celebration.",
      ...(reference ? ["Inquiry " + reference] : []),
      ...completed.map(([key, value]) => key + ": " + value),
    ].join("\n"),
  );
  async function next(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (pending) return;
    setError("");
    if (kind === "booking" && step < 4) {
      if (step === 0 && !event) {
        setError("Select a celebration to continue.");
        return;
      }
      setStep(step + 1);
      return;
    }
    const id = requestId || crypto.randomUUID();
    const result = inquirySchema.safeParse({
      ...selection,
      event: event?.slug ?? "",
      package: pkg?.id ?? "",
      kind,
      source: kind === "booking" ? "website" : kind === "visit" ? "venue-visit" : "contact",
      requestId: id,
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check your inquiry details.");
      return;
    }
    setRequestId(id);
    setPending(true);
    try {
      const response = await submitInquiry(result.data);
      if (!response?.reference) throw new Error("Missing inquiry reference");
      setReference(response.reference);
    } catch {
      setError(
        "We couldn’t save your inquiry. Please try again or call " + content.settings.phone + ".",
      );
    } finally {
      setPending(false);
    }
  }
  if (reference)
    return (
      <div className="royal-inquiry royal-confirmation" role="status">
        <Check size={32} />
        <h2>Inquiry received.</h2>
        <p>
          Your reference is <strong>{reference}</strong>. Our team will contact you to discuss your
          request. A booking is confirmed once the venue approves it.
        </p>
        {wa && <Action href={wa}>Continue on WhatsApp</Action>}
      </div>
    );
  const details = (
    <div className="royal-form-grid">
      {field("Full name", "name", "text", {
        required: true,
        minLength: 2,
        maxLength: 100,
        autoComplete: "name",
      })}
      {field("Mobile number", "phone", "tel", {
        required: true,
        autoComplete: "tel",
        pattern: "(?:[+]?91[ \\-]?)?[6-9][0-9]{9}",
        maxLength: 14,
      })}
      {field("Email address (optional)", "email", "email", {
        maxLength: 254,
        autoComplete: "email",
      })}
      {area(
        kind === "booking" ? "Additional message" : "Your message",
        "message",
        1000,
        kind !== "booking",
      )}
    </div>
  );
  return (
    <form className="royal-inquiry" onSubmit={next} aria-busy={pending}>
      {kind === "booking" && (
        <ol className="royal-steps" aria-label="Booking progress">
          {headings.map((title, index) => (
            <li
              key={title}
              aria-current={step === index ? "step" : undefined}
              className={step >= index ? "active" : ""}
            >
              <span>{index + 1}</span>
              <small>{title}</small>
            </li>
          ))}
        </ol>
      )}
      <h2>
        {kind === "booking"
          ? headings[step]
          : kind === "visit"
            ? "Schedule a venue visit"
            : "Send us a message"}
      </h2>
      {kind !== "booking" && details}
      {kind === "booking" && (
        <>
          {step === 0 && (
            <div className="royal-choice-grid" role="group" aria-label="Celebration">
              {available.map((item) => (
                <button
                  className="royal-photo"
                  type="button"
                  key={item.slug}
                  aria-pressed={item.slug === event?.slug}
                  onClick={() => update("event", item.slug)}
                >
                  <Photo src={item.image} alt="" />
                  <strong>{item.title}</strong>
                </button>
              ))}
              {available.length === 0 && <p>Call us to ask about upcoming celebrations.</p>}
            </div>
          )}
          {step === 1 && (
            <div className="royal-form-grid">
              {field("Preferred date", "date", "date", { required: true, min: today() })}
              <p>Our team will check your requested date after receiving your inquiry.</p>
            </div>
          )}
          {step === 2 && (
            <div className="royal-form-grid">
              {field("Number of guests", "guests", "number", {
                required: true,
                min: 1,
                max: 10000,
              })}
              {field("Preferred time", "time", "time")}
              {packages.some((item) => !item.category || item.category === event?.slug) && (
                <label>
                  Package
                  <select value={pkg?.id ?? ""} onChange={(e) => update("package", e.target.value)}>
                    <option value="">Discuss my options</option>
                    {packages
                      .filter((item) => !item.category || item.category === event?.slug)
                      .map((item) => (
                        <option value={item.id} key={item.id}>
                          {item.title}
                        </option>
                      ))}
                  </select>
                </label>
              )}
              {area("Decoration preferences", "decoration", 500)}
              {area("Additional requirements", "requirements")}
            </div>
          )}
          {step === 3 && details}
          {step === 4 && (
            <dl className="royal-summary">
              {completed.map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </>
      )}
      {(kind !== "booking" || step === 4) && (
        <p className="royal-form-note">
          We use your details to respond to your inquiry.{" "}
          <Link to="/privacy-policy">Privacy Policy</Link>
        </p>
      )}
      {error && (
        <p className="royal-form-error" role="alert">
          {error}
        </p>
      )}
      <div className="royal-actions">
        {kind === "booking" && step > 0 && (
          <button
            type="button"
            className="royal-text-link"
            disabled={pending}
            onClick={() => {
              setStep(step - 1);
              setError("");
            }}
          >
            <ArrowLeft size={16} />
            Back
          </button>
        )}
        <button
          type="submit"
          className="royal-button"
          disabled={pending || (kind === "booking" && step === 0 && available.length === 0)}
        >
          {pending ? "Sending…" : kind === "booking" && step < 4 ? "Continue" : "Submit Inquiry"}
          <ArrowRight size={16} />
        </button>
        {wa && (kind !== "booking" || step === 4) && (
          <a href={wa} className="royal-text-link">
            <MessageCircle size={16} /> WhatsApp inquiry
          </a>
        )}
      </div>
    </form>
  );
}

export function BookingPage() {
  return (
    <Shell>
      <PageHero
        label="Booking planner"
        title="Let’s Plan Your Royal Moment."
        description="Tell us what you have in mind and our team will get in touch."
      />
      <section className="royal-section royal-form-section">
        <InquiryForm />
      </section>
    </Shell>
  );
}
