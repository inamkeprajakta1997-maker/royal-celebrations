import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "../integrations/supabase/client";
import { getRouteApi } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { baseContent, mergeContent, today, type Content } from "./content";

const client = supabase as unknown as SupabaseClient;
export const auth = () => client.auth;
export async function rpc<T>(
  name: string,
  args?: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<T> {
  const request = client.rpc(name, args);
  const { data, error } = await (signal ? request.abortSignal(signal) : request);
  if (error) throw error;
  return data as T;
}
export async function readContent(): Promise<Content> {
  try {
    const content = await client
      .rpc("royal_public_content")
      .abortSignal(AbortSignal.timeout(1800))
      .then(({ data, error }) => {
        if (error) throw error;
        return data as Partial<Content> | null;
      });
    if (content) return mergeContent(content);
  } catch {
    // The public website remains browsable while Lovable provisions the content database.
  }
  return baseContent;
}
export function useContent() {
  const initialData = getRouteApi("__root__").useLoaderData();
  return (
    useQuery({ queryKey: ["royal-content"], queryFn: readContent, staleTime: 60_000, initialData })
      .data ?? baseContent
  );
}

const optionalText = (limit: number) => z.string().trim().max(limit);
export const inquirySchema = z
  .object({
    kind: z.enum(["booking", "contact", "visit"]),
    event: optionalText(120),
    date: z.union([
      z.literal(""),
      z.iso.date().refine((value) => value >= today(), "Choose today or a later date."),
    ]),
    guests: z.union([z.literal(""), z.coerce.number().int().positive().max(10000)]),
    time: z.string().regex(/^(?:|(?:[01]\d|2[0-3]):[0-5]\d)$/),
    decoration: optionalText(500),
    package: optionalText(120),
    requirements: optionalText(1000),
    name: z.string().trim().min(2).max(100),
    phone: z
      .string()
      .trim()
      .regex(/^(?:\+91[ -]?)?[6-9]\d{9}$/, "Enter a valid Indian mobile number."),
    email: z.union([z.literal(""), z.email().max(254)]),
    message: optionalText(1000),
    source: z.enum(["website", "contact", "venue-visit"]),
    requestId: z.uuid(),
  })
  .refine(
    (value) => value.kind !== "booking" || Boolean(value.event && value.date && value.guests),
    { message: "Choose an event, preferred date and guest count." },
  )
  .refine((value) => value.kind === "booking" || Boolean(value.message), {
    message: "Enter your message.",
  });

export type Inquiry = Omit<z.output<typeof inquirySchema>, "requestId"> & {
  id: string;
  reference: string;
  created_at: string;
  status: string;
  notes?: string;
};
export const statuses = ["New", "Contacted", "Pending", "Confirmed", "Completed", "Cancelled"];
export async function submitInquiry(input: unknown) {
  const response = await fetch("/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(15_000),
  });
  const body: unknown = await response.json();
  if (
    response.ok &&
    typeof body === "object" &&
    body &&
    "reference" in body &&
    typeof body.reference === "string"
  ) {
    return { reference: body.reference };
  }
  throw new Error("Inquiry was not accepted.");
}
export async function uploadMedia(file: File) {
  const types: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
    "video/mp4": "mp4",
    "video/webm": "webm",
  };
  const extension = types[file.type];
  if (!extension || file.size > (file.type.startsWith("video/") ? 30 : 8) * 1024 * 1024)
    throw new Error("Choose a supported image up to 8 MB or video up to 30 MB.");
  const bucket = client.storage.from("royal-media");
  const { data, error } = await bucket.upload(crypto.randomUUID() + "." + extension, file, {
    contentType: file.type,
  });
  if (error) throw error;
  return bucket.getPublicUrl(data.path).data.publicUrl;
}
