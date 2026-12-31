import { HttpError } from "@/utils/httpError.js";
import { Listing } from "@/modules/marketplace/listing/models/listing.model.js";
import { ListingVariant } from "@/modules/marketplace/listing/models/listingVariant.model.js";
import { Cart } from "../models/cart.model.js";
import { CartItem } from "../models/cartItem.model.js";

class CartService {
  async getOrCreateCart(userId: string): Promise<Cart> {
    const [cart] = await Cart.findOrCreate({
      where: { userId },
      defaults: { userId },
    });

    return cart;
  }

  async getCart(userId: string) {
    const cart = await this.getOrCreateCart(userId);

    const items = await CartItem.findAll({
      where: { cartId: cart.id },
      include: [
        {
          model: Listing,
          as: "listing",
          attributes: ["id", "title", "slug", "thumbnail", "userId"],
        },
        {
          model: ListingVariant,
          as: "variant",
          attributes: [
            "id",
            "specs",
            "price",
            "finalPrice",
            "discountPercentage",
            "stock",
            "colorHex",
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const totalAmount = items.reduce((sum, item) => {
      const price = Number(item.variant?.finalPrice) || Number(item.variant?.price) || 0;
      return sum + price * item.quantity;
    }, 0);

    return { cart, items, totalAmount, itemCount: items.length };
  }

  async addToCart(userId: string, listingId: string, variantId: string, quantity: number = 1) {
    const cart = await this.getOrCreateCart(userId);

    const listing = await Listing.findByPk(listingId);
    if (!listing) throw HttpError.notFound("آگهی یافت نشد.");

    if (listing.userId === userId) {
      throw HttpError.badRequest("شما نمی‌توانید آگهی خودتان را به سبد خرید اضافه کنید.");
    }

    const variant = await ListingVariant.findByPk(variantId);

    if (!variant || variant.listingId !== listingId) {
      throw HttpError.notFound("واریانت یافت نشد.");
    }

    if (variant.stock < quantity) {
      throw HttpError.badRequest("موجودی کافی نیست.");
    }

    const existing = await CartItem.findOne({
      where: { cartId: cart.id, variantId },
    });

    if (existing) {
      const newQty = existing.quantity + quantity;
      if (newQty > variant.stock) {
        throw HttpError.badRequest("تعداد بیش از موجودی کالا است.");
      }

      await existing.update({ quantity: newQty });
      return existing;
    }

    return CartItem.create({
      cartId: cart.id,
      listingId,
      variantId,
      quantity,
    });
  }

  async updateQuantity(userId: string, itemId: string, quantity: number) {
    const cart = await this.getOrCreateCart(userId);
    const item = await CartItem.findOne({
      where: { id: itemId, cartId: cart.id },
      include: [{ model: ListingVariant, as: "variant" }],
    });

    if (!item) throw HttpError.notFound("آیتم در سبد یافت نشد.");

    if (quantity < 1) {
      throw HttpError.badRequest("تعداد باید حداقل ۱ باشد.");
    }

    if (item.variant && quantity > item.variant.stock) {
      throw HttpError.badRequest("تعداد بیش از موجودی کالا است.");
    }

    await item.update({ quantity });
    return item;
  }

  async removeFromCart(userId: string, itemId: string): Promise<void> {
    const cart = await this.getOrCreateCart(userId);
    const deleted = await CartItem.destroy({
      where: { id: itemId, cartId: cart.id },
    });

    if (deleted === 0) throw HttpError.notFound("آیتم در سبد یافت نشد.");
  }

  async clearCart(userId: string): Promise<void> {
    const cart = await this.getOrCreateCart(userId);
    await CartItem.destroy({ where: { cartId: cart.id } });
  }

  async getCartCount(userId: string): Promise<number> {
    const cart = await this.getOrCreateCart(userId);
    return await CartItem.count({ where: { cartId: cart.id } });
  }
}

export const cartService = new CartService();
