"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="pt-28 flex-1 flex items-center justify-center">
        <div className="text-center max-w-md w-full bg-card border border-border rounded-sm shadow-sm p-8">
          <div className="flex justify-center mb-4">
            <AlertCircle className="h-16 w-16 text-destructive" />
          </div>
          <h2 className="text-lg font-bold text-foreground mb-2">خطای غیرمنتظره</h2>
          <p className="text-sm text-muted-foreground mb-6">
            خطایی رخ داد. لطفاً دوباره تلاش کنید.
          </p>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-sm font-medium cursor-pointer hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            تلاش مجدد
          </button>
        </div>
      </div>
    </div>
  );
}
