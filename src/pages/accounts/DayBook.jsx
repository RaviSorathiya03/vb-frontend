import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import {
  billList,
  getAccountTransactions,
  getDayBookTransactions,
} from "@/services/api";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useRef, useCallback } from "react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateWithTime } from "@/utils/customeDateFormate";

export default function DayBook() {
  const { storeId } = useParams();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const navigate = useNavigate();
  // Helper function to get start and end of day
  const getDayRange = (date) => {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return { startOfDay, endOfDay };
  };

  const { startOfDay, endOfDay } = getDayRange(selectedDate);
  const limit = 100; // Default limit for infinite scroll

  // Optimize queries with better caching and stale time
  const {
    data,
    isLoading: isSummaryLoading,
    error,
  } = useQuery({
    queryKey: ["day-book", storeId, selectedDate.toISOString().split("T")[0]],
    queryFn: () =>
      getDayBookTransactions(storeId, {
        date: selectedDate.toISOString(),
      }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });

  const {
    data: accountTransactionsData,
    isLoading: isAccountLoading,
    isFetchingNextPage: isAccountFetchingNextPage,
    hasNextPage: hasAccountNextPage,
    fetchNextPage: fetchNextAccountPage,
  } = useInfiniteQuery({
    queryKey: [
      "list-all-Account-transactions-day-book",
      storeId,
      selectedDate.toISOString().split("T")[0],
    ],
    queryFn: ({ pageParam = 0 }) => {
      const parms = {
        store_id: storeId,
        from: startOfDay.toISOString(),
        to: endOfDay.toISOString(),
        limit,
        offset: pageParam * limit,
      };
      return getAccountTransactions(parms);
    },
    getNextPageParam: (lastPage, allPages) => {
      // If the last page has fewer items than the limit, we've reached the end
      return lastPage && lastPage.length === limit
        ? allPages.length
        : undefined;
    },
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  });

  const {
    data: businessTransactionsData,
    isLoading: isTransactionLoading,
    isFetchingNextPage: isTransactionFetchingNextPage,
    hasNextPage: hasTransactionNextPage,
    fetchNextPage: fetchNextTransactionPage,
  } = useInfiniteQuery({
    queryKey: [
      "list-all-transactions-day-book",
      storeId,
      selectedDate.toISOString().split("T")[0],
    ],
    queryFn: ({ pageParam = 0 }) => {
      const parms = {
        from: startOfDay.toISOString(),
        to: endOfDay.toISOString(),
        limit,
        offset: pageParam * limit,
      };
      return billList(storeId, parms);
    },
    getNextPageParam: (lastPage, allPages) => {
      // If the last page has fewer items than the limit, we've reached the end
      return lastPage && lastPage.length === limit
        ? allPages.length
        : undefined;
    },
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  });

  const isLoading =
    isSummaryLoading || isAccountLoading || isTransactionLoading;

  // Intersection Observer refs for infinite scroll
  const accountObserverRef = useRef();
  const transactionObserverRef = useRef();

  // Intersection Observer callbacks
  const accountLastElementRef = useCallback(
    (node) => {
      if (isAccountLoading) return;
      if (accountObserverRef.current) accountObserverRef.current.disconnect();
      accountObserverRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasAccountNextPage) {
          fetchNextAccountPage();
        }
      });
      if (node) accountObserverRef.current.observe(node);
    },
    [isAccountLoading, hasAccountNextPage, fetchNextAccountPage]
  );

  const transactionLastElementRef = useCallback(
    (node) => {
      if (isTransactionLoading) return;
      if (transactionObserverRef.current)
        transactionObserverRef.current.disconnect();
      transactionObserverRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasTransactionNextPage) {
          fetchNextTransactionPage();
        }
      });
      if (node) transactionObserverRef.current.observe(node);
    },
    [isTransactionLoading, hasTransactionNextPage, fetchNextTransactionPage]
  );

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-red-500 text-center">Error: {error.message}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-2 space-y-2">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Day Book</h1>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-[240px] justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {selectedDate ? (
                  format(selectedDate, "PPP")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <Badge variant="outline">{format(selectedDate, "dd/MM/yyyy")}</Badge>
        </div>
      </div>

      {/* Summary Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Summary</CardTitle>
        </CardHeader>
        <CardContent>
          {isSummaryLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="text-center p-4 bg-gray-50 rounded-lg">
                  <Skeleton className="h-8 w-24 mx-auto mb-2" />
                  <Skeleton className="h-4 w-16 mx-auto" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  ₹{data?.total_sales_amount?.toLocaleString() || "0"}
                </div>
                <div className="text-sm text-gray-600">
                  Sales ({data?.total_sales_count || 0})
                </div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  ₹{data?.total_purchases_amount?.toLocaleString() || "0"}
                </div>
                <div className="text-sm text-gray-600">
                  Purchases ({data?.total_purchases_count || 0})
                </div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  ₹{data?.total_sale_returns_amount?.toLocaleString() || "0"}
                </div>
                <div className="text-sm text-gray-600">
                  Returns ({data?.total_sale_returns_count || 0})
                </div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  ₹
                  {data?.total_purchase_returns_amount?.toLocaleString() || "0"}
                </div>
                <div className="text-sm text-gray-600">
                  Purchase Returns ({data?.total_purchase_returns_count || 0})
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Account Balance */}
      <Card>
        <CardHeader>
          <CardTitle>Account Balance</CardTitle>
        </CardHeader>
        <CardContent>
          {isSummaryLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <div className="grid grid-cols-2 gap-4">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                      Name
                    </th>
                 
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                      Total Debit Balance
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                      Total Credit Balance
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                      Opening Balance
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                      Closing Balance
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data?.account_with_credit_debit_balance?.map((account) => (
                    <tr key={account.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-medium font-medium text-gray-900">
                        {account.name}
                        <br />
                        <span className="text-xs text-gray-500">
                          {account.holder_name}
                        </span>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-medium text-right text-red-600 font-medium">
                        ₹{account.total_debit_balance?.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-medium text-right text-green-600 font-medium">
                        ₹{account.total_credit_balance?.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-medium text-right text-gray-900 font-medium">
                        ₹{account.opening_balance?.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-medium text-right text-gray-900 font-medium">
                        ₹{account.closing_balance?.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Account Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Account Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {isAccountLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Skeleton className="h-5 w-16" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          ) : (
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
                      <TableHead>Name</TableHead>
                      <TableHead className="min-w-[200px]">
                        Description
                      </TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {accountTransactionsData?.pages?.flat().length > 0 ? (
                      accountTransactionsData.pages
                        .flat()
                        .map((transaction, index) => {
                          const getAccountYear = (date) => {
                            const billDate = new Date(date);
                            const month = billDate.getMonth();
                            const year = billDate.getFullYear();
                            return month < 3 ? year - 1 : year;
                          };

                          return (
                            <TableRow
                              key={transaction.id}
                              className="hover:bg-gray-50"
                              ref={
                                index ===
                                accountTransactionsData.pages.flat().length - 1
                                  ? accountLastElementRef
                                  : null
                              }
                            >
                              <TableCell className="w-[80px]">
                                AT/{getAccountYear(transaction.date)}/
                                {transaction.serial_number}
                              </TableCell>
                              <TableCell>
                                {formatDateWithTime(transaction.date || transaction.created_at)}
                              </TableCell>
                              <TableCell>
                                {transaction.account?.name || "CASH"}
                              </TableCell>
                              <TableCell className="text-right text-green-600">
                                {transaction.type === "credit"
                                  ? `₹${transaction.amount.toLocaleString(
                                      "en-IN",
                                      {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                      }
                                    )}`
                                  : "-"}
                              </TableCell>
                              <TableCell className="text-right text-red-600">
                                {transaction.type === "debit"
                                  ? `₹${transaction.amount.toLocaleString(
                                      "en-IN",
                                      {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                      }
                                    )}`
                                  : "-"}
                              </TableCell>
                              <TableCell
                                className="capitalize hover:cursor-pointer hover:text-blue-500"
                                onClick={() => {
                                  if (transaction?.associated_party) {
                                    if (
                                      transaction?.associated_party?.type ===
                                      "supplier"
                                    ) {
                                      navigate(
                                        `/stores/${storeId}/parties/${transaction?.associated_party?.id}`
                                      );
                                    } else {
                                      navigate(
                                        `/stores/${storeId}/clients/${transaction?.associated_party?.id}`
                                      );
                                    }
                                  } else if (transaction?.associated_store) {
                                    navigate(
                                      `/stores/${storeId}/parties/${transaction?.associated_party?.id}`
                                    );
                                  }
                                }}
                              >
                                {transaction?.associated_party?.name ||
                                  transaction?.associated_store?.name ||
                                  transaction.category.replace(/_/g, " ")}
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
                                ₹
                                {transaction.amount.toLocaleString("en-IN", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </TableCell>
                            </TableRow>
                          );
                        })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="h-24 text-center">
                          No account transactions found for this date.
                        </TableCell>
                      </TableRow>
                    )}

                    {/* Loading indicator for infinite scroll */}
                    {isAccountFetchingNextPage && (
                      <TableRow>
                        <TableCell colSpan={8} className="h-16 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Loading more transactions...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Business Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Business Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {isTransactionLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Skeleton className="h-5 w-16" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bill No</TableHead>
                      <TableHead>Client Name</TableHead>
                      <TableHead>Client Number</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Bill Type</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {businessTransactionsData?.pages?.flat().length > 0 ? (
                      businessTransactionsData.pages
                        .flat()
                        .map((transaction, index) => {
                          // Function to get account year (April to April)
                          const getAccountYear = (date) => {
                            const billDate = new Date(date);
                            const month = billDate.getMonth();
                            const year = billDate.getFullYear();
                            return month < 3 ? year - 1 : year;
                          };

                          // Function to format bill number
                          const formatBillNumber = (bill) => {
                            const accountYear = getAccountYear(
                              bill.date || bill.created_at
                            );
                            const serialNumber = bill.serial_number;

                            switch (bill.type) {
                              case "purchase":
                                return `PI/${accountYear}/${serialNumber}`;
                              case "purchase_return":
                                return `PRI/${accountYear}/${serialNumber}`;
                              case "sale":
                                return `SI/${accountYear}/${serialNumber}`;
                              case "sale_return":
                                return `SRI/${accountYear}/${serialNumber}`;
                              case "stock_send":
                                return `ST/${accountYear}/${serialNumber}`;
                              case "stock_receive":
                                return `SR/${accountYear}/${serialNumber}`;
                              default:
                                return serialNumber;
                            }
                          };

                          return (
                            <TableRow
                              key={transaction.id}
                              className="hover:bg-gray-50"
                              ref={
                                index ===
                                businessTransactionsData.pages.flat().length - 1
                                  ? transactionLastElementRef
                                  : null
                              }
                            >
                              <TableCell>
                                {formatBillNumber(transaction)}
                              </TableCell>
                              <TableCell>
                                {transaction.party?.name || "-"}
                              </TableCell>
                              <TableCell>
                                {transaction.party?.phone_number || "-"}
                              </TableCell>
                              <TableCell>
                                {formatDateWithTime(transaction.date || transaction.created_at)}
                              </TableCell>
                              <TableCell className="capitalize">
                                {transaction.type.replace(/_/g, " ")}
                              </TableCell>
                              <TableCell className="text-right">
                                ₹
                                {transaction.total?.toLocaleString("en-IN", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </TableCell>
                            </TableRow>
                          );
                        })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          No business transactions found for this date.
                        </TableCell>
                      </TableRow>
                    )}

                    {/* Loading indicator for infinite scroll */}
                    {isTransactionFetchingNextPage && (
                      <TableRow>
                        <TableCell colSpan={6} className="h-16 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Loading more transactions...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
