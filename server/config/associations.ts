import { Auth } from "@/modules/auth/model/auth.model.js";
import { Cart } from "@/modules/marketplace/cart/models/cart.model.js";
import { CartItem } from "@/modules/marketplace/cart/models/cartItem.model.js";
import { Category } from "@/modules/marketplace/category/models/category.model.js";
import { Listing } from "@/modules/marketplace/listing/models/listing.model.js";
import { ListingVariant } from "@/modules/marketplace/listing/models/listingVariant.model.js";
import { Location } from "@/modules/marketplace/location/models/location.model.js";
import { Conversation } from "@/modules/marketplace/models/conversation.model.js";
import { Message } from "@/modules/marketplace/models/message.model.js";
import { Order } from "@/modules/marketplace/orders/models/order.model.js";
import { OrderItem } from "@/modules/marketplace/orders/models/orderItem.model.js";
import { Review } from "@/modules/marketplace/reviews/models/review.model.js";
import { Wallet } from "@/modules/marketplace/wallet/models/wallet.model.js";
import { WalletTransaction } from "@/modules/marketplace/wallet/models/walletTransaction.model.js";

export function setupAssociations() {
  Auth.hasMany(Listing, { foreignKey: "userId", as: "listings", inverse: "user" });
  Auth.hasMany(Review, { foreignKey: "userId", as: "reviews", inverse: "user" });

  Auth.hasMany(Conversation, { foreignKey: "buyerId", as: "buyerConversations", inverse: "buyer" });
  Auth.hasMany(Conversation, {
    foreignKey: "sellerId",
    as: "sellerConversations",
    inverse: "seller",
  });
  Auth.hasMany(Message, { foreignKey: "senderId", as: "sentMessages", inverse: "sender" });
  Auth.hasOne(Wallet, { foreignKey: "userId", as: "wallet", inverse: "user" });
  Auth.hasOne(Cart, { foreignKey: "userId", as: "cart", inverse: "user" });
  Auth.hasMany(Order, { foreignKey: "userId", as: "orders", inverse: "user" });

  Category.hasMany(Category, { foreignKey: "parentId", as: "subcategories", inverse: "parent" });
  Category.hasMany(Listing, { foreignKey: "categoryId", as: "listings", inverse: "category" });

  Cart.hasMany(CartItem, { foreignKey: "cartId", as: "items", inverse: "cart" });

  CartItem.belongsTo(Cart, { foreignKey: "cartId", as: "cart" });
  CartItem.belongsTo(Listing, { foreignKey: "listingId", as: "listing" });
  CartItem.belongsTo(ListingVariant, { foreignKey: "variantId", as: "variant" });

  Location.hasMany(Location, { foreignKey: "parentId", as: "districts", inverse: "city" });
  Location.hasMany(Listing, { foreignKey: "cityId", as: "cityListings", inverse: "city" });
  Location.hasMany(Listing, {
    foreignKey: "districtId",
    as: "districtListings",
    inverse: "district",
  });

  Listing.hasMany(Review, { foreignKey: "listingId", as: "reviews", inverse: "listing" });
  Listing.hasMany(Conversation, {
    foreignKey: "listingId",
    as: "conversations",
    inverse: "listing",
  });
  Listing.hasMany(ListingVariant, { foreignKey: "listingId", as: "variants", inverse: "listing" });

  Order.hasMany(OrderItem, { foreignKey: "orderId", as: "items", inverse: "order" });
  OrderItem.belongsTo(Order, { foreignKey: "orderId", as: "order" });
  OrderItem.belongsTo(Listing, { foreignKey: "listingId", as: "listing" });
  OrderItem.belongsTo(ListingVariant, { foreignKey: "variantId", as: "variant" });
  OrderItem.belongsTo(Auth, { foreignKey: "sellerId", as: "seller" });

  Review.hasMany(Review, { foreignKey: "parentId", as: "replies", inverse: "parent" });

  Conversation.hasMany(Message, {
    foreignKey: "conversationId",
    as: "messages",
    inverse: "conversation",
  });

  Wallet.hasMany(WalletTransaction, {
    foreignKey: "walletId",
    as: "transactions",
    inverse: "wallet",
  });
}
