"use client";

import { PackageSearch, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title?: string;
  message?: string;
  icon?: "not-found" | "error";
  onRetry?: () => void;
}

export default function ErrorState({
  title = "خطایی رخ داده است",
  message = "لطفاً کمی بعد دوباره تلاش کنید.",
  icon = "error",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex-1 flex items-center justify-center py-20 px-4">
      <div className="text-center max-w-md w-full bg-card border border-border rounded-sm shadow-sm p-8">
        <div className="flex justify-center mb-4">
          {icon === "not-found" ? (
            <PackageSearch className="h-16 w-16 text-muted-foreground/50" />
          ) : (
            <AlertCircle className="h-16 w-16 text-destructive" />
          )}
        </div>
        <h2 className="text-lg font-bold text-foreground mb-2">{title}</h2>
        <p className="text-sm text-muted-foreground">{message}</p>
        {onRetry && (
          <Button onClick={onRetry} variant="outline" className="mt-6 rounded-sm cursor-pointer">
            <RefreshCw className="h-4 w-4 ml-2" />
            تلاش مجدد
          </Button>
        )}
      </div>
    </div>
  );
}
