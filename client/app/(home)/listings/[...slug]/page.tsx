"use client";

import { use, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, Star, BadgeCheck, ShieldCheck, MessageCircle, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useListingDetails } from "@/modules/home/hooks/useListings";
import { ListingVariant } from "@/modules/home/types";
import ListingGallery from "@/modules/home/components/listings/ListingGallery";
import ListingSpecs from "@/modules/home/components/listings/ListingSpecs";
import ListingVariants from "@/modules/home/components/listings/ListingVariants";
import ReviewsSection from "@/modules/home/components/ReviewsSection";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import { AxiosError } from "axios";
import { useAuth } from "@/lib/providers/AuthProvider";
import { getLoginRedirectUrl } from "@/utils/redirect";
import ErrorState from "@/components/ui/ErrorState";
import { useAddToCart } from "@/modules/panel/hooks/useCart";

const ListingMap = dynamic(() => import("@/modules/home/components/listings/ListingMap"), {
  ssr: false,
  loading: () => <div className="h-75 bg-muted/40 rounded-sm animate-pulse" />,
});

const RatingStars = ({ rating }: { rating: number }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= Math.round(rating) ? "text-amber-400 fill-current" : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
};

const ListingDetailsPage = ({ params }: { params: Promise<{ slug: string[] }> }) => {
  const { slug } = use(params);
  const productSlug = slug[slug.length - 1];
  const { data: listing, isLoading, isError } = useListingDetails(productSlug);
  const [selectedVariant, setSelectedVariant] = useState<ListingVariant | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [showContact, setShowContact] = useState<boolean>(false);
  const addToCartMutation = useAddToCart();
  const router = useRouter();
  const { user } = useAuth();

  const handleAddToCart = () => {
    if (!user) {
      toast.info("برای خرید، ابتدا وارد شوید.");
      router.push(getLoginRedirectUrl());
      return;
    }

    const variant = activeVariant || listing?.variants?.[0];
    if (!variant) {
      toast.error("واریانتی برای خرید وجود ندارد.");
      return;
    }

    if (variant.stock === 0) {
      toast.error("این کالا ناموجود است.");
      return;
    }

    addToCartMutation.mutate({
      listingId: listing!.id,
      variantId: variant.id,
      quantity: 1,
    });
  };

  const isOwner = user && listing?.userId === user.id;

  if (isLoading) {
    return (
      <div className="min-h-screen pt-28 pb-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card rounded-sm h-100 animate-pulse border border-border" />
            <div className="bg-card rounded-sm h-50 animate-pulse border border-border" />
          </div>
          <div className="space-y-6">
            <div className="bg-card rounded-sm h-75 animate-pulse border border-border" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="pt-28">
        <ErrorState
          title="آگهی یافت نشد"
          message="ممکن است آگهی حذف شده باشد یا لینک اشتباه باشد."
          icon="not-found"
        />
      </div>
    );
  }

  const activeVariant = selectedVariant || (listing.variants?.[0] ?? null);

  const handleVariantChange = (variant: ListingVariant) => {
    setSelectedVariant(variant);
    if (variant.imageUrl && listing.images) {
      const idx = listing.images.indexOf(variant.imageUrl);
      if (idx !== -1) setActiveImageIndex(idx);
    }
  };

  const handleGallerySelect = (index: number, imageUrl: string) => {
    setActiveImageIndex(index);
    if (listing.variants && listing.variants.length > 0) {
      const matched = listing.variants.find((v) => v.imageUrl === imageUrl);
      if (matched) {
        setSelectedVariant(matched);
      }
    }
  };

  const handleStartChat = async () => {
    if (!user) {
      toast.info("برای شروع گفتگو، ابتدا وارد حساب کاربری خود شوید.");
      router.push(getLoginRedirectUrl());
      return;
    }

    try {
      await api.post("/marketplace/conversations", {
        listingId: listing.id,
        message: "سلام، برای این آگهی علاقه‌مند هستم.",
      });
      toast.success("گفتگو شروع شد.");
      router.push("/dashboard/messages");
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 409) {
        router.push("/dashboard/messages");
      } else {
        toast.error(getApiErrorMessage(error));
      }
    }
  };

  const currentPriceInfo = (() => {
    if (activeVariant) {
      const hasDiscount =
        activeVariant.discountPercentage > 0 &&
        (!activeVariant.discountExpiry || new Date(activeVariant.discountExpiry) > new Date());
      const finalPrice =
        hasDiscount && Number(activeVariant.finalPrice) > 0
          ? Number(activeVariant.finalPrice)
          : Number(activeVariant.price);
      return {
        finalPrice,
        originalPrice: Number(activeVariant.price),
        discount: hasDiscount ? activeVariant.discountPercentage : 0,
      };
    }

    return {
      finalPrice: Number(listing.minPrice),
      originalPrice: Number(listing.minPrice),
      discount: 0,
    };
  })();

  const isFree = currentPriceInfo.finalPrice === 0;
  const isNew = listing.condition === "new";
  const hasVariants = listing.variants && listing.variants.length > 0;
  const locationText = [listing.city?.name, listing.district?.name].filter(Boolean).join("، ");
  const lat = Number(listing.latitude);
  const lng = Number(listing.longitude);

  return (
    <div className="min-h-screen pt-28 pb-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <ListingGallery
              images={listing.images}
              title={listing.title}
              activeIndex={activeImageIndex}
              onImageSelect={handleGallerySelect}
            />
            <div className="bg-card border border-border rounded-sm p-6 shadow-sm">
              <h2 className="text-lg font-bold text-foreground mb-4">توضیحات</h2>
              <p className="text-sm text-muted-foreground leading-7 whitespace-pre-line">
                {listing.description}
              </p>
            </div>
            <ListingSpecs specs={listing.specs} specsSchema={listing.category?.specsSchema} />
            {!Number.isNaN(lat) && !Number.isNaN(lng) && lat !== 0 && lng !== 0 && (
              <ListingMap lat={lat} lng={lng} cityName={listing.city?.name || ""} />
            )}
            <ReviewsSection listingId={listing.id} />
          </div>

          <div className="space-y-6 lg:col-span-3">
            <div className="bg-card border border-border rounded-sm p-6 shadow-sm sticky top-28">
              <div className="mb-4">
                <h1 className="text-xl font-black text-foreground mb-2 leading-8">
                  {listing.title}
                </h1>
                {listing.reviewCount > 0 ? (
                  <div className="flex items-center gap-2">
                    <RatingStars rating={listing.averageRating} />
                    <span className="text-xs text-muted-foreground">
                      ({listing.averageRating.toFixed(1)}) از {listing.reviewCount} نظر
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <RatingStars rating={0} />
                    <span className="text-xs text-muted-foreground">هنوز نظری ثبت نشده است</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0 text-muted-foreground/60" />
                  <span>{locationText || "نامشخص"}</span>
                </div>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-sm ${
                    isNew ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isNew ? "نو" : "دست دوم"}
                </span>
              </div>

              {hasVariants && listing.variants && (
                <div className="mb-6 pb-6 border-b border-border">
                  <ListingVariants
                    variants={listing.variants}
                    specsSchema={listing.category?.specsSchema || null}
                    selectedVariant={activeVariant}
                    onVariantChange={handleVariantChange}
                  />
                </div>
              )}

              <div className="bg-muted/40 rounded-sm p-4 mb-6">
                {isFree ? (
                  <div className="flex items-end gap-1">
                    <span className="text-2xl font-black text-primary">توافقی</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-end gap-1">
                    {currentPriceInfo.discount > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground line-through">
                          {currentPriceInfo.originalPrice.toLocaleString("fa-IR")}
                        </span>
                        <span className="bg-destructive text-destructive-foreground text-xs font-bold px-2 py-0.5 rounded-sm">
                          {currentPriceInfo.discount}% تخفیف
                        </span>
                      </div>
                    )}

                    <div className="flex items-end gap-1">
                      <span
                        className={`text-2xl font-black ${
                          currentPriceInfo.discount > 0 ? "text-destructive" : "text-foreground"
                        }`}
                      >
                        {currentPriceInfo.finalPrice.toLocaleString("fa-IR")}
                      </span>
                      <span className="text-xs font-normal text-muted-foreground mb-1.5">
                        تومان
                      </span>
                    </div>
                  </div>
                )}

                {activeVariant && (
                  <p className="text-xs text-muted-foreground mt-1">
                    موجودی: {activeVariant.stock > 0 ? `${activeVariant.stock} عدد` : "ناموجود"}
                  </p>
                )}
              </div>

              <Button
                size="lg"
                className="w-full h-12 text-base mb-3 shadow-md transition-all hover:scale-[1.02] cursor-pointer rounded-sm"
                disabled={activeVariant?.stock === 0}
                onClick={handleStartChat}
              >
                <MessageCircle className="h-5 w-5 ml-2" />
                شروع گفتگو با فروشنده
              </Button>

              {!isOwner ? (
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full h-12 text-base mb-3 cursor-pointer rounded-sm"
                  disabled={addToCartMutation.isPending || activeVariant?.stock === 0}
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="h-5 w-5 ml-2" />
                  افزودن به سبد
                </Button>
              ) : (
                <div className="w-full p-3 bg-muted/40 rounded-sm text-center text-sm text-muted-foreground mb-3">
                  این آگهی متعلق به شماست و قابل خرید نیست.
                </div>
              )}

              <Button
                variant="outline"
                size="lg"
                className="w-full h-12 text-base cursor-pointer rounded-sm"
                onClick={() => setShowContact(!showContact)}
              >
                {showContact ? (
                  <span dir="ltr" className="font-bold tracking-wider">
                    {listing.user.phoneNumber}
                  </span>
                ) : (
                  "اطلاعات تماس"
                )}
              </Button>
            </div>

            {listing.user && (
              <div className="bg-card border border-border rounded-sm p-6 shadow-sm">
                <h3 className="text-sm font-bold text-muted-foreground mb-4">اطلاعات فروشنده</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shrink-0">
                    {listing.user.firstName.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-foreground flex items-center gap-1">
                      {listing.user.firstName} {listing.user.lastName}
                      <BadgeCheck className="h-4 w-4 text-primary" />
                    </span>
                    <span className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      کاربر تایید شده نبض
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetailsPage;
