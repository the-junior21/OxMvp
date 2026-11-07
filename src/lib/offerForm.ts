
// src/lib/offerForm.ts  (shared validation + helpers for the offer forms)
import type { Offer, OfferPayload } from "@/src/services/offerService";

export type FieldName = "title" | "image" | "order" | "link";
export type FieldErrors = Partial<Record<FieldName, string>>;

export interface FormValues {
  title: string;
  image: string;
  order: string; // a string while typing, a number in the payload
  link: string;
  active: boolean;
}

export const NOT_TOUCHED: Record<FieldName, boolean> = {
  title: false,
  image: false,
  order: false,
  link: false,
};

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateOffer(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  const title = values.title.trim();
  if (!title) errors.title = "Title is required.";
  else if (title.length < 2) errors.title = "Title must be at least 2 characters.";

  const image = values.image.trim();
  if (!image) errors.image = "Image URL is required.";
  else if (!isHttpUrl(image)) errors.image = "Enter a valid URL starting with http:// or https://";

  const order = values.order.trim();
  if (!order) errors.order = "Order is required.";
  else if (!/^\d+$/.test(order)) errors.order = "Order must be a whole number (0 or higher).";

  const link = values.link.trim();
  if (!link) errors.link = "Link is required.";
  else if (!isHttpUrl(link)) errors.link = "Enter a valid URL starting with http:// or https://";

  return errors;
}

export function offerToFormValues(offer: Offer): FormValues {
  return {
    title: offer.title ?? "",
    image: offer.image ?? "",
    order: String(offer.order ?? 0),
    link: offer.link ?? "",
    active: Boolean(offer.active),
  };
}

export function toPayload(values: FormValues): OfferPayload {
  return {
    title: values.title.trim(),
    image: values.image.trim(),
    active: values.active, // real boolean
    order: Number(values.order), // real number
    link: values.link.trim(),
  };
}