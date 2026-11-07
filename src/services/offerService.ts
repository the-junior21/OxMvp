// src/services/offerService.ts
import { api } from "@/src/lib/api";

// ⚠️ VERIFY: createOffer's path is yours. The two paths below follow the same naming style
// as /api/offers/addOffers, but I have not seen them. Replace them with your real routes.
const GET_OFFERS_PATH = "/api/offers";
const updateOfferPath = (id: string) => `/api/offers/updateOffers/${id}`;
const UPDATE_METHOD: "patch" | "put" = "patch"; // switch to "put" if your update route uses PUT

export type Offer = {
  _id: string;
  title: string;
  image: string;
  active: boolean;
  order: number;
  link: string;
};

export type OfferPayload = Omit<Offer, "_id">;

// axios throws "Request failed with status code 400" by default;
// this surfaces the backend's own { message } so the toast is useful.
function toError(error: unknown, fallback: string): Error {
  const message = (error as { response?: { data?: { message?: string } } })?.response?.data
    ?.message;
  return new Error(message || fallback);
}

export async function getOffers(): Promise<Offer[]> {
  try {
    const response = await api.get(GET_OFFERS_PATH);
    const data = response.data;
    // accepts either [..] or { offers: [..] }
    return Array.isArray(data) ? data : (data?.offers ?? []);
  } catch (error) {
    throw toError(error, "Failed to load offers");
  }
}

export async function createOffer(payload: OfferPayload) {
  try {
    const response = await api.post(`/api/offers/addOffers`, payload);
    return response.data;
  } catch (error) {
    throw toError(error, "Failed to create offer");
  }
}

export async function updateOffer(id: string, payload: OfferPayload) {
  try {
    const response = await api.request({
      url: updateOfferPath(id),
      method: UPDATE_METHOD,
      data: payload,
    });
    return response.data;
  } catch (error) {
    throw toError(error, "Failed to update offer");
  }
}
export async function deleteOffer(id: string) {
  const response = await api.delete(`/api/offers/deleteOffers/${id}`);
  return response.data;
}
//////////////////////////////
//////////////////////////////
//////////////////////////////
//////////////////////////////
//////////////////////////////
//////////////////////////////
