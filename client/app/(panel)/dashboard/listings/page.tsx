"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useDeleteListing, useGetListings } from "@/modules/panel/hooks/useListings";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Pagination from "@/modules/home/components/Pagination";
import ListingsBox from "@/modules/panel/components/listings/ListingsBox";
import ListingsTabs from "@/modules/panel/components/listings/ListingsTabs";

const MyListingsPage = () => {
  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const { listings, pagination, isLoading } = useGetListings(currentPage);
  const { mutate: deleteListing, isPending: isDeleting } = useDeleteListing();

  const filteredListings = listings?.filter((listing) => {
    if (filterStatus === "all") return true;
    return listing.status === filterStatus;
  });

  const handleDeleteConfirm = () => {
    if (deleteTargetId) {
      deleteListing(deleteTargetId, { onSettled: () => setDeleteTargetId(null) });
    }
  };

  const handleTabChange = (status: string) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-2xl font-black text-foreground">آگهی‌های من</h1>
        <Button asChild className="rounded-sm cursor-pointer">
          <Link href="/dashboard/create-listing">ثبت آگهی جدید</Link>
        </Button>
      </div>

      <ListingsTabs filterStatus={filterStatus} setFilterStatus={handleTabChange} />

      <ListingsBox
        filteredListings={filteredListings!}
        handleDeleteConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        isLoading={isLoading}
        currentPage={currentPage}
        pageSize={10}
      />

      {pagination && pagination.totalPages > 1 && (
        <Pagination pagination={pagination} onPageChange={(page) => setCurrentPage(page)} />
      )}

      <ConfirmModal
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDeleteConfirm}
        title="حذف آگهی"
        message="آیا از حذف این آگهی مطمئن هستید؟ این کار قابل بازگشت نیست."
        isLoading={isDeleting}
      />
    </>
  );
};

export default MyListingsPage;
