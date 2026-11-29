import { z } from "zod";

export const rsvpSchema = z
  .object({
    guest_name: z
      .string()
      .trim()
      .min(2, "Nama tamu minimal 2 karakter.")
      .max(80, "Nama tamu maksimal 80 karakter."),
    attendance_status: z.enum(["attending", "not_attending", "tentative"]),
    pax_count: z.number().int().min(0).max(4),
    session_choice: z.enum(["akad", "resepsi", "both"]),
    wish_message: z
      .string()
      .max(500, "Ucapan maksimal 500 karakter.")
      .optional(),
    client_mutation_id: z.union([z.uuid(), z.literal("")]).optional(),
    website_url: z.string().max(200).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.attendance_status !== "not_attending" && data.pax_count < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["pax_count"],
        message: "Pilih minimal 1 tamu yang hadir.",
      });
    }

    const trimmedWish = data.wish_message?.trim() ?? "";
    if (trimmedWish.length > 0 && trimmedWish.length < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["wish_message"],
        message: "Jika menulis ucapan, minimal 3 karakter.",
      });
    }
  })
  .transform((data) => ({
    ...data,
    pax_count: data.attendance_status === "not_attending" ? 0 : data.pax_count,
  }));

export type RsvpFormValues = z.input<typeof rsvpSchema>;
export type RsvpValidatedPayload = z.output<typeof rsvpSchema>;

export const wishSchema = z.object({
  guest_name: z
    .string()
    .trim()
    .min(2, "Nama pengirim minimal 2 karakter.")
    .max(80, "Nama pengirim maksimal 80 karakter."),
  message: z
    .string()
    .trim()
    .min(3, "Tuliskan doa atau ucapan minimal 3 karakter.")
    .max(500, "Ucapan maksimal 500 karakter."),
  attendance_badge: z
    .enum(["attending", "not_attending", "tentative", "guest"])
    .optional(),
  rsvp_id: z.union([z.uuid(), z.null()]).optional(),
  client_mutation_id: z.union([z.uuid(), z.literal("")]).optional(),
  website_url: z.string().max(200).optional(),
});

export type WishFormValues = z.input<typeof wishSchema>;
export type WishValidatedPayload = z.output<typeof wishSchema>;
