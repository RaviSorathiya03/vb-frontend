import { storeById } from '@/services/api';
import { useQuery } from "@tanstack/react-query";

// Query keys
export const storeKeys = {
  all: ["store"],
  lists: () => [...storeKeys.all, "list"],
  details: () => [...storeKeys.all, "detail"],
  detail: (id) => [...storeKeys.details(), id],
};

export function useProfile(id) {
  return useQuery({
    queryKey: storeKeys.detail(id),
    queryFn: () => storeById(id),
  });

}
