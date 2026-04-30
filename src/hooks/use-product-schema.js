import { useHasPermission } from "@/context/PermissionsContext";
import { createProductSchema, deleteProductSchema, getProductSchemaById, getProductSchemaList, updateProductSchema } from "@/services/api";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";



// Query keys
export const productSchemaKeys = {
  all: ["product-schema"],
  list: (filters) => [...productSchemaKeys.all, "list", filters],
  details: () => [...productSchemaKeys.all, "detail"],
  detail: (id) => [...productSchemaKeys.details(), id],
};

// Hook for fetching all clients
export function useProductSchemasList(filters) {
  const storeId = filters.storeId
  delete filters.storeId;
  const hasReadPermission = useHasPermission(storeId, "productConversion.read")

  return useInfiniteQuery({
    queryKey: productSchemaKeys.list(filters),
    queryFn: async ({ pageParam: offset = 0 }) => {
      // Extract limit from filters with default value
      const limit = filters.limit ?? 10;


      // Remove pagination-related fields from filters
      const { ...cleanFilters } = filters;
      const data = await getProductSchemaList({ ...cleanFilters, offset, limit });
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
    enabled: hasReadPermission
  });
}

// Hook for fetching a single client
export function useProductSchemaDetail(id, hasReadPermission) {
  return useQuery({
    queryKey: productSchemaKeys.detail(id),
    queryFn: () => getProductSchemaById(id),
    enabled: !!id && hasReadPermission, // Only run if id is provided
  });
}

// Hook for creating a client
export function useCreateProductSchema() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => createProductSchema(data),
    onSuccess: () => {
      // Invalidate clients list to refetch
      queryClient.invalidateQueries({
        queryKey: productSchemaKeys.list({
          limit: 50
        })
      });

      toast.success("Product Schema created successfully");
    },
    onError: (error) => {
      if (error.code == "duplicate_key_value") {
        toast.error("Product Schema already exists");
      } else {
        toast.error(`${error.message}`);
      }
    },
  });
}

// Hook for updating a client
export function useUpdateProductSchema() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) =>
      updateProductSchema(id, data),
    onSuccess: (_id, variables) => {
      const { data, id } = variables;

      // Invalidate specific client query
      queryClient.invalidateQueries({ queryKey: productSchemaKeys.detail(id) });

      // Invalidate clients list
      queryClient.invalidateQueries({
        queryKey: productSchemaKeys.list({
          limit: 50
        })
      });

      toast.success("Product Schema updated successfully");
    },
    onError: (error) => {
      toast.error(`${error.message}`);
    },
  });
}

export function useDeleteProductSchema() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteProductSchema(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productSchemaKeys.list({ limit: 50 }) });
      toast.success("Product Schema deleted successfully");
    },
    onError: (error) => {
      if (error.code == "foreign_key_violation") {
        toast.error("Product Schema is used in other places");
      } else {
        toast.error(`${error.message}`);
      }
    },
  });
}
