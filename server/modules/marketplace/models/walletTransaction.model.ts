import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from "@sequelize/core";
import { sequelize } from "@/config/database.js";
import { TransactionType } from "../types/index.js";

export class WalletTransaction extends Model<
  InferAttributes<WalletTransaction>,
  InferCreationAttributes<WalletTransaction>
> {
  declare id: CreationOptional<string>;
  declare walletId: string;
  declare type: TransactionType;
  declare amount: number;
  declare balanceAfter: number;
  declare description: CreationOptional<string | null>;
  declare orderId: CreationOptional<string | null>;
  declare readonly createdAt: CreationOptional<Date>;
}

WalletTransaction.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    walletId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(
        TransactionType.DEPOSIT,
        TransactionType.PURCHASE,
        TransactionType.REFUND,
        TransactionType.WITHDRAW,
      ),
      allowNull: false,
    },
    amount: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    balanceAfter: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    createdAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: "WalletTransaction",
    tableName: "wallet_transactions",
    indexes: [{ fields: ["walletId"] }, { fields: ["type"] }],
  },
);
