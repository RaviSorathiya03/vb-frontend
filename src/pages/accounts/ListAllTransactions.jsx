"use client";

import { useState, useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Search, X, Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useInView } from "react-intersection-observer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAllTransactions } from "@/services/api";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { format } from "date-fns";
import { NoPermission } from "@/components/ui/no-permission";
import { useHasPermission } from "@/context/PermissionsContext";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { formatDateWithTime } from "@/utils/customeDateFormate";

export default function ListAllTrancations() {
  const { storeId } = useParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ from: null, to: null });
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isFilterActive, setIsFilterActive] = useState(false);
  const navigate = useNavigate();
  const { ref, inView } = useInView();
  const searchInputRef = useRef(null);

  const hasCreatePermission = useHasPermission(storeId, "store.account");

  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder*="Search by serial number"]',
    shortcut: "/",
    enabled: true,
  });

  // Add keyboard shortcut for back navigation
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "backspace",
        action: () => {
          if (
            document.activeElement.tagName !== "INPUT" &&
            document.activeElement.tagName !== "TEXTAREA"
          ) {
            navigate(`/stores/${storeId}/accounts`);
          }
        },
      },
    ],
    enabled: true,
  });

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: [
      "transactions",
      storeId,
      searchTerm,
      dateRange,
      typeFilter,
      categoryFilter,
    ],
    queryFn: ({ pageParam = 0 }) => {
      const params = {
        limit: 50,
        offset: pageParam * 10,
      };

      // Only add parameters if they have values
      if (searchTerm) params.serial_number = searchTerm;
      if (dateRange.from) params.from = dateRange.from;
      if (dateRange.to) params.to = dateRange.to;
      if (typeFilter !== "all") params.type = typeFilter;
      if (categoryFilter !== "all") params.category = categoryFilter;

      return getAllTransactions(storeId, params);
    },
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.length < 10) return undefined;
      return pages.length;
    },
    enabled: !!storeId && hasCreatePermission,
  });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  // Clear all filters
  const clearFilters = () => {
    setDateRange({ from: null, to: null });
    setTypeFilter("all");
    setCategoryFilter("all");
    setIsFilterActive(false);
  };

  const getAccountYear = (date) => {
    const billDate = new Date(date);
    const month = billDate.getMonth(); // 0-11 (0 is January)
    const year = billDate.getFullYear();

    // If month is before April (0-2), use previous year
    return month < 3 ? year - 1 : year;
  };

  const { selectedIndex } = useKeyboardNavigation({
    selector: ".transaction-row",
    onNavigate: (element) => {
      const transactionId = element.dataset.transactionId;
      if (transactionId) {
        navigate(`${transactionId}`);
      }
    },
    enabled: true,
  });
  const transactions = data?.pages.flat() || [];

  const filteredTransactions = transactions.filter((transaction) => {
    return transaction._type === "account_transaction";
  });

  if (!hasCreatePermission) {
    return (
      <NoPermission
        title="Account Access Restricted"
        message="You don't have permission to view this account. Please contact your administrator if you believe this is an error."
      />
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
          <Link to={`/stores/${storeId}/accounts`} className="mr-4">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">All Transactions</h1>
        </div>
      </div>

      <div className="rounded-lg mb-2">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                placeholder="Search by serial number"
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <DateRangePicker
                value={{
                  from: dateRange.from ? new Date(dateRange.from) : undefined,
                  to: dateRange.to ? new Date(dateRange.to) : undefined,
                }}
                onChange={(range) => {
                  setDateRange({
                    from: range?.from ? format(range.from, "yyyy-MM-dd") : null,
                    to: range?.to ? format(range.to, "yyyy-MM-dd") : null,
                  });
                  setIsFilterActive(true);
                }}
              />

              <Select
                value={typeFilter}
                onValueChange={(value) => {
                  setTypeFilter(value);
                  setIsFilterActive(true);
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Transaction Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="credit">Credit</SelectItem>
                  <SelectItem value="debit">Debit</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={categoryFilter}
                onValueChange={(value) => {
                  setCategoryFilter(value);
                  setIsFilterActive(true);
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="party_payment">Party Payment</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="store_payment">Store Payment</SelectItem>
                  <SelectItem value="stock_send">Stock Send</SelectItem>
                  <SelectItem value="stock_receive">Stock Receive</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={clearFilters}
                title="Clear all filters"
                disabled={!isFilterActive}
                className="border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Serial No.</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Account</TableHead>
                <TableHead className="text-right">Credit</TableHead>
                <TableHead className="text-right">Debit</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="min-w-[200px]">Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {status === "loading" ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                  </TableCell>
                </TableRow>
              ) : status === "error" ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-24 text-center text-red-500"
                  >
                    Error: {error.message}
                  </TableCell>
                </TableRow>
              ) : filteredTransactions.length > 0 ? (
                <>
                  {filteredTransactions.map((transaction, index) => {
                    if (transaction._type === "account_transaction") {
                      return (
                        <TableRow
                          key={transaction.id}
                          onClick={() => navigate(`${transaction.id}`)}
                          className={`transaction-row hover:bg-blue-200 hover:border-blue-200 ${
                            selectedIndex === index ? "bg-muted" : ""
                          }`}
                          data-transaction-id={transaction.id}
                        >
                          <TableCell className="w-[80px]">
                            AT/{getAccountYear(transaction.date)}/
                            {transaction.serial_number}
                          </TableCell>
                          <TableCell>
                            {formatDateWithTime(transaction.date || transaction.created_at)}
                          </TableCell>
                          <TableCell>
                            {transaction.account?.name || "-"}
                          </TableCell>
                          <TableCell className="text-right text-green-600">
                            {/* want to formate in indian rupees ₹ */}
                            {transaction.type === "credit"
                              ? `₹${transaction.amount.toLocaleString("en-IN", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}`
                              : "-"}
                          </TableCell>
                          <TableCell className="text-right text-red-600">
                            {/* want to formate in indian rupees ₹ */}
                            {transaction.type === "debit"
                              ? `₹${transaction.amount.toLocaleString("en-IN", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}`
                              : "-"}
                          </TableCell>
                          <TableCell className="capitalize">
                            {transaction.category.replace(/_/g, " ")}
                          </TableCell>
                          <TableCell className="whitespace-pre-wrap break-words max-w-[300px]">
                            {transaction.description
                              ?.split(/(.{60})/)
                              .filter(Boolean)
                              .join("\n")}
                          </TableCell>
                          <TableCell
                            className={`text-right ${
                              transaction.type === "credit"
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {/* want to formate in indian rupees ₹ */}
                            {transaction.amount.toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                        </TableRow>
                      );
                    }
                  })}
                  <TableRow ref={ref}>
                    <TableCell colSpan={8} className="h-24 text-center">
                      {isFetchingNextPage ? (
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                      ) : hasNextPage ? (
                        "Load more"
                      ) : (
                        "No more transactions"
                      )}
                    </TableCell>
                  </TableRow>
                </>
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    No transactions found matching your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
