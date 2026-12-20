import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  NonAttribute,
} from "@sequelize/core";
import { sequelize } from "@/config/database.js";
import { ListingCondition, ListingStatus, SpecValue } from "../types/index.js";
import { Category } from "../../category/models/category.model.js";
import { Location } from "../../location/models/location.model.js";
import { Auth } from "@/modules/auth/model/auth.model.js";
import { ListingVariant } from "./listingVariant.model.js";
import { Review } from "../../reviews/models/review.model.js";

export class Listing extends Model<InferAttributes<Listing>, InferCreationAttributes<Listing>> {
  declare id: CreationOptional<string>;
  declare title: string;
  declare description: string;
  declare slug: string;
  declare isNegotiable: boolean;
  declare condition: ListingCondition;
  declare status: CreationOptional<ListingStatus>;

  declare cityId: string;
  declare districtId: CreationOptional<string | null>;
  declare latitude: CreationOptional<number | null>;
  declare longitude: CreationOptional<number | null>;

  declare thumbnail: CreationOptional<string | null>;
  declare images: string[];
  declare specs: CreationOptional<Record<string, SpecValue>>;
  declare minPrice: CreationOptional<number>;

  declare averageRating: CreationOptional<number>;
  declare reviewCount: CreationOptional<number>;
  declare aiReviewSummary: CreationOptional<string | null>;

  declare isAmazingOffer: CreationOptional<boolean>;
  declare rejectionReason: CreationOptional<string | null>;
  declare categoryId: string;
  declare userId: string;
  declare readonly createdAt: CreationOptional<Date>;
  declare readonly updatedAt: CreationOptional<Date>;

  declare variants?: NonAttribute<ListingVariant[]>;
  declare category?: NonAttribute<Category>;
  declare city?: NonAttribute<Location>;
  declare district?: NonAttribute<Location | null>;
  declare user?: NonAttribute<Auth>;

  declare reviews?: NonAttribute<Review[]>;
}

Listing.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: { msg: "عنوان الزامی میباشد." } },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: { notEmpty: { msg: "توضیحات الزامی میباشد." } },
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { notEmpty: true },
    },
    isNegotiable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    condition: {
      type: DataTypes.ENUM(ListingCondition.NEW, ListingCondition.USED),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(
        ListingStatus.PENDING,
        ListingStatus.ACTIVE,
        ListingStatus.REJECTED,
        ListingStatus.SOLD,
      ),
      defaultValue: ListingStatus.PENDING,
    },
    cityId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    districtId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
    longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
    thumbnail: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    images: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    specs: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {},
    },
    minPrice: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    averageRating: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      validate: { min: 0, max: 5 },
    },
    reviewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    aiReviewSummary: { type: DataTypes.TEXT, allowNull: true },

    isAmazingOffer: { type: DataTypes.BOOLEAN, defaultValue: false },
    rejectionReason: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },
    categoryId: { type: DataTypes.UUID, allowNull: false },
    userId: { type: DataTypes.UUID, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: "Listing",
    tableName: "listings",
    indexes: [{ fields: ["userId"] }, { fields: ["categoryId"] }],
  },
);
