"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, MapPin } from "lucide-react";
import dynamic from "next/dynamic";

import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import BasicInfoForm from "@/modules/panel/components/forms/BasicInfoForm";
import CategoryLocationForm from "@/modules/panel/components/forms/CategoryLocationForm";
import ImagesForm from "@/modules/panel/components/forms/ImagesForm";
import SpecsForm from "@/modules/panel/components/forms/SpecsForm";
import VariantsForm from "@/modules/panel/components/forms/VariantsForm";
import { FormValues } from "@/modules/panel/types";
import { useListingForm } from "@/modules/panel/hooks/useListingForm";

const LocationMap = dynamic(() => import("@/modules/panel/components/LocationMap"), {
  ssr: false,
  loading: () => <div className="h-72 w-full bg-muted/40 animate-pulse rounded-sm" />,
});

const CreateListingPage = () => {
  const router = useRouter();
  const form = useListingForm();

  const onSubmit = async (data: FormValues) => {
    if (!form.selectedCategoryId)
      return toast.error("لطفاً تا آخرین سطح دسته‌بندی را انتخاب کنید.");
    if (form.images.length === 0) return toast.error("حداقل یک تصویر الزامی است.");
    if (form.variants.length === 0) return toast.error("حداقل یک واریانت الزامی است.");

    const formData = new FormData();
    form.images.forEach((image) => formData.append("images", image));

    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("condition", data.condition);
    formData.append("isNegotiable", String(data.isNegotiable));
    formData.append("cityId", data.cityId);
    if (data.districtId) formData.append("districtId", data.districtId);
    if (form.position) {
      formData.append("latitude", String(form.position.lat));
      formData.append("longitude", String(form.position.lng));
    }
    formData.append("categoryId", form.selectedCategoryId);
    formData.append("thumbnailIndex", "0");
    formData.append("specs", JSON.stringify(form.specs));
    formData.append("variants", JSON.stringify(form.variants));

    try {
      await api.post("/marketplace/listings", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("آگهی ثبت شد و در انتظار تایید است.");
      router.push("/dashboard/listings");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-card border border-border rounded-sm shadow-sm max-h-[calc(100vh-8rem)] flex flex-col">
      <div className="shrink-0 p-6 sm:p-8 pb-4 border-b border-border">
        <h1 className="text-2xl font-black text-foreground">ثبت آگهی جدید</h1>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8">
          <BasicInfoForm
            register={form.register}
            errors={form.errors}
            isNegotiable={form.isNegotiable}
            setValue={form.setValue}
          />

          <CategoryLocationForm
            categories={form.categories}
            locations={form.locations}
            cat1={form.cat1}
            cat2={form.cat2}
            cat3={form.cat3}
            selectedCat1={form.selectedCat1}
            selectedCat2={form.selectedCat2}
            selectedCityId={form.selectedCityId}
            selectedDistrictId={form.selectedDistrictId}
            handleCatChange={form.handleCatChange}
            setValue={form.setValue}
          />

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-foreground border-b border-border pb-2">
              موقعیت دقیق روی نقشه
            </h2>
            <p className="text-sm text-muted-foreground">
              برای تعیین موقعیت دقیق، روی نقشه کلیک کنید.
            </p>
            <div className="h-72 w-full rounded-sm overflow-hidden border border-border z-0 relative">
              <LocationMap
                position={form.position}
                setPosition={form.setPosition}
                cityCenter={form.cityCenter}
                cityName={form.selectedCity?.name}
              />
            </div>
            {form.position && (
              <div className="flex items-center gap-2 text-sm text-primary">
                <MapPin className="h-4 w-4" />
                مختصات انتخاب شد: {form.position.lat.toFixed(4)}, {form.position.lng.toFixed(4)}
              </div>
            )}
          </section>

          <ImagesForm
            imagePreviews={form.imagePreviews}
            handleImageChange={form.handleImageChange}
            removeImage={form.removeNewImage}
          />

          {form.selectedCategoryId && Object.keys(form.generalSpecsSchema).length > 0 && (
            <SpecsForm
              generalSpecsSchema={form.generalSpecsSchema}
              specs={form.specs}
              handleSpecChange={form.handleSpecChange}
            />
          )}

          {form.selectedCategoryId && (
            <VariantsForm
              variantSpecsSchema={form.variantSpecsSchema}
              variants={form.variants}
              currentVariant={form.currentVariant}
              imagePreviews={form.imagePreviews}
              handleVariantSpecChange={form.handleVariantSpecChange}
              setCurrentVariant={form.setCurrentVariant}
              addVariant={form.addVariant}
              removeVariant={form.removeVariant}
            />
          )}
        </div>

        <div className="shrink-0 flex justify-end gap-3 p-4 border-t border-border bg-card">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
            className="rounded-sm cursor-pointer"
            disabled={form.isSubmitting}
          >
            انصراف
          </Button>
          <Button type="submit" disabled={form.isSubmitting} className="rounded-sm cursor-pointer">
            {form.isSubmitting && <Loader2 className="animate-spin ml-2" />}
            ثبت آگهی
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateListingPage;
