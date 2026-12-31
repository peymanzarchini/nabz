import { Request, Response, NextFunction } from "express";
import { orderService } from "../services/order.service.js";

class OrderController {
  async checkout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { shippingAddress, notes } = req.body as {
        shippingAddress?: string;
        notes?: string;
      };
      const order = await orderService.checkout(req.user!.id, shippingAddress, notes);
      res.success("سفارش با موفقیت ثبت شد.", order, 201);
    } catch (error) {
      next(error);
    }
  }

  async getOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const result = await orderService.getUserOrders(req.user!.id, page, limit);
      res.success("لیست سفارش‌ها.", result.items, 200, {
        pageSize: result.pagination.pageSize,
        pageNumber: result.pagination.currentPage,
        totalItems: result.pagination.totalItems,
        totalPages: result.pagination.totalPages,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const orderId = req.params.id as string;
      const order = await orderService.getOrderById(req.user!.id, orderId);
      res.success("جزئیات سفارش.", order);
    } catch (error) {
      next(error);
    }
  }
}

export const orderController = new OrderController();
