export const transportLabels = {
  delivery_collection: "Delivery and collection",
  delivery_only: "Delivery only",
  collection_only: "Collection only",
  self_pickup: "Self-pickup",
} as const;
export type TransportMode = keyof typeof transportLabels;
export const transportVehicles = ["light_goods", "utility", "flatbed", "heavy_carrier", "owner_arranged"] as const;
export type TransportVehicle = (typeof transportVehicles)[number];
export interface TransportDetails {
  equipmentWeightKg?: number;
  equipmentSize?: string;
  equipmentQuantity?: number;
  vehicle?: TransportVehicle;
}
export interface TransportPolicy extends TransportDetails {
  modes: TransportMode[];
  maxDeliveryRadiusKm: number;
  deliveryBasePaise: number;
  deliveryPerKmPaise: number;
  collectionBasePaise: number;
  collectionPerKmPaise: number;
}

export interface TransportQuote {
  details?: TransportDetails;
  mode: TransportMode;
  pricingBasis: "fixed" | "road" | "straight_line" | "self_pickup";
  maxDeliveryRadiusKm: number | null;
  deliveryPaise: number;
  collectionPaise: number;
  deliveryEtaMinutes: number | null;
  collectionEtaMinutes: number | null;
}

export interface RentalCosts {
  baseRatePaise: number;
  chargeableUnits: number;
  deliveryPaise: number;
  returnPaise: number;
  fuelPaise: number;
  operatorPaise: number;
  mandatoryFeesPaise: number;
  applicableTaxesPaise: number;
  refundableDepositPaise: number;
}

export interface RentalPrice {
  totalPaise: number;
  cashDuePaise: number;
  refundableDepositPaise: number;
  referencePaise: number | null;
  quoteCount: number;
  savingPaise: number;
  savingPct: number;
  eligible: boolean;
}

export interface RentalQuote {
  id: string;
  termsVersion: number;
  charges: RentalCosts;
  eligibility: RentalPrice;
  transport: TransportQuote;
  distanceKm: number | null;
  roadDistanceKm: number | null;
}

export function rentalLocalDate(offsetDays = 0): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(new Date(Date.now() + 86_400_000 * offsetDays));
}

export function rentalDistanceLabel(data: { distanceKm?: number | null; roadDistanceKm?: number | null }): string {
  if (data.roadDistanceKm != null) return `${data.roadDistanceKm} km by road`;
  if (data.distanceKm != null) return `${data.distanceKm} km straight-line`;
  return "";
}
