"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ClipboardList, Loader2, Package, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Pagination from "@/modules/home/components/Pagination";
import { useOrders } from "@/modules/panel/hooks/useOrders";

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

const OrdersPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const { data, isLoading } = useOrders(currentPage);

  const orders = data?.items || [];
  const pagination = data?.pagination;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-foreground">سفارش‌های من</h1>
        <p className="text-sm text-muted-foreground mt-1">تاریخچه سفارش‌های شما</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-40">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusInfo = getOrderStatusInfo(order.status);
            const itemCount = order.items?.length || 0;
            const firstItem = order.items?.[0];

            return (
              <Link
                key={order.id}
                href={`/dashboard/orders/${order.id}`}
                className="block bg-card border border-border rounded-sm shadow-sm p-4 hover:shadow-md hover:border-primary/20 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  {/* آیکون */}
                  <div className="w-14 h-14 rounded-sm bg-muted overflow-hidden shrink-0 relative flex items-center justify-center">
                    {firstItem?.listing?.thumbnail ? (
                      <Image
                        src={
                          firstItem.listing.thumbnail.startsWith("http")
                            ? firstItem.listing.thumbnail
                            : `http://localhost:5000${firstItem.listing.thumbnail}`
                        }
                        alt={firstItem.listing.title}
                        fill
                        className="object-cover"
                        sizes="56px"
                        unoptimized
                      />
                    ) : (
                      <Package className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>

                  {/* اطلاعات */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-foreground">{order.orderNumber}</span>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-sm ${statusInfo.color}`}
                      >
                        {statusInfo.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {itemCount.toLocaleString("fa-IR")} کالا •{" "}
                      {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                    </p>
                    {firstItem && (
                      <p className="text-sm text-foreground mt-1 truncate">
                        {firstItem.listing?.title}
                        {itemCount > 1 &&
                          ` و ${(itemCount - 1).toLocaleString("fa-IR")} کالای دیگر`}
                      </p>
                    )}
                  </div>

                  {/* قیمت */}
                  <div className="text-left shrink-0">
                    <p className="text-sm font-black text-primary">
                      {Number(order.totalAmount).toLocaleString("fa-IR")}
                    </p>
                    <p className="text-[10px] text-muted-foreground">تومان</p>
                  </div>

                  <ChevronLeft className="h-5 w-5 text-muted-foreground shrink-0" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-sm shadow-sm p-12 flex flex-col items-center justify-center text-center">
          <ClipboardList className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <p className="text-lg font-bold text-foreground mb-2">سفارشی ثبت نشده</p>
          <p className="text-sm text-muted-foreground mb-6">
            با خرید از بازارچه نبض، سفارش‌های شما اینجا نمایش داده می‌شوند.
          </p>
          <Button asChild className="rounded-sm cursor-pointer">
            <Link href="/listings">شروع خرید</Link>
          </Button>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <Pagination pagination={pagination} onPageChange={(page) => setCurrentPage(page)} />
      )}
    </div>
  );
};

export default OrdersPage;
