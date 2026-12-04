import { Request, Response, NextFunction } from "express";
import { walletService } from "../services/wallet.service.js";

class WalletController {
  async getBalance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await walletService.getBalance(req.user!.id);
      res.success("موجودی کیف پول.", result);
    } catch (error) {
      next(error);
    }
  }
  async deposit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { amount, description } = req.body as { amount: number; description?: string };
      const wallet = await walletService.deposit(req.user!.id, amount, description);
      res.success("کیف پول با موفقیت شارژ شد.", {
        balance: Number(wallet.balance),
      });
    } catch (error) {
      next(error);
    }
  }

  async getTransactions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const result = await walletService.getTransactions(req.user!.id, page, limit);
      res.success("تاریخچه تراکنش‌ها.", result.items, 200, {
        pageSize: result.pagination.pageSize,
        pageNumber: result.pagination.currentPage,
        totalItems: result.pagination.totalItems,
        totalPages: result.pagination.totalPages,
      });
    } catch (error) {
      next(error);
    }
  }

  async withdraw(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { amount, description } = req.body as { amount: number; description?: string };
      const wallet = await walletService.withdraw(req.user!.id, amount, description);
      res.success("برداشت با موفقیت انجام شد.", {
        balance: Number(wallet.balance),
      });
    } catch (error) {
      next(error);
    }
  }
}

export const walletController = new WalletController();
