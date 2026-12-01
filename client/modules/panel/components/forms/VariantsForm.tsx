import { PlusCircle, Trash2, Check, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SpecsSchema, SpecFieldSchema, ListingVariant } from "@/modules/home/types";
import { formatPriceInput, numberToPersianWords, parsePriceInput } from "@/utils/formatNumber";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DateObject from "react-date-object";
import Image from "next/image";

interface Props {
  variantSpecsSchema: SpecsSchema;
  variants: ListingVariant[];
  currentVariant: ListingVariant;
  imagePreviews?: string[];
  existingImages?: string[];
  handleVariantSpecChange: (key: string, value: string) => void;
  setCurrentVariant: React.Dispatch<React.SetStateAction<ListingVariant>>;
  addVariant: () => void;
  removeVariant: (id: string) => void;
}

const isColorField = (key: string, label?: string) =>
  key.toLowerCase().includes("color") || (label ? label.includes("رنگ") : false);

const VariantsForm = ({
  variantSpecsSchema,
  variants,
  currentVariant,
  imagePreviews = [],
  existingImages = [],
  handleVariantSpecChange,
  setCurrentVariant,
  addVariant,
  removeVariant,
}: Props) => {
  const inputClass =
    "mt-1.5 h-10 bg-muted/40 border-input text-foreground focus:border-primary focus:ring-primary/50 rounded-sm placeholder:text-muted-foreground/60 text-sm";

  const hasColorInSchema = Object.entries(variantSpecsSchema).some(([k, s]) =>
    isColorField(k, s.label),
  );
  const colorKey =
    Object.entries(variantSpecsSchema).find(([k, s]) => isColorField(k, s.label))?.[0] || "color";

  const allImages = [
    ...existingImages.map((url) => ({ type: "existing" as const, src: url, index: null })),
    ...imagePreviews.map((url, idx) => ({ type: "new" as const, src: url, index: idx })),
  ];

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold text-foreground border-b border-border pb-2">
        واریانت‌ها، رنگ و قیمت‌ها
      </h2>

      {variants.length > 0 && (
        <div className="space-y-2 mb-4">
          {variants.map((v) => {
            const linkedPreview =
              typeof v.imageIndex === "number" ? imagePreviews[v.imageIndex] : v.imageUrl || null;

            return (
              <div
                key={v.id}
                className="flex items-center justify-between bg-muted/40 p-3 rounded-sm border border-border gap-3"
              >
                <div className="flex items-center gap-3 flex-wrap">
                  {linkedPreview && (
                    <Image
                      src={linkedPreview}
                      alt="variant"
                      className="w-9 h-9 rounded-sm object-cover border border-border"
                    />
                  )}
                  {v.colorHex && (
                    <span
                      className="w-5 h-5 rounded-full border border-border shrink-0"
                      style={{ backgroundColor: v.colorHex }}
                      title={v.colorHex}
                    />
                  )}
                  <span className="text-sm font-medium text-foreground">
                    {Object.values(v.specs).filter(Boolean).join(" / ") || "مدل اصلی"} -
                    <span className="text-primary font-bold mr-1">
                      {v.price.toLocaleString("fa-IR")} تومان
                    </span>
                    {v.discountPercentage > 0 && (
                      <span className="text-xs text-destructive mr-2">
                        (با {v.discountPercentage}% تخفیف تا{" "}
                        {v.discountExpiry
                          ? new Date(v.discountExpiry).toLocaleDateString("fa-IR")
                          : "نامشخص"}
                        )
                      </span>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeVariant(v.id)}
                  className="text-destructive hover:text-destructive/80 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="border border-border rounded-sm p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {Object.entries(variantSpecsSchema).map(([key, schema]: [string, SpecFieldSchema]) => {
            if (isColorField(key, schema.label)) return null;
            const listId = `variant-options-${key}`;

            return (
              <div key={key}>
                <Label className="text-xs text-muted-foreground">{schema.label}</Label>
                <Input
                  list={listId}
                  className={inputClass}
                  placeholder="انتخاب یا تایپ مقدار..."
                  value={(currentVariant.specs[key] as string) || ""}
                  onChange={(e) => handleVariantSpecChange(key, e.target.value)}
                />
                {schema.options && schema.options.length > 0 && (
                  <datalist id={listId}>
                    {schema.options.map((opt) => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
                )}
              </div>
            );
          })}

          <div className="md:col-span-2">
            <Label className="text-xs text-muted-foreground">نام رنگ و کد رنگ (داینامیک)</Label>
            <div className="flex items-center gap-2 mt-1.5">
              <input
                type="color"
                value={currentVariant.colorHex || "#000000"}
                onChange={(e) =>
                  setCurrentVariant((prev) => ({ ...prev, colorHex: e.target.value }))
                }
                className="h-10 w-12 p-1 rounded-sm border border-input bg-muted/40 cursor-pointer shrink-0"
                title="انتخاب کد رنگ"
              />
              <Input
                type="text"
                dir="ltr"
                className="h-10 w-28 bg-muted/40 border-input rounded-sm text-xs text-center font-mono"
                placeholder="#000000"
                value={currentVariant.colorHex || ""}
                onChange={(e) =>
                  setCurrentVariant((prev) => ({ ...prev, colorHex: e.target.value }))
                }
              />
              <Input
                list="color-presets"
                type="text"
                className="h-10 flex-1 bg-muted/40 border-input rounded-sm text-sm"
                placeholder="نام رنگ (مثلاً: آبی تیتانیوم)"
                value={currentVariant.specs[colorKey] || ""}
                onChange={(e) => handleVariantSpecChange(colorKey, e.target.value)}
              />
              {hasColorInSchema && variantSpecsSchema[colorKey]?.options && (
                <datalist id="color-presets">
                  {variantSpecsSchema[colorKey].options?.map((opt) => (
                    <option key={opt} value={opt} />
                  ))}
                </datalist>
              )}
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">قیمت پایه (تومان) *</Label>
            <Input
              type="text"
              inputMode="numeric"
              dir="ltr"
              className={inputClass + " text-left"}
              value={formatPriceInput(currentVariant.price)}
              onChange={(e) =>
                setCurrentVariant((prev) => ({ ...prev, price: parsePriceInput(e.target.value) }))
              }
            />
            {currentVariant.price > 0 && (
              <p className="text-xs text-primary mt-1 font-medium">
                {numberToPersianWords(currentVariant.price)} تومان
              </p>
            )}
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">موجودی *</Label>
            <Input
              type="number"
              className={inputClass}
              value={currentVariant.stock || ""}
              onChange={(e) =>
                setCurrentVariant((prev) => ({ ...prev, stock: Number(e.target.value) }))
              }
            />
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">درصد تخفیف (۰ تا ۱۰۰)</Label>
            <Input
              type="number"
              min={0}
              max={100}
              className={inputClass}
              value={currentVariant.discountPercentage || ""}
              onChange={(e) =>
                setCurrentVariant((prev) => ({
                  ...prev,
                  discountPercentage: Number(e.target.value),
                }))
              }
              placeholder="مثلا: 20"
            />
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">تاریخ پایان تخفیف</Label>
            <DatePicker
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              format="YYYY/MM/DD"
              value={currentVariant.discountExpiry ? new Date(currentVariant.discountExpiry) : ""}
              onChange={(dateObject: DateObject | null) => {
                if (dateObject) {
                  setCurrentVariant((prev) => ({
                    ...prev,
                    discountExpiry: dateObject.toDate().toISOString(),
                  }));
                } else {
                  setCurrentVariant((prev) => ({ ...prev, discountExpiry: null }));
                }
              }}
              inputClass="mt-1.5 h-10 w-full bg-muted/40 border border-input text-foreground focus:border-primary focus:ring-primary/50 rounded-sm text-sm px-3 cursor-pointer outline-none"
              containerClassName="w-full"
            />
          </div>
        </div>

        {allImages.length > 0 && (
          <div className="pt-2 border-t border-border">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5 mb-2">
              <ImageIcon className="h-3.5 w-3.5" />
              تصویر اختصاصی این رنگ/مدل (اختیاری)
            </Label>
            <div className="flex flex-wrap gap-2">
              {allImages.map((img, i) => {
                const isSelected =
                  img.type === "new"
                    ? currentVariant.imageIndex === img.index
                    : currentVariant.imageUrl === img.src;

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() =>
                      setCurrentVariant((prev) => ({
                        ...prev,
                        imageIndex: img.type === "new" ? (isSelected ? null : img.index) : null,
                        imageUrl: img.type === "existing" ? (isSelected ? null : img.src) : null,
                      }))
                    }
                    className={`relative w-14 h-14 rounded-sm overflow-hidden border-2 transition-all cursor-pointer ${
                      isSelected ? "border-primary ring-2 ring-primary/30" : "border-border"
                    }`}
                  >
                    <Image
                      src={img.src}
                      alt=""
                      className="w-full h-full object-cover"
                      width={200}
                      height={200}
                    />
                    {isSelected && (
                      <span className="absolute top-0.5 right-0.5 bg-primary text-primary-foreground rounded-full p-0.5">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addVariant}
          className="w-full rounded-sm cursor-pointer"
        >
          <PlusCircle className="h-4 w-4 ml-2" /> افزودن واریانت
        </Button>
      </div>
    </section>
  );
};

export default VariantsForm;
