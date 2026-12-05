"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart,
  Trash2,
  Loader2,
  Minus,
  Plus,
  CreditCard,
  X,
  MapPin,
  Phone,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ConfirmModal from "@/components/ui/ConfirmModal";
import {
  useCart,
  useUpdateCartQuantity,
  useRemoveFromCart,
  useClearCart,
} from "@/modules/panel/hooks/useCart";
import { useCheckout } from "@/modules/panel/hooks/useOrders";
import { useWalletBalance } from "@/modules/panel/hooks/useWallet";

const CheckoutMap = dynamic(() => import("@/modules/panel/components/LocationMap"), {
  ssr: false,
  loading: () => <div className="h-48 bg-muted/40 rounded-sm animate-pulse" />,
});

const CartPage = () => {
  const { data: cartData, isLoading } = useCart();
  const { data: walletData } = useWalletBalance();
  const updateMutation = useUpdateCartQuantity();
  const removeMutation = useRemoveFromCart();
  const clearMutation = useClearCart();
  const checkoutMutation = useCheckout();

  const [removeTargetId, setRemoveTargetId] = useState<string | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [mapPosition, setMapPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [persianAddress, setPersianAddress] = useState("");

  const items = cartData?.items || [];
  const totalAmount = cartData?.totalAmount || 0;
  const itemCount = cartData?.itemCount || 0;
  const walletBalance = walletData?.balance || 0;
  const hasEnoughBalance = walletBalance >= totalAmount;

  const handleQuantityChange = (itemId: string, currentQty: number, delta: number) => {
    const newQty = currentQty + delta;
    if (newQty < 1) return;
    updateMutation.mutate({ itemId, quantity: newQty });
  };

  const handleRemoveConfirm = () => {
    if (removeTargetId) {
      removeMutation.mutate(removeTargetId);
      setRemoveTargetId(null);
    }
  };

  const handleMapSelect = async (pos: { lat: number; lng: number }) => {
    setMapPosition(pos);
    setPersianAddress("در حال دریافت آدرس...");

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.lat}&lon=${pos.lng}&accept-language=fa`,
      );
      const data = await response.json();

      const addressParts: string[] = [];
      if (data.address) {
        const a = data.address;
        if (a.city || a.town || a.village) addressParts.push(a.city || a.town || a.village);
        if (a.suburb || a.neighbourhood) addressParts.push(a.suburb || a.neighbourhood);
        if (a.road) addressParts.push(a.road);
        if (a.house_number) addressParts.push(`پلاک ${a.house_number}`);
      }

      const shortAddress =
        addressParts.length > 0
          ? addressParts.join("، ")
          : data.display_name?.split(",").slice(0, 3).join("،") || "آدرس یافت نشد";

      setPersianAddress(shortAddress);
      setShippingAddress(shortAddress);
    } catch {
      setPersianAddress("خطا در دریافت آدرس");
    }
  };

  const handleCheckout = () => {
    if (!phoneNumber.trim()) return;
    if (!shippingAddress.trim()) return;

    checkoutMutation.mutate(
      {
        shippingAddress: `${shippingAddress}\nشماره تماس: ${phoneNumber}`,
        notes: notes || undefined,
      },
      {
        onSuccess: () => {
          setShowCheckout(false);
          setPhoneNumber("");
          setShippingAddress("");
          setNotes("");
          setMapPosition(null);
          setPersianAddress("");
        },
      },
    );
  };

  const formatToman = (amount: number) => {
    return `${amount.toLocaleString("fa-IR")} تومان`;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground">سبد خرید</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {itemCount.toLocaleString("fa-IR")} آیتم در سبد شما
          </p>
        </div>
        {itemCount > 0 && (
          <Button
            variant="ghost"
            onClick={() => clearMutation.mutate()}
            className="text-destructive hover:bg-destructive/10 rounded-sm cursor-pointer"
          >
            <Trash2 className="h-4 w-4 ml-2" />
            خالی کردن سبد
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-card border border-border rounded-sm shadow-sm p-12 flex flex-col items-center justify-center text-center">
          <ShoppingCart className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <p className="text-lg font-bold text-foreground mb-2">سبد خرید شما خالی است</p>
          <p className="text-sm text-muted-foreground mb-6">
            برای شروع خرید، آگهی‌ها را مرور کنید.
          </p>
          <Button asChild className="rounded-sm cursor-pointer">
            <Link href="/listings">مشاهده آگهی‌ها</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="bg-card border border-border rounded-sm shadow-sm overflow-hidden">
            {items.map((item, index) => {
              const price =
                Number(item.variant?.finalPrice) > 0
                  ? Number(item.variant?.finalPrice)
                  : Number(item.variant?.price) || 0;
              const itemTotal = price * item.quantity;
              const stock = item.variant?.stock ?? 0;
              const variantSpecs = item.variant?.specs
                ? Object.values(item.variant.specs).filter(Boolean).join(" / ")
                : "";

              return (
                <div
                  key={item.id}
                  className={`p-4 flex items-center gap-4 ${index !== items.length - 1 ? "border-b border-border" : ""}`}
                >
                  <div className="w-20 h-20 rounded-sm bg-muted overflow-hidden shrink-0 relative">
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
                        sizes="80px"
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
                    {item.variant?.colorHex && (
                      <div className="flex items-center gap-1 mt-1">
                        <span
                          className="w-4 h-4 rounded-full border border-border"
                          style={{ backgroundColor: item.variant.colorHex }}
                        />
                        <span className="text-xs text-muted-foreground">رنگ انتخابی</span>
                      </div>
                    )}
                    <p className="text-sm font-bold text-primary mt-1">{formatToman(price)}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                      disabled={updateMutation.isPending}
                      className="w-8 h-8 flex items-center justify-center rounded-sm border border-border text-muted-foreground hover:bg-muted cursor-pointer disabled:opacity-50"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-foreground">
                      {item.quantity.toLocaleString("fa-IR")}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                      disabled={updateMutation.isPending || item.quantity >= stock}
                      className="w-8 h-8 flex items-center justify-center rounded-sm border border-border text-muted-foreground hover:bg-muted cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="text-left shrink-0 w-24">
                    <p className="text-sm font-black text-foreground">{formatToman(itemTotal)}</p>
                  </div>

                  <button
                    onClick={() => setRemoveTargetId(item.id)}
                    className="p-2 text-destructive hover:bg-destructive/10 rounded-sm cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="bg-card border border-border rounded-sm shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <span className="text-sm text-muted-foreground">موجودی کیف پول:</span>
              <span
                className={`text-sm font-bold ${hasEnoughBalance ? "text-foreground" : "text-destructive"}`}
              >
                {formatToman(walletBalance)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-foreground">مجموع قابل پرداخت:</span>
              <span className="text-xl font-black text-primary">{formatToman(totalAmount)}</span>
            </div>

            {!hasEnoughBalance && (
              <div className="bg-destructive/5 border border-destructive/20 rounded-sm p-3 text-sm text-destructive text-center">
                موجودی کیف پول کافی نیست.{" "}
                <Link href="/dashboard/wallet" className="font-bold underline cursor-pointer">
                  شارژ کیف پول
                </Link>
              </div>
            )}

            <Button
              onClick={() => setShowCheckout(true)}
              disabled={!hasEnoughBalance}
              className="w-full h-12 text-base font-bold cursor-pointer rounded-sm"
            >
              <CreditCard className="h-5 w-5 ml-2" />
              پرداخت و ثبت سفارش
            </Button>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={!!removeTargetId}
        onClose={() => setRemoveTargetId(null)}
        onConfirm={handleRemoveConfirm}
        title="حذف از سبد"
        message="آیا از حذف این آیتم از سبد خرید مطمئن هستید؟"
        isLoading={removeMutation.isPending}
      />

      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCheckout(false)}
          />

          <div className="relative bg-card rounded-sm shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-border">
            <div className="flex items-center justify-between p-4 border-b border-border shrink-0">
              <h2 className="text-lg font-bold text-foreground">تایید سفارش</h2>
              <button
                onClick={() => setShowCheckout(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                  <Package className="h-4 w-4 text-primary" />
                  کالاهای سفارش ({itemCount.toLocaleString("fa-IR")} آیتم)
                </h3>
                <div className="bg-muted/40 rounded-sm p-3 space-y-2 max-h-40 overflow-y-auto">
                  {items.map((item) => {
                    const price =
                      Number(item.variant?.finalPrice) > 0
                        ? Number(item.variant?.finalPrice)
                        : Number(item.variant?.price) || 0;
                    const itemTotal = price * item.quantity;
                    const variantSpecs = item.variant?.specs
                      ? Object.values(item.variant.specs).filter(Boolean).join(" / ")
                      : "";

                    return (
                      <div key={item.id} className="flex items-center gap-2 text-xs">
                        <div className="w-10 h-10 rounded-sm bg-muted overflow-hidden shrink-0 relative">
                          {item.listing?.thumbnail && (
                            <Image
                              src={
                                item.listing.thumbnail.startsWith("http")
                                  ? item.listing.thumbnail
                                  : `http://localhost:5000${item.listing.thumbnail}`
                              }
                              alt=""
                              fill
                              className="object-cover"
                              sizes="40px"
                              unoptimized
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-foreground truncate">
                            {item.listing?.title}
                          </p>
                          {variantSpecs && <p className="text-muted-foreground">{variantSpecs}</p>}
                        </div>
                        <span className="text-muted-foreground shrink-0">
                          {item.quantity.toLocaleString("fa-IR")} عدد
                        </span>
                        <span className="font-bold text-foreground shrink-0 w-20 text-left">
                          {formatToman(itemTotal)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-muted/40 rounded-sm p-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">موجودی کیف پول:</span>
                  <span className="font-bold text-foreground">{formatToman(walletBalance)}</span>
                </div>
                <div className="flex justify-between text-base pt-2 border-t border-border">
                  <span className="font-bold text-foreground">مجموع:</span>
                  <span className="font-black text-primary">{formatToman(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">موجودی پس از خرید:</span>
                  <span className="font-bold text-foreground">
                    {formatToman(walletBalance - totalAmount)}
                  </span>
                </div>
              </div>

              <div>
                <Label className="text-foreground text-sm flex items-center gap-1">
                  <Phone className="h-4 w-4 text-primary" />
                  شماره تماس *
                </Label>
                <Input
                  type="tel"
                  dir="ltr"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="09123456789"
                  className="mt-1.5 h-11 bg-muted/40 border-input text-foreground rounded-sm"
                />
              </div>

              <div>
                <Label className="text-foreground text-sm flex items-center gap-1 mb-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  آدرس ارسال (روی نقشه کلیک کنید یا دستی وارد کنید) *
                </Label>

                <div className="h-48 w-full rounded-sm overflow-hidden border border-border relative mb-2">
                  <CheckoutMap
                    position={mapPosition}
                    setPosition={handleMapSelect}
                    cityCenter={null}
                    cityName=""
                    hideSearch
                  />
                </div>

                {persianAddress && (
                  <div className="bg-primary/5 border border-primary/20 rounded-sm p-2 mb-2">
                    <p className="text-sm text-foreground">{persianAddress}</p>
                    {mapPosition && (
                      <p className="text-[10px] text-muted-foreground mt-1" dir="ltr">
                        {mapPosition.lat.toFixed(4)}, {mapPosition.lng.toFixed(4)}
                      </p>
                    )}
                  </div>
                )}

                <Textarea
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="آدرس کامل خود را وارد کنید یا روی نقشه کلیک کنید..."
                  className="bg-muted/40 border-input text-foreground rounded-sm min-h-16"
                  rows={2}
                />
              </div>

              <div>
                <Label className="text-foreground text-sm">یادداشت (اختیاری)</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="هر توضیحاتی که لازم دارید..."
                  className="mt-1.5 bg-muted/40 border-input text-foreground rounded-sm min-h-16"
                  rows={2}
                />
              </div>
            </div>

            <div className="shrink-0 flex gap-3 p-4 border-t border-border">
              <Button
                variant="outline"
                className="flex-1 cursor-pointer rounded-sm"
                onClick={() => setShowCheckout(false)}
              >
                انصراف
              </Button>
              <Button
                className="flex-1 cursor-pointer rounded-sm"
                disabled={
                  checkoutMutation.isPending || !phoneNumber.trim() || !shippingAddress.trim()
                }
                onClick={handleCheckout}
              >
                {checkoutMutation.isPending && <Loader2 className="animate-spin ml-2" />}
                تایید و پرداخت
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
