import { useAuth } from "@/lib/providers/AuthProvider";
import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { deleteListing, getMyListings } from "../services/dashboard.service";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";

export const useGetListings = (page: number = 1) => {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["my-listings", user?.id, page],
    queryFn: () => getMyListings(user!.id, page, 10),
    enabled: !!user?.id,
    placeholderData: keepPreviousData,
  });

  return {
    listings: data?.items,
    pagination: data?.pagination,
    isLoading,
  };
};

export const useDeleteListing = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (id: string) => deleteListing(id),
    onSuccess: () => {
      toast.success("آگهی با موفقیت حذف شد.");
      queryClient.invalidateQueries({ queryKey: ["my-listings", user?.id] });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
};
