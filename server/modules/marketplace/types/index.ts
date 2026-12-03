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

export type PartialSpecFieldSchema = Partial<SpecFieldSchema>;

export type UpdateSpecsSchemaPayload = Record<string, PartialSpecFieldSchema | null>;

export enum ReviewStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
}

export enum ConversationStatus {
  ACTIVE = "active",
  CLOSED = "closed",
}

export enum CategoryStatus {
  DRAFT = "draft",
  ACTIVE = "active",
  ARCHIVED = "archived",
}

// ========================= Specs Schema =========================
export type SpecFieldType = "string" | "number" | "dropdown" | "boolean";

export interface SpecFieldSchema {
  label: string;
  type: SpecFieldType;
  options?: string[];
  required?: boolean;
  isVariant?: boolean;
}

export type SpecsSchema = Record<string, SpecFieldSchema>;

export interface InheritSpecsSchema {
  inheritFrom: string;
}

export type CategoryWithSubs = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  icon: string | null;
  status: CategoryStatus;
  specsSchema: Record<string, unknown> | null;
  hasSpecs: boolean;
  createdAt: Date;
  updatedAt: Date;
  subcategories?: CategoryWithSubs[];
};

export enum TransactionType {
  DEPOSIT = "deposit",
  PURCHASE = "purchase",
  REFUND = "refund",
  WITHDRAW = "withdraw",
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
