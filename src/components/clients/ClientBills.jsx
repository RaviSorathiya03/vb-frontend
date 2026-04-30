"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, Search, Loader2 } from "lucide-react";
import ViewBillModal from "../billing/ViewBillModal";
import { useDebounce } from "@/hooks/useDebounce";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { billList } from "@/services/api";
import { useParams } from "react-router-dom";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate";

export default function ClientBills() {
  const { clientId, storeId } = useParams();
  const [dateRange, setDateRange] = useState(null);
  const [type, setType] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFiltered, setIsFiltered] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  // Debounce search query
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Ref for intersection observer
  const loadMoreRef = useRef(null);

  // Build query parameters
  const buildQueryParams = useCallback(() => {
    const params = {
      party_id: clientId,
      limit: 10,
    };
    if (type) {
      params.type = type;
      if (type === 'sale') params.sale_bill = true;
    }
    if (dateRange?.from) {
      params.from = dateRange.from.toISOString().slice(0, 10);
    }
    if (dateRange?.to) {
      params.to = dateRange.to.toISOString().slice(0, 10);
    }
    if (debouncedSearch) {
      params.search = debouncedSearch;
    }
    return params;
  }, [clientId, dateRange, debouncedSearch, type]);

  useEffect(() => {
    setIsFiltered(!!(dateRange?.from || dateRange?.to || searchQuery || type));
  }, [dateRange, searchQuery, type]);

  // Fetch bills with infinite query
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["bills", clientId, dateRange, debouncedSearch],
    queryFn: ({ pageParam = 0 }) => {
      const params = buildQueryParams();
      params.offset = pageParam;
      return billList(storeId, params);
    },
    getNextPageParam: (lastPage, allPages) => {
      // If the last page has fewer items than the limit, there are no more pages
      const bills = lastPage?.data || lastPage || [];
      return bills.length === 10 ? allPages.length * 10 : undefined;
    },
    enabled: !!clientId,
  });

  // Setup intersection observer for infinite scrolling
  const onIntersect = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  useIntersectionObserver(loadMoreRef, onIntersect);

  // Clear filters
  const clearFilters = () => {
    setDateRange(null);
    setSearchQuery("");
    setType("");
  };

  // Handle view bill
  const handleViewBill = (bill) => {
    // Prepare bill data with default values for missing properties
    const enhancedBill = {
      ...bill,
      clientGst: bill.clientGst || "27AYEPJ8173D2ZC",
      subtotal: bill.subtotal || bill.amount || bill.grand_total,
      gstAmount:
        bill.gstAmount ||
        (bill.gstType === "GST"
          ? Math.round((bill.amount || bill.grand_total) * 0.18)
          : 0),
      items: bill.items || [
        {
          name: "Product Item",
          quantity: 1,
          rate: bill.amount || bill.grand_total,
          gst: bill.gstType === "GST" ? 18 : 0,
          amount: bill.amount || bill.grand_total,
          unit: "PIECE",
        },
      ],
    };

    setSelectedBill(enhancedBill);
    setViewModalOpen(true);
  };

  // Flatten all pages of bills data
  const bills = data?.pages?.flatMap((page) => page?.data || page || []) || [];

  return (
    <>
      <div className="border rounded-md  p-4 shadow-sm mb-6">
        <div className="flex flex-row items-center gap-2 mb-4 w-full">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search bills..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sale">Sale</SelectItem>
              <SelectItem value="sale_return">Sale Return</SelectItem>
              <SelectItem value="purchase">Purchase</SelectItem>
              <SelectItem value="purchase_return">Purchase Return</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={clearFilters}
            disabled={!isFiltered}
            className="border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
          >
            Clear Filters
          </Button>
        </div>
        <div className="font-semibold text-lg mb-2">Bills History</div>

        {status === "loading" && !isFetchingNextPage ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : status === "error" ? (
          <div className="text-center py-8 text-red-500">
            Error loading bills: {error.message}
            <Button
              variant="outline"
              size="sm"
              className="ml-2"
              onClick={() => refetch()}
            >
              Retry
            </Button>
          </div>
        ) : bills.length > 0 ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bill No</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Bill Type</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bills.map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell>{bill.billNo || bill.serial_number}</TableCell>
                    <TableCell>
                      {" "}
                      {dateFormateDDMMYYYY(bill.date || bill.created_at)}
                    </TableCell>
                    <TableCell>{bill.type}</TableCell>
                    <TableCell className="text-right">
                      ₹{bill.amount || bill.grand_total}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewBill(bill)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Infinite scroll trigger */}
            <div ref={loadMoreRef} className="py-2 flex justify-center">
              {isFetchingNextPage && (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">
                    Loading more...
                  </span>
                </div>
              )}
              {!hasNextPage && bills.length > 0 && (
                <span className="text-sm text-muted-foreground">
                  No more bills to load
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            {isFiltered
              ? "No bills found matching your filters."
              : "No bills found for this client."}
          </div>
        )}
      </div>

      {selectedBill && (
        <ViewBillModal
          bill={selectedBill}
          open={viewModalOpen}
          onOpenChange={setViewModalOpen}
        />
      )}
    </>
  );
}
