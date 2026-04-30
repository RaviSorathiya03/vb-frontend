import { getAdminAnalyticsMeta, getTopMonthlyProducts, getTopProducts, storeById } from '@/services/api';
import { useQuery } from "@tanstack/react-query";

// Query keys
export const adminAnalyticsKeys = {
  all: ["admin-analytics"],
  lists: () => [...adminAnalyticsKeys.all, "list"],
  details: () => [...adminAnalyticsKeys.all, "detail"],
  detail: (id) => [...adminAnalyticsKeys.details(), id],
  meta: () => [...adminAnalyticsKeys.all, "meta"],
  topProducts: () => [...adminAnalyticsKeys.all, "top-products"],
  topMonthlyProducts: () => [...adminAnalyticsKeys.all, "top-monthly-products"],
};

export function useAdminMeta() {
  return useQuery({
    queryKey: adminAnalyticsKeys.meta(),
    queryFn: () => getAdminAnalyticsMeta(),
  });
}

export function useTopProducts() {
  return useQuery({
    queryKey: adminAnalyticsKeys.topProducts(),
    queryFn: () => getTopProducts(),
  });
}

export function useTopMonthlyProducts(selectedDate = new Date()) {
  return useQuery({
    queryKey: [...adminAnalyticsKeys.topMonthlyProducts(), selectedDate],
    queryFn: () => getTopMonthlyProducts({
      year: selectedDate.getFullYear(),
      month: selectedDate.getMonth()
    }),
  });
}