import { HttpError } from "@/utils/httpError.js";
import { cartService } from "../../cart/services/cart.service.js";
import { walletService } from "../../wallet/services/wallet.service.js";
import { sequelize } from "@/config/database.js";
import { Order } from "../models/order.model.js";
import { OrderStatus } from "../types/index.js";
import { OrderItem } from "../models/orderItem.model.js";
import { Listing } from "../../listing/models/listing.model.js";
import { ListingVariant } from "../../listing/models/listingVariant.model.js";

class OrderService {
  async checkout(userId: string, shippingAddress?: string, notes?: string) {
    const { items, totalAmount, itemCount } = await cartService.getCart(userId);

    if (itemCount === 0) {
      throw HttpError.badRequest("سبد خرید شما خالی است.");
    }

    const { balance } = await walletService.getBalance(userId);
    if (balance < totalAmount) {
      throw HttpError.badRequest(
        `موجودی کیف پول کافی نیست. موجودی: ${balance.toLocaleString("fa-IR")} تومان، مجموع سفارش: ${totalAmount.toLocaleString("fa-IR")} تومان.`,
      );
    }

    for (const item of items) {
      if (!item.variant || item.variant.stock < item.quantity) {
        throw HttpError.badRequest(`موجودی کافی نیست برای: ${item.listing?.title}`);
      }
    }

    const orderNumber = `NBZ-${Date.now().toString().slice(-8)}`;

    return await sequelize.transaction(async (t) => {
      const order = await Order.create(
        {
          orderNumber,
          userId,
          totalAmount,
          status: OrderStatus.PAID,
          shippingAddress: shippingAddress || null,
          notes: notes || null,
        },
        { transaction: t },
      );

      for (const item of items) {
        const unitPrice =
          Number(item.variant?.finalPrice) > 0
            ? Number(item.variant?.finalPrice)
            : Number(item.variant?.price);

        await OrderItem.create(
          {
            orderId: order.id,
            listingId: item.listingId,
            variantId: item.variantId,
            sellerId: item.listing?.userId || "",
            quantity: item.quantity,
            unitPrice,
            totalPrice: unitPrice * item.quantity,
          },
          { transaction: t },
        );

        if (item.variant) {
          await item.variant.update(
            { stock: item.variant.stock - item.quantity },
            { transaction: t },
          );
        }
      }
      await walletService.dedut(userId, totalAmount, order.id, `خرید سفارش ${orderNumber}`);

      await cartService.clearCart(userId);

      return order;
    });
  }

  async getUserOrders(userId: string, page: number = 1, limit: number = 10) {
    const offset = (page - 1) * limit;

    const { rows, count } = await Order.findAndCountAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
      limit,
      offset,
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Listing,
              as: "listing",
              attributes: ["id", "title", "slug", "thumbnail"],
            },
            {
              model: ListingVariant,
              as: "variant",
              attributes: ["id", "specs", "colorHex"],
            },
          ],
        },
      ],
      distinct: true,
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

  async getOrderById(userId: string, orderId: string) {
    const order = await Order.findOne({
      where: { id: orderId, userId },
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Listing,
              as: "listing",
              attributes: ["id", "title", "slug", "thumbnail"],
            },
            {
              model: ListingVariant,
              as: "variant",
              attributes: ["id", "specs", "colorHex"],
            },
          ],
        },
      ],
    });

    if (!order) throw HttpError.notFound("سفارش یافت نشد.");

    return order;
  }
}

export const orderService = new OrderService();
