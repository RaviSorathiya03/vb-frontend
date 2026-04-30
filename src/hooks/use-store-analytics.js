import {
  getStoreCategorySales,
  getStoreMeta,
  getStoreMonthlyMeta,
  getStoreTopClients,
  getStoreTopMonthlyClients,
  getStoreTopMonthlyProducts,
  getStoreTopProducts,
} from "@/services/api";
import { useQuery } from "@tanstack/react-query";

// Query keys
export const storeAnalyticsKeys = {
  all: (storeId) => ["store-analytics", storeId],
  lists: (storeId) => [...storeAnalyticsKeys.all(storeId), "list"],
  details: (storeId) => [...storeAnalyticsKeys.all(storeId), "detail"],
  detail: (storeId, id) => [...storeAnalyticsKeys.details(storeId), id],
  meta: (storeId) => [...storeAnalyticsKeys.all(storeId), "meta"],
  topProducts: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "top-products",
    { params },
  ],
  topMonthlyProducts: (storeId) => [
    ...storeAnalyticsKeys.all(storeId),
    "top-monthly-products",
  ],
  topMonthlyProducts: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "top-monthly-products",
    params,
  ],
  topClients: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "top-clients",
    { params },
  ],
  topMonthlyClients: (storeId) => [
    ...storeAnalyticsKeys.all(storeId),
    "top-monthly-clients",
  ],
  topMonthlyClients: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "top-monthly-clients",
    params,
  ],
  categorySales: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "category-sales",
    params,
  ],
  monthlyCategorySales: (storeId) => [
    ...storeAnalyticsKeys.all(storeId),
    "monthly-category-sales",
  ],
  monthlyCategorySales: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "monthly-category-sales",
    params,
  ],
  monthlyMeta: (storeId) => [
    ...storeAnalyticsKeys.all(storeId),
    "monthly-meta",
  ],
  monthlyMeta: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "monthly-meta",
    params,
  ],
  monthlyTopProducts: (storeId) => [
    ...storeAnalyticsKeys.all(storeId),
    "monthly-top-products",
  ],
  monthlyTopProducts: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "monthly-top-products",
    params,
  ],
  monthlyTopClients: (storeId) => [
    ...storeAnalyticsKeys.all(storeId),
    "monthly-top-clients",
  ],
  monthlyTopClients: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "monthly-top-clients",
    params,
  ],
  monthlyCategorySales: (storeId, params) => [
    ...storeAnalyticsKeys.all(storeId),
    "monthly-category-sales",
    params,
  ],
};

export function useStoreMeta(storeId) {
  return useQuery({
    queryKey: storeAnalyticsKeys.meta(storeId),
    queryFn: () => getStoreMeta(storeId),
  });
}

export function useStoreMonthlyMeta(params) {
  return useQuery({
    queryKey: storeAnalyticsKeys.monthlyMeta(params),
    queryFn: () => getStoreMonthlyMeta(params),
  });
}

export function useStoreTopProducts(params) {
  return useQuery({
    queryKey: storeAnalyticsKeys.topProducts(params?.storeId, params),
    queryFn: () => getStoreTopProducts(params),
    enabled: !!params?.storeId,
  });
}

export function useStoreTopMonthlyProducts(params) {
  return useQuery({
    queryKey: storeAnalyticsKeys.topMonthlyProducts(params?.storeId, params),
    queryFn: () => getStoreTopMonthlyProducts(params),
  });
}

export function useStoreTopClients(params) {
  return useQuery({
    queryKey: storeAnalyticsKeys.topClients(params?.storeId, params),
    queryFn: () => getStoreTopClients(params),
    enabled: !!params?.storeId,
  });
}

export function useStoreTopMonthlyClients(params) {
  return useQuery({
    queryKey: storeAnalyticsKeys.topMonthlyClients(params?.storeId, params),
    queryFn: () => getStoreTopMonthlyClients(params),
  });
}

export function useStoreCategorySales(params) {
  return useQuery({
    queryKey: storeAnalyticsKeys.categorySales(params?.storeId, params),
    queryFn: () => getStoreCategorySales(params),
    enabled: !!params?.storeId,
  });
}
