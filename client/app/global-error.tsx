"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fa-IR" dir="rtl">
      <body
        className="min-h-screen flex flex-col bg-background"
        style={{ fontFamily: "sans-serif" }}
      >
        <div className="flex-1 flex items-center justify-center py-20 px-4">
          <div className="text-center max-w-md w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm shadow-sm p-8">
            <div className="flex justify-center mb-4">
              <AlertCircle className="h-16 w-16 text-red-500" />
            </div>
            <h2 className="text-lg font-bold text-zinc-800 dark:text-white mb-2">
              خطای سرور (500)
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              متأسفانه خطایی در سرور رخ داده است. لطفاً چند لحظه بعد دوباره تلاش کنید.
            </p>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 text-white rounded-sm font-medium cursor-pointer hover:bg-violet-700 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              تلاش مجدد
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
