"use client";

import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Loader2, Package, MapPin, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOrderDetails } from "@/modules/panel/hooks/useOrders";

const getOrderStatusInfo = (status: string) => {
  switch (status) {
    case "paid":
      return {
        label: "پرداخت شده",
        color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      };
    case "pending":
      return { label: "در انتظار", color: "bg-amber-500/10 text-amber-600 dark:text-amber-400" };
    case "processing":
      return { label: "در حال پردازش", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" };
    case "shipped":
      return { label: "ارسال شده", color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" };
    case "delivered":
      return { label: "تحویل شده", color: "bg-primary/10 text-primary" };
    case "cancelled":
      return { label: "لغو شده", color: "bg-destructive/10 text-destructive" };
    case "refunded":
      return { label: "بازگشت وجه", color: "bg-destructive/10 text-destructive" };
    default:
      return { label: status, color: "bg-muted text-muted-foreground" };
  }
};

const OrderDetailsPage = () => {
  const params = useParams();
  const orderId = params.id as string;
  const { data: order, isLoading } = useOrderDetails(orderId);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <Package className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
        <p className="text-lg font-bold text-foreground">سفارش یافت نشد</p>
      </div>
    );
  }

  const statusInfo = getOrderStatusInfo(order.status);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/dashboard/orders">
        <Button variant="ghost" className="cursor-pointer rounded-sm mb-2">
          <ArrowRight className="h-4 w-4 ml-2" />
          بازگشت به سفارش‌ها
        </Button>
      </Link>

      {/* هدر سفارش */}
      <div className="bg-card border border-border rounded-sm shadow-sm p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-xl font-black text-foreground">{order.orderNumber}</h1>
              <span className={`text-xs font-bold px-3 py-1.5 rounded-sm ${statusInfo.color}`}>
                {statusInfo.label}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {new Date(order.createdAt).toLocaleString("fa-IR", {
                dateStyle: "full",
                timeStyle: "short",
              })}
            </p>
          </div>
          <div className="text-left">
            <p className="text-sm text-muted-foreground">مجموع سفارش</p>
            <p className="text-2xl font-black text-primary">
              {Number(order.totalAmount).toLocaleString("fa-IR")}
              <span className="text-sm font-normal text-muted-foreground mr-2">تومان</span>
            </p>
          </div>
        </div>
      </div>

      {/* آیتم‌های سفارش */}
      <div className="bg-card border border-border rounded-sm shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-lg font-bold text-foreground">کالاهای سفارش</h2>
        </div>
        {order.items?.map((item, index) => {
          const variantSpecs = item.variant?.specs
            ? Object.values(item.variant.specs).filter(Boolean).join(" / ")
            : "";

          return (
            <div
              key={item.id}
              className={`p-4 flex items-center gap-4 ${index !== (order.items?.length || 1) - 1 ? "border-b border-border" : ""}`}
            >
              <div className="w-16 h-16 rounded-sm bg-muted overflow-hidden shrink-0 relative">
                {item.listing?.thumbnail && (
                  <Image
                    src={
                      item.listing.thumbnail.startsWith("http")
                        ? item.listing.thumbnail
                        : `http://localhost:5000${item.listing.thumbnail}`
                    }
                    alt={item.listing.title}
                    fill
                    className="object-cover"
                    sizes="64px"
                    unoptimized
                  />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link
                  href={`/listings/${item.listing?.category?.slug || "unknown"}/${item.listing?.slug}`}
                  className="text-sm font-bold text-foreground truncate block hover:text-primary transition-colors"
                >
                  {item.listing?.title}
                </Link>
                {variantSpecs && (
                  <p className="text-xs text-muted-foreground mt-1">{variantSpecs}</p>
                )}
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-xs text-muted-foreground">
                    تعداد:{" "}
                    <span className="font-bold text-foreground">
                      {item.quantity.toLocaleString("fa-IR")}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    قیمت واحد:{" "}
                    <span className="font-bold text-foreground">
                      {Number(item.unitPrice).toLocaleString("fa-IR")}
                    </span>
                  </span>
                </div>
              </div>

              <div className="text-left shrink-0">
                <p className="text-sm font-black text-primary">
                  {Number(item.totalPrice).toLocaleString("fa-IR")}
                </p>
                <p className="text-[10px] text-muted-foreground">تومان</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* اطلاعات تکمیلی */}
      {(order.shippingAddress || order.notes) && (
        <div className="bg-card border border-border rounded-sm shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-foreground">اطلاعات تکمیلی</h2>
          {order.shippingAddress && (
            <div className="flex items-start gap-2">
              <MapPin className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">آدرس ارسال</p>
                <p className="text-sm text-muted-foreground mt-1">{order.shippingAddress}</p>
              </div>
            </div>
          )}
          {order.notes && (
            <div className="flex items-start gap-2">
              <StickyNote className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">یادداشت</p>
                <p className="text-sm text-muted-foreground mt-1">{order.notes}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderDetailsPage;
