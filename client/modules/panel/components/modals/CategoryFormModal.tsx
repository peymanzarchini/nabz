/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, X, PlusCircle, Trash2, Check } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GetCategory, SpecsSchema } from "@/modules/home/types";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import IconPicker from "@/components/ui/IconPicker";
import CustomSelect from "@/components/ui/CustomSelect";
import { generateEnglishSlug } from "@/utils/formatNumber";

interface Props {
  category: GetCategory | null;
  parentCategories: { id: string; name: string }[];
  onClose: () => void;
  onSuccess: () => void;
}

interface FormValues {
  name: string;
  slug: string;
  parentId: string | null;
  icon: string | null;
  status: string;
}

interface UiSpecField {
  key: string;
  label: string;
  type: "string" | "number" | "dropdown" | "boolean";
  options: string;
  required: boolean;
  isVariant: boolean;
}

const CategoryFormModal = ({ category, parentCategories, onClose, onSuccess }: Props) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [specFields, setSpecFields] = useState<UiSpecField[]>([]);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [specsMode, setSpecsMode] = useState<"none" | "custom" | "inherit">("none");
  const [inheritFromId, setInheritFromId] = useState("");

  const { register, handleSubmit, reset, setValue, control } = useForm<FormValues>({
    defaultValues: { name: "", slug: "", parentId: null, icon: null, status: "draft" },
  });

  const iconValue = useWatch({ control, name: "icon" });
  const parentIdValue = useWatch({ control, name: "parentId" });
  const statusValue = useWatch({ control, name: "status" });

  useEffect(() => {
    if (category) {
      reset({
        name: category.name,
        slug: category.slug,
        parentId: category.parentId,
        icon: category.icon,
        status: category.status || "draft",
      });
      setSlugManuallyEdited(true);

      if (
        category.specsSchema &&
        typeof category.specsSchema === "object" &&
        "inheritFrom" in category.specsSchema
      ) {
        setSpecsMode("inherit");
        setInheritFromId((category.specsSchema as { inheritFrom: string }).inheritFrom);
        setSpecFields([]);
      } else if (
        category.specsSchema &&
        typeof category.specsSchema === "object" &&
        Object.keys(category.specsSchema).length > 0
      ) {
        setSpecsMode("custom");
        const schema = category.specsSchema as SpecsSchema;
        setSpecFields(
          Object.entries(schema).map(([key, val]) => ({
            key,
            label: val.label,
            type: val.type,
            options: val.options ? val.options.join(", ") : "",
            required: val.required || false,
            isVariant: val.isVariant || false,
          })),
        );
      } else {
        setSpecsMode("none");
        setSpecFields([]);
      }
    } else {
      reset({ name: "", slug: "", parentId: null, icon: null, status: "draft" });
      setSlugManuallyEdited(false);
      setSpecsMode("none");
      setSpecFields([]);
      setInheritFromId("");
    }
  }, [category, reset]);

  const addSpecField = () => {
    setSpecFields([
      { key: "", label: "", type: "string", options: "", required: false, isVariant: false },
      ...specFields,
    ]);
  };

  const removeSpecField = (index: number) => {
    setSpecFields(specFields.filter((_, i) => i !== index));
  };

  const updateSpecField = (index: number, field: keyof UiSpecField, value: string | boolean) => {
    setSpecFields(specFields.map((f, i) => (i === index ? { ...f, [field]: value } : f)));
  };

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    try {
      let specsSchemaValue: Record<string, unknown> | null = null;

      if (specsMode === "custom" && specFields.length > 0) {
        specsSchemaValue = {};
        for (const field of specFields) {
          if (!field.key || !field.label) {
            toast.error("کلید و عنوان تمام فیلدها الزامی است.");
            setIsSubmitting(false);
            return;
          }
          (specsSchemaValue as Record<string, unknown>)[field.key] = {
            label: field.label,
            type: field.type,
            options:
              field.type === "dropdown"
                ? field.options
                    .split(",")
                    .map((o) => o.trim())
                    .filter(Boolean)
                : undefined,
            required: field.required,
            isVariant: field.isVariant,
          };
        }
      } else if (specsMode === "inherit" && inheritFromId) {
        specsSchemaValue = { inheritFrom: inheritFromId };
      }

      const payload = {
        name: data.name,
        slug: data.slug,
        parentId: data.parentId || null,
        icon: data.icon || null,
        status: data.status,
        specsSchema: specsSchemaValue,
        hasSpecs: specsMode !== "none",
      };

      if (category) {
        await api.patch(`/marketplace/categories/${category.id}`, payload);
        toast.success("دسته‌بندی ویرایش شد.");
      } else {
        await api.post("/marketplace/categories", payload);
        toast.success("دسته‌بندی ایجاد شد.");
      }

      onSuccess();
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "mt-1.5 h-11 bg-muted/40 border-input text-foreground focus:border-primary focus:ring-primary/50 rounded-sm placeholder:text-muted-foreground/60";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-sm shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col border border-border">
        <div className="flex items-center justify-between p-6 border-b border-border shrink-0">
          <h2 className="text-xl font-bold text-foreground">
            {category ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی جدید"}
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground">نام دسته‌بندی *</Label>
                <Input
                  {...register("name", {
                    required: "نام الزامی است",
                    onChange: (e) => {
                      if (!slugManuallyEdited)
                        setValue("slug", generateEnglishSlug(e.target.value));
                    },
                  })}
                  className={inputClass}
                />
              </div>
              <div>
                <Label className="text-foreground">اسلاگ (انگلیسی) *</Label>
                <Input
                  {...register("slug", {
                    required: "اسلاگ الزامی است",
                    onChange: () => setSlugManuallyEdited(true),
                  })}
                  className={inputClass}
                  dir="ltr"
                />
              </div>
              <div>
                <Label className="text-foreground">دسته والد</Label>
                <CustomSelect
                  value={parentIdValue || ""}
                  onChange={(val) => setValue("parentId", val || null)}
                  options={[
                    { value: "", label: "دسته اصلی" },
                    ...parentCategories.map((c) => ({ value: c.id, label: c.name })),
                  ]}
                  placeholder="دسته اصلی"
                />
              </div>
              <div>
                <Label className="text-foreground">آیکون</Label>
                <IconPicker value={iconValue} onChange={(val) => setValue("icon", val)} />
              </div>
              <div>
                <Label className="text-foreground">وضعیت *</Label>
                <CustomSelect
                  value={statusValue || "draft"}
                  onChange={(val) => setValue("status", val)}
                  options={[
                    { value: "draft", label: "پیش‌نویس (مخفی)" },
                    { value: "active", label: "فعال (نمایش در سایت)" },
                    { value: "archived", label: "بایگانی" },
                  ]}
                />
              </div>
            </div>

            <div className="border border-border rounded-sm p-4 space-y-4 bg-muted/20">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-md font-bold text-foreground">مشخصات کالا</h3>
                <div className="w-full sm:w-64">
                  <CustomSelect
                    value={specsMode}
                    onChange={(val) => {
                      setSpecsMode(val as "none" | "custom" | "inherit");
                      if (val !== "inherit") setInheritFromId("");
                    }}
                    options={[
                      { value: "none", label: "بدون مشخصات" },
                      { value: "custom", label: "تعریف اختصاصی" },
                      { value: "inherit", label: "ارث‌بری از دسته دیگر" },
                    ]}
                    placeholder="انتخاب حالت..."
                    size="sm"
                  />
                </div>
              </div>

              {specsMode === "inherit" && (
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">
                      دسته‌بندی مرجع
                    </Label>
                    <CustomSelect
                      value={inheritFromId}
                      onChange={setInheritFromId}
                      options={parentCategories
                        .filter((c) => c.id !== category?.id)
                        .map((c) => ({ value: c.id, label: c.name }))}
                      placeholder="انتخاب دسته مرجع..."
                      size="sm"
                    />
                  </div>
                  {inheritFromId && (
                    <div className="p-3 bg-primary/5 rounded-sm text-sm text-muted-foreground flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary shrink-0" />
                      مشخصات از دسته‌بندی انتخاب شده به ارث برده می‌شود.
                    </div>
                  )}
                </div>
              )}

              {specsMode === "custom" && (
                <>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={addSpecField}
                      className="rounded-sm cursor-pointer"
                    >
                      <PlusCircle className="h-4 w-4 ml-2" /> افزودن فیلد
                    </Button>
                  </div>
                  {specFields.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-4">
                      فیلدی اضافه نشده است.
                    </p>
                  )}
                  {specFields.map((field, index) => (
                    <div
                      key={index}
                      className="bg-card border border-border p-4 rounded-sm space-y-3 relative"
                    >
                      <button
                        type="button"
                        onClick={() => removeSpecField(index)}
                        className="absolute top-3 left-3 text-destructive hover:bg-destructive/10 p-1 rounded-sm cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <div>
                          <Label className="text-xs text-muted-foreground">عنوان فارسی *</Label>
                          <Input
                            value={field.label}
                            onChange={(e) => updateSpecField(index, "label", e.target.value)}
                            className={inputClass + " h-10"}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">کلید انگلیسی *</Label>
                          <Input
                            value={field.key}
                            onChange={(e) =>
                              updateSpecField(
                                index,
                                "key",
                                e.target.value.replace(/\s+/g, "_").toLowerCase(),
                              )
                            }
                            className={inputClass + " h-10"}
                            dir="ltr"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">نوع فیلد</Label>
                          <CustomSelect
                            value={field.type}
                            onChange={(val) => updateSpecField(index, "type", val)}
                            options={[
                              { value: "string", label: "متن کوتاه" },
                              { value: "number", label: "عدد" },
                              { value: "dropdown", label: "لیست کشویی" },
                              { value: "boolean", label: "بله/خیر" },
                            ]}
                            placeholder="..."
                            size="sm"
                          />
                        </div>
                        {field.type === "dropdown" && (
                          <div>
                            <Label className="text-xs text-muted-foreground">
                              گزینه‌ها (با کاما)
                            </Label>
                            <Input
                              value={field.options}
                              onChange={(e) => updateSpecField(index, "options", e.target.value)}
                              className={inputClass + " h-10"}
                              placeholder="قرمز, آبی"
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-6 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground">
                          <input
                            type="checkbox"
                            checked={field.required}
                            onChange={(e) => updateSpecField(index, "required", e.target.checked)}
                            className="accent-primary w-4 h-4 cursor-pointer"
                          />{" "}
                          اجباری
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground">
                          <input
                            type="checkbox"
                            checked={field.isVariant}
                            onChange={(e) => updateSpecField(index, "isVariant", e.target.checked)}
                            className="accent-primary w-4 h-4 cursor-pointer"
                          />{" "}
                          واریانت
                        </label>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {specsMode === "none" && (
                <p className="text-center text-sm text-muted-foreground py-4">
                  این دسته مشخصات اختصاصی ندارد.
                </p>
              )}
            </div>
          </div>

          <div className="shrink-0 flex justify-end gap-3 p-4 border-t border-border bg-card">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="cursor-pointer py-4 rounded-sm"
            >
              انصراف
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-sm py-4"
            >
              {isSubmitting && <Loader2 className="animate-spin ml-2" />}
              ذخیره دسته‌بندی
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryFormModal;
