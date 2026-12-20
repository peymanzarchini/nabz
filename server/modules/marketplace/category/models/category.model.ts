import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from "@sequelize/core";
import { sequelize } from "@/config/database.js";
import { CategoryStatus } from "@/modules/marketplace/category/types/index.js";

export class Category extends Model<InferAttributes<Category>, InferCreationAttributes<Category>> {
  declare id: CreationOptional<string>;
  declare name: string;
  declare slug: string;
  declare parentId: CreationOptional<string | null>;
  declare icon: CreationOptional<string | null>;
  declare status: CreationOptional<CategoryStatus>;
  declare specsSchema: CreationOptional<Record<string, unknown> | null>;
  declare hasSpecs: CreationOptional<boolean>;
  declare readonly createdAt: CreationOptional<Date>;
  declare readonly updatedAt: CreationOptional<Date>;
}

Category.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notNull: { msg: "نام دسته‌بندی الزامی است" },
        notEmpty: { msg: "نام نمی‌تواند خالی باشد" },
        len: { args: [2, 100], msg: "نام باید بین ۲ تا ۱۰۰ کاراکتر باشد" },
      },
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: {
        name: "unique_slug",
        msg: "این اسلاگ قبلاً استفاده شده است",
      },
      validate: {
        notEmpty: { msg: "اسلاگ الزامی است" },
        is: {
          args: /^[a-z0-9-]+$/,
          msg: "اسلاگ فقط می‌تواند شامل حروف کوچک انگلیسی، عدد و خط تیره باشد",
        },
      },
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: true,
      defaultValue: null,
    },
    icon: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },
    status: {
      type: DataTypes.ENUM(CategoryStatus.DRAFT, CategoryStatus.ARCHIVED, CategoryStatus.ARCHIVED),
      allowNull: false,
      defaultValue: CategoryStatus.DRAFT,
    },
    specsSchema: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: null,
      comment: "اسکیمای فیلدهای مشخصات یا { inheritFrom: 'uuid' } برای ارث‌بری",
    },
    hasSpecs: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: "Category",
    tableName: "categories",
    indexes: [{ fields: ["slug"], unique: true }, { fields: ["parentId"] }, { fields: ["status"] }],
  },
);
