"use client";

import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GetCategory } from "@/modules/home/types";
import CategoryFormModal from "@/modules/panel/components/modals/CategoryFormModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import AdminCategoryTable from "@/modules/panel/components/AdminCategoryTable";
import CategoryStatusTabs from "@/modules/panel/components/listings/CategoryStatusTabs";
import Pagination from "@/modules/home/components/Pagination";
import { useAdminCategories, useDeleteCategory } from "@/modules/panel/hooks/useAdmin";

const PAGE_SIZE = 10;

const AdminCategoriesPage = () => {
  const { data: categories, isLoading } = useAdminCategories();
  const queryClient = useQueryClient();
  const deleteMutation = useDeleteCategory();

  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<GetCategory | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };
  const openEditModal = (cat: GetCategory) => {
    setEditingCategory(cat);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTargetId) return;
    deleteMutation.mutate(deleteTargetId, { onSuccess: () => setDeleteTargetId(null) });
  };

  const handleTabChange = (status: string) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  // فلت کردن با فیلتر
  const allFlatCategories = useMemo(() => {
    const result: { cat: GetCategory; level: number }[] = [];
    const flatten = (cats: GetCategory[] | undefined, level = 0) => {
      if (!cats) return;
      for (const cat of cats) {
        if (filterStatus === "all" || cat.status === filterStatus) {
          result.push({ cat, level });
        }
        if (cat.subcategories?.length) flatten(cat.subcategories, level + 1);
      }
    };
    flatten(categories);
    return result;
  }, [categories, filterStatus]);

  // ✅ پجینیشن در سطح فرانت
  const totalPages = Math.ceil(allFlatCategories.length / PAGE_SIZE);
  const paginatedCategories = allFlatCategories.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const pagination = {
    totalItems: allFlatCategories.length,
    totalPages,
    currentPage,
    pageSize: PAGE_SIZE,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
  };

  const parentOptions = allFlatCategories
    .filter(({ cat }) => cat.status !== "archived")
    .map(({ cat, level }) => ({ id: cat.id, name: `${"— ".repeat(level)}${cat.name}` }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black text-foreground">مدیریت دسته‌بندی‌ها</h1>
        <Button onClick={openCreateModal} size="lg" className="rounded-sm cursor-pointer">
          <PlusCircle className="h-4 w-4 ml-2" /> افزودن دسته جدید
        </Button>
      </div>

      <CategoryStatusTabs filterStatus={filterStatus} setFilterStatus={handleTabChange} />

      <AdminCategoryTable
        flatCategories={paginatedCategories}
        isLoading={isLoading}
        openEditModal={openEditModal}
        setDeleteTargetId={setDeleteTargetId}
        currentPage={currentPage}
        pageSize={PAGE_SIZE}
      />

      {totalPages > 1 && (
        <Pagination pagination={pagination} onPageChange={(page) => setCurrentPage(page)} />
      )}

      {isModalOpen && (
        <CategoryFormModal
          category={editingCategory}
          parentCategories={parentOptions}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
            queryClient.invalidateQueries({ queryKey: ["categories"] });
          }}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDeleteConfirm}
        title="حذف دسته‌بندی"
        message="آیا مطمئن هستید؟ اگر زیردسته داشته باشد، حذف ناموفق خواهد بود."
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

export default AdminCategoriesPage;
