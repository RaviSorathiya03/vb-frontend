import { useHasPermission } from "@/context/PermissionsContext";
import { createProductConvert, deleteProductConvert, getProductConvertById, getProductConvertList } from "@/services/api";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";



// Query keys
export const productConvertKeys = {
  all: ["product-convert"],
  list: (filters) => [...productConvertKeys.all, "list", filters],
  details: () => [...productConvertKeys.all, "detail"],
  detail: (id) => [...productConvertKeys.details(), id],
};

// Hook for fetching all clients
export function useProductConvertList(filters) {
  const hasReadPermission = useHasPermission(filters.storeId, "productConversion.read")
  delete filters.storeId;
  return useInfiniteQuery({
    queryKey: productConvertKeys.list(filters),
    queryFn: async ({ pageParam: offset = 0 }) => {
      // Extract limit from filters with default value
      const limit = filters.limit ?? 10;

      // Remove pagination-related fields from filters
      const { ...cleanFilters } = filters;

      const data = await getProductConvertList({ ...cleanFilters, offset, limit });
      return {
        data,
        offset,
        limit,
      };
    },
    getNextPageParam: (lastPage) => {
      const { offset, limit, data } = lastPage;

      // Stop fetching if no more data
      if (data.length === 0 || data.length < limit) return undefined;

      // Calculate next offset
      return offset + limit;
    },
    initialPageParam: 0,
    // enabled: hasReadPermission
  });
}

// Hook for fetching a single client
export function useProductConvertDetail(id) {
  return useQuery({
    queryKey: productConvertKeys.detail(id),
    queryFn: () => getProductConvertById(id),
    enabled: !!id, // Only run if id is provided
  });
}

// Hook for creating a client
export function useCreateProductConvert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => createProductConvert(data),
    onSuccess: () => {
      // Invalidate clients list to refetch
      queryClient.invalidateQueries({
        queryKey: productConvertKeys.list({
          limit: 50
        })
      });

      toast.success("Product Convert created successfully");
    },
    onError: (error) => {
      toast.error(`${error.details.message}`);
    },
  });
}

// Hook for deleting a product convert
export function useDeleteProductConvert() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (product_conversion_id) => deleteProductConvert(product_conversion_id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: productConvertKeys.list({
          limit: 50
        })
      });
      toast.success("Product Convert deleted successfully");
    },
    onError: (error) => {
      toast.error(`${error.details.message}`);
    },
  });
}

