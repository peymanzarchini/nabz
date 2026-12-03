import { sequelize } from "@/config/database.js";
import { Wallet } from "../models/wallet.model.js";
import { HttpError } from "@/utils/httpError.js";
import { WalletTransaction } from "../models/walletTransaction.model.js";
import { TransactionType } from "../types/index.js";

class WalletService {
  async getOrCreateWallet(userId: string): Promise<Wallet> {
    const [wallet] = await Wallet.findOrCreate({
      where: { userId },
      defaults: { userId, balance: 0 },
    });
    return wallet;
  }

  async getBalance(userId: string): Promise<{ balance: number; walletId: string }> {
    const wallet = await this.getOrCreateWallet(userId);
    return { balance: Number(wallet.balance), walletId: wallet.id };
  }

  async deposit(userId: string, amount: number, description?: string): Promise<Wallet> {
    if (amount <= 0) throw HttpError.badRequest("مبلغ باید بزرگتر از صفر باشد.");

    const wallet = await this.getOrCreateWallet(userId);

    return await sequelize.transaction(async (t) => {
      const newBalance = Number(wallet.balance) + amount;
      await wallet.update({ balance: newBalance }, { transaction: t });

      await WalletTransaction.create(
        {
          walletId: wallet.id,
          type: TransactionType.DEPOSIT,
          amount,
          balanceAfter: newBalance,
          description: description || "شارژ کیف پول (تستی)",
        },
        { transaction: t },
      );

      return wallet;
    });
  }

  async dedut(
    userId: string,
    amount: number,
    orderId: string,
    description?: string,
  ): Promise<void> {
    const wallet = await this.getOrCreateWallet(userId);

    if (Number(wallet.balance) < amount) {
      throw HttpError.badRequest("موجودی کیف پول کافی نیست.");
    }

    await sequelize.transaction(async (t) => {
      const newBalance = Number(wallet.balance) - amount;
      await wallet.update({ balance: newBalance }, { transaction: t });

      await WalletTransaction.create(
        {
          walletId: wallet.id,
          type: TransactionType.PURCHASE,
          amount: -amount,
          balanceAfter: newBalance,
          description: description || "خرید کالا",
          orderId,
        },
        { transaction: t },
      );
    });
  }

  async withdraw(userId: string, amount: number, description?: string): Promise<Wallet> {
    if (amount <= 0) throw HttpError.badRequest("مبلغ باید بزرگتر از صفر باشد.");

    const wallet = await this.getOrCreateWallet(userId);

    if (Number(wallet.balance) < amount) {
      throw HttpError.badRequest(
        `موجودی کافی نیست. موجودی فعلی: ${Number(wallet.balance).toLocaleString("fa-IR")} تومان`,
      );
    }

    return await sequelize.transaction(async (t) => {
      const newBalance = Number(wallet.balance) - amount;
      await wallet.update({ balance: newBalance }, { transaction: t });

      await WalletTransaction.create(
        {
          walletId: wallet.id,
          type: TransactionType.WITHDRAW,
          amount: -amount,
          balanceAfter: newBalance,
          description: description || "برداشت از کیف پول",
        },
        { transaction: t },
      );

      return wallet;
    });
  }

  async getTransactions(userId: string, page: number = 1, limit: number = 10) {
    const wallet = await this.getOrCreateWallet(userId);
    const offset = (page - 1) * limit;

    const { rows, count } = await WalletTransaction.findAndCountAll({
      where: { walletId: wallet.id },
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });

    return {
      items: rows,
      pagination: {
        totalItems: count,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
        pageSize: limit,
        hasNextPage: page < Math.ceil(count / limit),
        hasPrevPage: page > 1,
      },
    };
  }
}

export const walletService = new WalletService();
