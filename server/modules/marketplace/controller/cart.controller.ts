import { Request, Response, NextFunction } from "express";
import { cartService } from "../services/cart.service.js";

class CartController {
  async getCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await cartService.getCart(req.user!.id);
      res.success("سبد خرید.", {
        items: result.items,
        totalAmount: result.totalAmount,
        itemCount: result.itemCount,
      });
    } catch (error) {
      next(error);
    }
  }

  async addToCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { listingId, variantId, quantity } = req.body as {
        listingId: string;
        variantId: string;
        quantity?: number;
      };
      const item = await cartService.addToCart(req.user!.id, listingId, variantId, quantity || 1);
      res.success("به سبد خرید اضافه شد.", item, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateQuantity(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const itemId = req.params.itemId as string;
      const { quantity } = req.body as { quantity: number };
      const item = await cartService.updateQuantity(req.user!.id, itemId, quantity);
      res.success("تعداد به‌روزرسانی شد.", item);
    } catch (error) {
      next(error);
    }
  }

  async removeFromCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const itemId = req.params.itemId as string;
      await cartService.removeFromCart(req.user!.id, itemId);
      res.success("از سبد خرید حذف شد.", null);
    } catch (error) {
      next(error);
    }
  }

  async clearCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await cartService.clearCart(req.user!.id);
      res.success("سبد خرید خالی شد.", null);
    } catch (error) {
      next(error);
    }
  }

  async getCartCount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const count = await cartService.getCartCount(req.user!.id);
      res.success("تعداد آیتم‌های سبد.", { count });
    } catch (error) {
      next(error);
    }
  }
}

export const cartController = new CartController();
