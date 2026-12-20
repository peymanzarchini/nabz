export enum ListingStatus {
  PENDING = "pending",
  ACTIVE = "active",
  REJECTED = "rejected",
  SOLD = "sold",
}

export enum ListingCondition {
  NEW = "new",
  USED = "used",
}

export interface ListingVariant {
  id: number;
  listingId: number;
  specs: Record<string, string>;
  price: number;
  discountPercentage: number;
  discountExpiry: Date | null;
  finalPrice: number;
  stock: number;
  sku: string | null;
}

export type SpecValue = string | number | boolean | string[] | null | undefined;

export type ListingSpecs = Record<string, SpecValue>;
