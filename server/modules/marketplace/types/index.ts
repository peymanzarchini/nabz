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

export enum ReviewStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
}

export enum ConversationStatus {
  ACTIVE = "active",
  CLOSED = "closed",
}

export enum OrderStatus {
  PENDING = "pending",
  PAID = "paid",
  PROCESSING = "processing",
  SHIPPED = "shipped",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
  REFUNDED = "refunded",
}
