export enum CategoryStatus {
  DRAFT = "draft",
  ACTIVE = "active",
  ARCHIVED = "archived",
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

export interface InheritSpecsSchema {
  inheritFrom: string;
}

export type SpecFieldType = "string" | "number" | "dropdown" | "boolean";

export interface SpecFieldSchema {
  label: string;
  type: SpecFieldType;
  options?: string[];
  required?: boolean;
  isVariant?: boolean;
}

export type SpecsSchema = Record<string, SpecFieldSchema>;

export type PartialSpecFieldSchema = Partial<SpecFieldSchema>;

export type UpdateSpecsSchemaPayload = Record<string, PartialSpecFieldSchema | null>;
