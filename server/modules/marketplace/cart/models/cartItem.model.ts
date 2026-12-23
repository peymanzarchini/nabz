import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  NonAttribute,
} from "@sequelize/core";
import { sequelize } from "@/config/database.js";
import { Cart } from "./cart.model.js";
import { Listing } from "@/modules/marketplace/listing/models/listing.model.js";
import { ListingVariant } from "@/modules/marketplace/listing/models/listingVariant.model.js";

export class CartItem extends Model<InferAttributes<CartItem>, InferCreationAttributes<CartItem>> {
  declare id: CreationOptional<string>;
  declare cartId: string;
  declare listingId: string;
  declare variantId: string;
  declare quantity: CreationOptional<number>;
  declare readonly createdAt: CreationOptional<Date>;
  declare readonly updatedAt: CreationOptional<Date>;

  declare cart?: NonAttribute<Cart>;
  declare listing?: NonAttribute<Listing>;
  declare variant?: NonAttribute<ListingVariant>;
}

CartItem.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    cartId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    listingId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    variantId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: { min: 1, max: 99 },
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: "CartItem",
    tableName: "cart_items",
    indexes: [{ fields: ["cartId"] }, { fields: ["variantId"], unique: true }],
  },
);
