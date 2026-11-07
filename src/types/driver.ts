// src/types/driver.ts
interface User {
  _id: string;
  username?: string;
  email?: string;
  number?: string;
}
export interface Driver {
  // --- seen in your data ---
  _id: string;
    user?: User | null;
rejectionReason?: string | null;
  firstName: string;
  lastName: string;
  vehicleBrand: string;
  vehicleModel: string;
  status: string;
  createdAt: string;
  vehicle:string;
productionYear:string; 
vehicleColor:string;
  // --- NOT VERIFIED: I haven't seen these in your API response. ---
  // They are all optional, so a wrong name shows "Not provided" instead of crashing.
  // Rename them here (and only here) to match your real field names.
  name?: string;
  email?: string;
  image?: string;
  year?: number | string;
  color?: string;
  plateNumber?: string;
  identityCard?: string;
  drivingLicense?: string;
  vehicleRegistration?: string;
  insurance?: string;
}

export type DocumentKey =
  | "identityCard"
  | "drivingLicense"
  | "vehicleRegistration"
  | "insurance";

// Add / remove / rename documents here. `key` must be a Driver field holding an image or PDF URL.
export const DOCUMENT_FIELDS: ReadonlyArray<{ key: DocumentKey; label: string }> = [
  { key: "identityCard", label: "Identity card" },
  { key: "drivingLicense", label: "Driving licence" },
  { key: "vehicleRegistration", label: "Vehicle registration" },
  { key: "insurance", label: "Insurance" },
];

export function getFullName(driver: Driver): string {
  const full = [driver.firstName, driver.lastName].filter(Boolean).join(" ");
  return full || driver.name || "Unnamed driver";
}

export function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}
