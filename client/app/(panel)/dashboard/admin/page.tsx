"use client";

import { useState } from "react";
import RejectModal from "@/modules/panel/components/modals/RejecModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Pagination from "@/modules/home/components/Pagination";
import {
  useAdminListings,
  useToggleAmazingOffer,
  useUpdateListingStatus,
} from "@/modules/panel/hooks/useAdmin";
import AdminListingsTable from "@/modules/panel/components/listings/AdminListingsTable";
import AdminListingsTabs from "@/modules/panel/components/listings/AdminListingsTabs";

const AdminListingsPage = () => {
  const [filterStatus, setFilterStatus] = useState("pending");
  const [currentPage, setCurrentPage] = useState(1);
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [approveTargetId, setApproveTargetId] = useState<string | null>(null);

  const { data, isLoading } = useAdminListings(filterStatus, currentPage);
  const statusMutation = useUpdateListingStatus();
  const offerMutation = useToggleAmazingOffer();

  const listings = data?.items || [];
  const pagination = data?.pagination;

  const handleRejectConfirm = (reason: string) => {
    if (rejectTargetId) {
      statusMutation.mutate({ id: rejectTargetId, status: "rejected", rejectionReason: reason });
      setRejectTargetId(null);
    }
  };

  const handleApproveConfirm = () => {
    if (approveTargetId) {
      statusMutation.mutate({ id: approveTargetId, status: "active" });
      setApproveTargetId(null);
    }
  };

  const handleTabChange = (status: string) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  return (
    <div>
      <h1 className="text-2xl font-black text-foreground mb-6">مدیریت و تایید آگهی‌ها</h1>

      <AdminListingsTabs filterStatus={filterStatus} setFilterStatus={handleTabChange} />

      <AdminListingsTable
        listings={listings}
        isLoading={isLoading}
        onApprove={(id) => setApproveTargetId(id)}
        onReject={(id) => setRejectTargetId(id)}
        onToggleOffer={(id, isAmazing) => offerMutation.mutate({ id, isAmazing })}
        isOfferLoading={offerMutation.isPending}
        isStatusLoading={statusMutation.isPending}
        currentPage={currentPage}
        pageSize={10}
      />

      {pagination && pagination.totalPages > 1 && (
        <Pagination pagination={pagination} onPageChange={(page) => setCurrentPage(page)} />
      )}

      <ConfirmModal
        isOpen={!!approveTargetId}
        onClose={() => setApproveTargetId(null)}
        onConfirm={handleApproveConfirm}
        title="تایید آگهی"
        message="آیا از تایید و انتشار این آگهی مطمئن هستید؟"
        isLoading={statusMutation.isPending}
      />

      <RejectModal
        isOpen={!!rejectTargetId}
        onClose={() => setRejectTargetId(null)}
        onConfirm={handleRejectConfirm}
        isLoading={statusMutation.isPending}
      />
    </div>
  );
};

export default AdminListingsPage;
