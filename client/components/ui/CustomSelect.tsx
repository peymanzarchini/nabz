"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
  size?: "default" | "sm";
}

const CustomSelect = ({
  value,
  onChange,
  options,
  placeholder = "انتخاب کنید...",
  className,
  size = "default",
}: CustomSelectProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const ref = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const heightClass = size === "sm" ? "h-10" : "h-11 mt-1.5";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          `${heightClass} w-full rounded-sm border border-input bg-muted/40 px-3 text-foreground flex items-center justify-between cursor-pointer focus:border-primary focus:ring-1 focus:ring-primary/50 transition-colors`,
          className,
        )}
      >
        <span className={cn("text-sm", !selectedOption && "text-muted-foreground/60")}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform shrink-0",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-popover border border-border rounded-sm shadow-lg max-h-60 overflow-y-auto animate-slide-up">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2.5 text-sm cursor-pointer transition-colors text-right",
                opt.value === value
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-foreground hover:bg-muted",
              )}
            >
              <span>{opt.label}</span>
              {opt.value === value && <Check className="h-4 w-4 text-primary shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
