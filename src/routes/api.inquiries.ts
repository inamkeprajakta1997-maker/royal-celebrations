import { createFileRoute } from "@tanstack/react-router";
import { inquirySchema, readContent, rpc } from "../royal/backend";

const maxBytes = 16_384;

export const Route = createFileRoute("/api/inquiries")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const headers = { "Cache-Control": "no-store" };
        const respond = (body: object, status: number) => Response.json(body, { status, headers });
        if (!request.headers.get("content-type")?.startsWith("application/json")) {
          return respond({ message: "Send the inquiry as JSON." }, 415);
        }
        if (Number(request.headers.get("content-length")) > maxBytes) {
          return respond({ message: "The inquiry is too large." }, 413);
        }
        let input: unknown;
        try {
          const reader = request.body?.getReader();
          const decoder = new TextDecoder();
          let size = 0;
          let json = "";
          if (!reader) return respond({ message: "Enter your inquiry details." }, 400);
          try {
            let part = await reader.read();
            while (!part.done) {
              size += part.value.byteLength;
              if (size > maxBytes) {
                await reader.cancel();
                return respond({ message: "The inquiry is too large." }, 413);
              }
              json += decoder.decode(part.value, { stream: true });
              part = await reader.read();
            }
            input = JSON.parse(json + decoder.decode());
          } finally {
            reader.releaseLock();
          }
        } catch {
          return respond({ message: "Enter your inquiry details." }, 400);
        }
        const parsed = inquirySchema.safeParse(input);
        if (!parsed.success)
          return respond(
            { message: parsed.error.issues[0]?.message ?? "Check your inquiry details." },
            422,
          );
        const payload = parsed.data;
        if (payload.kind === "booking") {
          const content = await readContent();
          if (!content.events.some((event) => event.slug === payload.event && event.published)) {
            return respond({ message: "Choose a currently published celebration." }, 422);
          }
          if (
            payload.package &&
            !content.packages.some(
              (item) =>
                item.id === payload.package &&
                item.published &&
                (!item.category || item.category === payload.event),
            )
          ) {
            return respond({ message: "Choose an available package." }, 422);
          }
        }
        try {
          const result = await rpc<{ reference: string }>(
            "royal_submit_inquiry",
            { payload },
            AbortSignal.timeout(8000),
          );
          if (!result || typeof result.reference !== "string" || !result.reference) {
            return respond({ message: "Inquiry storage is temporarily unavailable." }, 503);
          }
          return respond({ reference: result.reference }, 201);
        } catch (error) {
          if (typeof error === "object" && error && "code" in error && error.code === "PT429") {
            return respond({ message: "Please wait before sending another inquiry." }, 429);
          }
          return respond({ message: "Inquiry storage is temporarily unavailable." }, 503);
        }
      },
    },
  },
});
