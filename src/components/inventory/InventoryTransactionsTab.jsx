"use client"

import { format } from "date-fns"
import { Calendar, User, ArrowUpDown, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { useState, useEffect, useRef } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { getInventoryTransactions } from "@/services/api"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { useNavigate } from "react-router-dom"
import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate"

export default function InventoryTransactionsTab({ 
  storeId,
  inventoryId
}) {
  const [filters, setFilters] = useState({
    type: "",
    category: "",
    dateRange: {
      from: null,
      to: null
    },
    limit: 50,
    offset: 0
  })

  const navigate = useNavigate()
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error
  } = useInfiniteQuery({
    queryKey: ["inventoryTransactions", storeId, inventoryId, filters],
    queryFn: ({ pageParam = 0 }) => {
      const params = {
        limit: filters.limit,
        offset: pageParam
      }

      if (filters.type && filters.type !== "all") {
        params.type = filters.type
      }

      if (filters.category && filters.category !== "all") {
        params.category = filters.category
      }

      if (filters.dateRange.from) {
        params.from = filters.dateRange.from
      }
      if (filters.dateRange.to) {
        params.to = filters.dateRange.to
      }

      return getInventoryTransactions(storeId, inventoryId, params)
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.length < filters.limit) {
        return undefined
      }
      return allPages.length * filters.limit
    },
    initialPageParam: 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
    cacheTime: 1000 * 60 * 30, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false
  })

  const observerRef = useRef(null)
  const lastRowRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { 
        threshold: 0.1,
        rootMargin: "100px"
      }
    )

    if (lastRowRef.current) {
      observer.observe(lastRowRef.current)
    }

    observerRef.current = observer

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  // Load initial data if none exists
  useEffect(() => {
    if (!data?.pages?.[0]?.length && !isLoading && !isError) {
      fetchNextPage()
    }
  }, [data, isLoading, isError, fetchNextPage])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      offset: 0 // Reset offset when filters change
    }))
  }

  const handleDateRangeChange = (range) => {
    setFilters(prev => ({
      ...prev,
      dateRange: {
        from: range?.from ? range.from.toISOString() : null,
        to: range?.to ? range.to.toISOString() : null
      },
      offset: 0
    }))
  }

  const getCategoryBadge = (category) => {
    switch (category) {
      case "stock_send":
        return <Badge variant="outline" className="bg-blue-50 text-primary">Stock Send</Badge>
      case "stock_receive":
        return <Badge variant="outline" className="bg-green-50 text-green-700">Stock Receive</Badge>
      case "sale":
        return <Badge variant="outline" className="bg-purple-50 text-purple-700">Sale</Badge>
      case "purchase":
        return <Badge variant="outline" className="bg-orange-50 text-orange-700">Purchase</Badge>
      case "sale_return":
        return <Badge variant="outline" className="bg-red-50 text-red-700">Sale Return</Badge>
      case "purchase_return":
        return <Badge variant="outline" className="bg-red-50 text-red-700">Purchase Return</Badge>
      default:
        return <Badge variant="outline">{category}</Badge>
    }
  }

  return (
    <div className="rounded-md border bg-card">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Transaction History</h3>
        </div>
      </div>
      <div className="p-2">
        <div className="flex flex-wrap gap-2 mb-2 justify-end">
          <Select
            value={filters.type}
            onValueChange={(value) => handleFilterChange("type", value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Transaction Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="in">In</SelectItem>
              <SelectItem value="out">Out</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.category}
            onValueChange={(value) => handleFilterChange("category", value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="manual">Manual</SelectItem>
              <SelectItem value="sale">Sale</SelectItem>
              <SelectItem value="purchase">Purchase</SelectItem>
              <SelectItem value="purchase_return">Purchase Return</SelectItem>
              <SelectItem value="sale_return">Sale Return</SelectItem>
              <SelectItem value="stock_send">Stock Send</SelectItem>
              <SelectItem value="stock_receive">Stock Receive</SelectItem>
            </SelectContent>
          </Select>

          <DateRangePicker
            value={{
              from: filters.dateRange.from ? new Date(filters.dateRange.from) : undefined,
              to: filters.dateRange.to ? new Date(filters.dateRange.to) : undefined
            }}
            onChange={handleDateRangeChange}
          />
          <Button variant="outline" onClick={() => setFilters({
            type: "",
            category: "",
            dateRange: {
              from: null,
              to: null
            },
            limit: 50,
            offset: 0
          })}
          disabled={!filters.type && !filters.category && !filters.dateRange.from && !filters.dateRange.to}
          className="border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
          >
            Clear Filters
          </Button>
        </div>

        {isLoading && !isFetchingNextPage ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center h-40">
            <p className="text-red-500 font-medium">Failed to load transaction history</p>
            <p className="text-muted-foreground">{error?.message || "Unknown error occurred"}</p>
            <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        ) : !data?.pages?.[0]?.length ? (
          <div className="flex flex-col items-center justify-center h-40">
            <p className="text-muted-foreground">No transaction history available</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Closing Stock</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.pages.map((page, pageIndex) => (
                page.map((transaction, index) => (
                  <TableRow 
                    key={`${transaction.id}-${pageIndex}-${index}`}
                    ref={index === page.length - 1 && pageIndex === data.pages.length - 1 ? lastRowRef : null}
                    onClick={()=>{
                      if(transaction.category !== "manual"){
                        if(transaction.category === "conversion"){
                          navigate(`/stores/${storeId}/product-convert/${transaction.id}`)
                          return
                        }

                        navigate(`/stores/${storeId}/bills/${transaction.category}/${transaction.id}`)
                      }

                    }}
                  >
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                        {dateFormateDDMMYYYY(transaction.date)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getCategoryBadge(transaction.category)}
                    </TableCell>
                    <TableCell className={transaction.stock_change > 0 ? "text-green-600" : "text-red-600"}>
                      <div className="flex items-center">
                        <ArrowUpDown className="h-4 w-4 mr-2" />
                        {transaction.stock_change > 0 ? "+" : ""}{transaction.stock_change}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {transaction.closing_stock}
                    </TableCell>
                    <TableCell className="cursor-pointer" onClick={(e)=>{
                      e.stopPropagation()
                      e.preventDefault()
                      navigate(`/admin/managers/${transaction.created_by?.id}`)
                    }}>
                      <div className="flex items-center hover:text-primary">
                        <User className="h-4 w-4 mr-2 " />
                        {transaction.created_by?.name || "Unknown"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">{transaction.description || "-"}</div>
                    </TableCell>
                  </TableRow>
                ))
              ))}
            </TableBody>
          </Table>
        )}

        {isFetchingNextPage && (
          <div className="w-full py-4 flex justify-center">
            <div className="flex items-center">
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              <span>Loading more transactions...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

