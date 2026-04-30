import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { orderList, acceptOrder, rejectOrder, updateOrderStatus } from "@/services/api"
import { toast } from "react-hot-toast"

export const useOrders = (storeId, { from, to, search, party_id, status: statusFilter, enabled = true }) => {
    const queryClient = useQueryClient()

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        status,
        error,
        refetch
    } = useInfiniteQuery({
        queryKey: ["orders", storeId, party_id, from, to, search, statusFilter],
        queryFn: ({ pageParam = 0 }) => {
            const params = {
                limit: 100,
                offset: pageParam,
            }
            if (from) params.from = from instanceof Date ? from.toISOString() : from;
            if (to) params.to = to instanceof Date ? to.toISOString() : to;
            if (search) params.search = search;
            if (party_id) params.party_id = party_id;
            if (statusFilter && statusFilter !== "all") params.status = statusFilter;

            return orderList(storeId, params)
        },
        getNextPageParam: (lastPage, allPages) => {
            const bills = lastPage?.data || lastPage || []
            return bills.length === 100 ? allPages.length * 100 : undefined
        },
        enabled: !!storeId && enabled,
    })

    const acceptMutation = useMutation({
        mutationFn: acceptOrder,
        onSuccess: (data, id) => {
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["inventories"] });
            queryClient.invalidateQueries({ queryKey: ["order", id] });
            queryClient.invalidateQueries({ queryKey: ["order"] });
            toast.success("Order accepted successfully");
        },
        onError: (error) => {
            toast.error(`Error accepting order: ${error.message || "Unknown error"}`);
        },
    });

    const rejectMutation = useMutation({
        mutationFn: rejectOrder,
        onSuccess: (data, id) => {
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["inventories"] });
            queryClient.invalidateQueries({ queryKey: ["order", id] });
            queryClient.invalidateQueries({ queryKey: ["order"] });
            toast.success("Order rejected successfully");
        },
        onError: (error) => {
            toast.error(`Error rejecting order: ${error.message || "Unknown error"}`);
        },
    });

    const updateStatusMutation = useMutation({
        mutationFn: ({ id, data }) => updateOrderStatus(id, data),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["inventories"] });
            queryClient.invalidateQueries({ queryKey: ["order", variables.id] });
            queryClient.invalidateQueries({ queryKey: ["order"] });
            toast.success("Order status updated successfully");
        },
        onError: (error) => {
            toast.error(`Error updating order status: ${error.message || "Unknown error"}`);
        },
    });

    const orders = data?.pages?.flatMap((page) => page?.data || page || []) || []

    return {
        orders,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        status,
        error,
        refetch,
        acceptMutation,
        rejectMutation,
        updateStatusMutation
    }
}
