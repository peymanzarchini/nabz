"use client";

import { useState } from "react";
import {
  Wallet as WalletIcon,
  ArrowDownCircle,
  ArrowUpCircle,
  Loader2,
  TrendingUp,
  TrendingDown,
  Plus,
  Minus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Pagination from "@/modules/home/components/Pagination";
import {
  useWalletBalance,
  useDeposit,
  useWithdraw,
  useWalletTransactions,
} from "@/modules/panel/hooks/useWallet";

const WalletPage = () => {
  const { data: balanceData, isLoading: balanceLoading } = useWalletBalance();
  const { data: txData, isLoading: txLoading } = useWalletTransactions(1);
  const depositMutation = useDeposit();
  const withdrawMutation = useWithdraw();

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [mode, setMode] = useState<"deposit" | "withdraw">("deposit");

  const transactions = txData?.items || [];
  const pagination = txData?.pagination;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount < 1000) {
      return;
    }

    if (mode === "deposit") {
      depositMutation.mutate({ amount: numAmount, description });
    } else {
      withdrawMutation.mutate({ amount: numAmount, description });
    }

    setAmount("");
    setDescription("");
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <ArrowDownCircle className="h-5 w-5 text-emerald-500" />;
      case "withdraw":
        return <ArrowUpCircle className="h-5 w-5 text-amber-500" />;
      case "purchase":
        return <Minus className="h-5 w-5 text-destructive" />;
      case "refund":
        return <Plus className="h-5 w-5 text-primary" />;
      default:
        return <WalletIcon className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case "deposit":
        return "شارژ";
      case "withdraw":
        return "برداشت";
      case "purchase":
        return "خرید";
      case "refund":
        return "بازگشت";
      default:
        return type;
    }
  };

  const balance = balanceData?.balance || 0;
  const isPending = mode === "deposit" ? depositMutation.isPending : withdrawMutation.isPending;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-foreground">کیف پول نبض</h1>
        <p className="text-sm text-muted-foreground mt-1">مدیریت موجودی و تراکنش‌های شما</p>
      </div>

      <div className="bg-card border border-border rounded-sm shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <WalletIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">موجودی فعلی</p>
              <p className="text-2xl font-black text-foreground">
                {balanceLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <>
                    {balance.toLocaleString("fa-IR")}
                    <span className="text-sm font-normal text-muted-foreground mr-2">تومان</span>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-sm shadow-sm p-6">
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setMode("deposit")}
            className={`px-4 py-2 rounded-sm text-sm font-medium cursor-pointer transition-colors ${
              mode === "deposit"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            <ArrowDownCircle className="h-4 w-4 inline ml-1" />
            شارژ کیف پول
          </button>
          <button
            onClick={() => setMode("withdraw")}
            className={`px-4 py-2 rounded-sm text-sm font-medium cursor-pointer transition-colors ${
              mode === "withdraw"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            <ArrowUpCircle className="h-4 w-4 inline ml-1" />
            برداشت از کیف پول
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground">مبلغ (تومان) *</Label>
              <Input
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="مثلاً: 50000"
                className="mt-1.5 h-11 bg-muted/40 border-input text-foreground focus:border-primary focus:ring-primary/50 rounded-sm"
              />
              {amount && Number(amount) > 0 && (
                <p className="text-xs text-primary mt-1 font-medium">
                  {Number(amount).toLocaleString("fa-IR")} تومان
                </p>
              )}
            </div>
            <div>
              <Label className="text-foreground">توضیحات (اختیاری)</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={mode === "deposit" ? "مثلاً: شارژ ماهانه" : "مثلاً: برداشت نقدی"}
                className="mt-1.5 h-11 bg-muted/40 border-input text-foreground focus:border-primary focus:ring-primary/50 rounded-sm"
              />
            </div>
          </div>

          {/* دکمه‌های سریع */}
          <div className="flex flex-wrap gap-2">
            {[10000, 50000, 100000, 500000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAmount(String(amt))}
                className="px-3 py-1.5 bg-muted/40 text-muted-foreground rounded-sm text-xs font-medium hover:bg-muted cursor-pointer transition-colors"
              >
                {amt.toLocaleString("fa-IR")}
              </button>
            ))}
          </div>

          <Button
            type="submit"
            disabled={isPending || !amount}
            className={`cursor-pointer rounded-sm ${mode === "deposit" ? "" : "bg-amber-600 hover:bg-amber-700"}`}
          >
            {isPending && <Loader2 className="animate-spin ml-2" />}
            {mode === "deposit" ? "شارژ کیف پول" : "برداشت از کیف پول"}
          </Button>
        </form>
      </div>

      <div className="bg-card border border-border rounded-sm shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-lg font-bold text-foreground">تاریخچه تراکنش‌ها</h2>
        </div>

        {txLoading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : transactions.length > 0 ? (
          <div className="divide-y divide-border">
            {transactions.map((tx) => {
              const isPositive = tx.amount > 0;
              return (
                <div
                  key={tx.id}
                  className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {getTransactionIcon(tx.type)}
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {getTransactionLabel(tx.type)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {tx.description || "بدون توضیحات"}
                      </p>
                      <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                        {new Date(tx.createdAt).toLocaleString("fa-IR", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-left">
                    <p
                      className={`text-sm font-black flex items-center gap-1 ${
                        isPositive ? "text-emerald-500" : "text-destructive"
                      }`}
                    >
                      {isPositive ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      {isPositive ? "+" : ""}
                      {Number(tx.amount).toLocaleString("fa-IR")}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      موجودی: {Number(tx.balanceAfter).toLocaleString("fa-IR")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <WalletIcon className="h-16 w-16 text-muted-foreground/30 mb-4" />
            <p className="text-lg font-bold text-foreground mb-2">تراکنشی وجود ندارد</p>
            <p className="text-sm text-muted-foreground">
              با شارژ کیف پول، تراکنش‌های شما اینجا نمایش داده می‌شوند.
            </p>
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="p-4 border-t border-border">
            <Pagination pagination={pagination} onPageChange={() => {}} />
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletPage;
