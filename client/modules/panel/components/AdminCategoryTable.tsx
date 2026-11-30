import { GetCategory } from "@/modules/home/types";
import { Loader2, Pencil, Trash2, Check, Archive, EyeOff } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import { useUpdateCategoryStatus } from "@/modules/panel/hooks/useAdmin";
import { getCategoryStatusInfo } from "../utils";

interface AdminCategoryTableProps {
  isLoading: boolean;
  flatCategories: { cat: GetCategory; level: number }[];
  openEditModal: (cat: GetCategory) => void;
  setDeleteTargetId: Dispatch<SetStateAction<string | null>>;
  currentPage: number;
  pageSize: number;
}

const AdminCategoryTable = ({
  isLoading,
  flatCategories,
  openEditModal,
  setDeleteTargetId,
  currentPage,
  pageSize,
}: AdminCategoryTableProps) => {
  const statusMutation = useUpdateCategoryStatus();

  return (
    <div className="bg-card rounded-sm shadow-sm border border-border overflow-hidden">
      {isLoading ? (
        <div className="flex justify-center items-center h-40">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : flatCategories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <p className="text-lg font-bold text-foreground mb-2">دسته‌بندی‌ای یافت نشد</p>
          <p className="text-sm text-muted-foreground">وضعیت دیگری را امتحان کنید.</p>
        </div>
      ) : (
        <table className="w-full text-right">
          <thead className="bg-muted/40 border-b border-border">
            <tr>
              <th className="p-4 text-sm font-bold text-muted-foreground w-12">#</th>
              <th className="p-4 text-sm font-bold text-muted-foreground">نام</th>
              <th className="p-4 text-sm font-bold text-muted-foreground hidden md:table-cell">
                اسلاگ
              </th>
              <th className="p-4 text-sm font-bold text-muted-foreground">وضعیت</th>
              <th className="p-4 text-sm font-bold text-muted-foreground">مشخصات</th>
              <th className="p-4 text-sm font-bold text-muted-foreground text-left">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {flatCategories.map(({ cat, level }, index) => {
              const statusInfo = getCategoryStatusInfo(cat.status);
              const hasInherit =
                cat.specsSchema &&
                typeof cat.specsSchema === "object" &&
                "inheritFrom" in cat.specsSchema;
              return (
                <tr
                  key={cat.id}
                  className="border-b border-border hover:bg-muted/20 transition-colors"
                >
                  <td className="p-4 text-sm text-muted-foreground">
                    {(currentPage - 1) * pageSize + index + 1}
                  </td>
                  <td className="p-4 text-sm font-medium text-foreground">
                    <span
                      style={{ paddingRight: `${level * 20}px` }}
                      className="inline-flex items-center gap-2"
                    >
                      {level > 0 && <span className="text-muted-foreground/50">└</span>}
                      {cat.name}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground hidden md:table-cell" dir="ltr">
                    {cat.slug}
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-sm ${statusInfo.color}`}
                    >
                      {statusInfo.label}
                    </span>
                  </td>
                  <td className="p-4">
                    {cat.hasSpecs ? (
                      <span className="text-xs text-primary">
                        {hasInherit ? "ارث‌بری" : "اختصاصی"}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">ندارد</span>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-1">
                      {cat.status !== "active" && (
                        <button
                          onClick={() => statusMutation.mutate({ id: cat.id, status: "active" })}
                          disabled={statusMutation.isPending}
                          className="p-2 text-emerald-500 hover:bg-emerald-500/10 rounded-sm cursor-pointer disabled:opacity-50"
                          title="فعال"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      )}
                      {cat.status !== "draft" && (
                        <button
                          onClick={() => statusMutation.mutate({ id: cat.id, status: "draft" })}
                          disabled={statusMutation.isPending}
                          className="p-2 text-amber-500 hover:bg-amber-500/10 rounded-sm cursor-pointer disabled:opacity-50"
                          title="پیش‌نویس"
                        >
                          <EyeOff className="h-4 w-4" />
                        </button>
                      )}
                      {cat.status !== "archived" && (
                        <button
                          onClick={() => statusMutation.mutate({ id: cat.id, status: "archived" })}
                          disabled={statusMutation.isPending}
                          className="p-2 text-muted-foreground hover:bg-muted rounded-sm cursor-pointer disabled:opacity-50"
                          title="بایگانی"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      )}
                      <div className="w-px h-6 bg-border mx-1" />
                      <button
                        onClick={() => openEditModal(cat)}
                        className="p-2 text-primary hover:bg-primary/10 rounded-sm cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTargetId(cat.id)}
                        className="p-2 text-destructive hover:bg-destructive/10 rounded-sm cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminCategoryTable;
