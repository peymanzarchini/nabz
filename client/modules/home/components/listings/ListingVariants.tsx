"use client";

import { useMemo } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingVariant, SpecsSchema } from "../../types";

interface ListingVariantsProps {
  variants: ListingVariant[];
  specsSchema: SpecsSchema | null;
  selectedVariant: ListingVariant | null;
  onVariantChange: (variant: ListingVariant) => void;
}

const isColorKey = (key: string, label?: string) =>
  key.toLowerCase().includes("color") || (label ? label.includes("رنگ") : false);

const ListingVariants = ({
  variants,
  specsSchema,
  selectedVariant,
  onVariantChange,
}: ListingVariantsProps) => {
  const variantKeys = useMemo(() => {
    const keys = new Set<string>();
    if (specsSchema) {
      Object.entries(specsSchema).forEach(([key, schema]) => {
        if (schema && typeof schema === "object" && schema.isVariant) {
          keys.add(key);
        }
      });
    }
    variants.forEach((v) => {
      if (v.specs) {
        Object.keys(v.specs).forEach((k) => {
          if (v.specs[k]) keys.add(k);
        });
      }
    });
    return Array.from(keys);
  }, [variants, specsSchema]);

  const activeVariant = selectedVariant || variants[0];
  const selectedSpecs = activeVariant?.specs || {};

  const handleSelect = (key: string, value: string) => {
    const newSpecs = { ...selectedSpecs, [key]: value };

    let matchedVariant = variants.find((v) =>
      Object.entries(newSpecs).every(([k, val]) => !val || v.specs?.[k] === val),
    );

    if (!matchedVariant) {
      matchedVariant = variants.find((v) => v.specs?.[key] === value);
    }

    if (matchedVariant) {
      onVariantChange(matchedVariant);
    }
  };

  if (variants.length === 0 || variantKeys.length === 0) return null;

  return (
    <div className="space-y-4">
      {variantKeys.map((key) => {
        const schema = specsSchema?.[key];
        const label = schema?.label || (isColorKey(key) ? "رنگ" : key);
        const isColor = isColorKey(key, schema?.label);

        const availableOptions = Array.from(
          new Set(variants.map((v) => v.specs?.[key]).filter(Boolean)),
        );

        if (availableOptions.length === 0) return null;

        return (
          <div key={key}>
            <label className="text-sm font-medium text-foreground mb-2.5 block">
              {label}: <span className="text-primary font-bold">{selectedSpecs[key] || "-"}</span>
            </label>

            <div className="flex flex-wrap gap-2">
              {availableOptions.map((option) => {
                const isSelected = selectedSpecs[key] === option;
                const matchingForColor = isColor
                  ? variants.find((v) => v.specs?.[key] === option && v.colorHex)
                  : null;
                const colorHex = matchingForColor?.colorHex;

                if (isColor && colorHex) {
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleSelect(key, option)}
                      className={`flex items-center gap-2 h-10 px-3 rounded-full border text-sm font-medium transition-all cursor-pointer ${
                        isSelected
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20 text-foreground"
                          : "border-border bg-background hover:border-muted-foreground/50 text-muted-foreground"
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-black/15 flex items-center justify-center shrink-0"
                        style={{ backgroundColor: colorHex }}
                      >
                        {isSelected && (
                          <Check className="w-3 h-3 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]" />
                        )}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                }

                return (
                  <Button
                    key={option}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    className="h-10 px-4 cursor-pointer rounded-sm"
                    onClick={() => handleSelect(key, option)}
                  >
                    {option}
                  </Button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ListingVariants;
