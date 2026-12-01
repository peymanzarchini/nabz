import Link from "next/link";
import { Home, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center max-w-md w-full bg-card p-8 sm:p-12 rounded-sm shadow-sm border border-border animate-slide-up">
        <div className="flex justify-center mb-8">
          <Logo width={80} height={80} />
        </div>

        <div className="relative inline-block mb-6">
          <h1 className="text-7xl sm:text-8xl font-black bg-linear-to-l from-primary to-secondary-foreground bg-clip-text text-transparent">
            ۴۰۴
          </h1>
          <div className="absolute -top-2 -right-4 bg-destructive text-destructive-foreground text-xs font-bold px-3 py-1 rounded-sm flex items-center gap-1 transform rotate-12 animate-pulse-slow shadow-lg">
            <SearchX className="h-3.5 w-3.5" />
            یافت نشد
          </div>
        </div>

        <h2 className="text-xl font-bold text-foreground mb-3">صفحه مورد نظر پیدا نشد!</h2>
        <p className="text-sm text-muted-foreground leading-7 mb-8">
          ممکن است آدرس را اشتباه وارد کرده باشید یا این صفحه دیگر وجود نداشته باشد. نگران نباشید،
          بیایید شما را به مسیر درست هدایت کنیم.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button size="lg" className="w-full sm:w-40 cursor-pointer rounded-sm">
              <Home className="h-4 w-4 ml-2" />
              بازگشت به خانه
            </Button>
          </Link>
          <Link href="/listings">
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-40 cursor-pointer rounded-sm"
            >
              مشاهده آگهی‌ها
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
