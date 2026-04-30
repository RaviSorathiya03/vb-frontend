// use clientcreditmodal to add money to the employee account

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { getEmployeeTransactions } from "@/services/api";
import ClientCreditModal from "@/components/modals/ClientCreditModal";
import ClientDebitModal from "@/components/modals/ClientDebitModal";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { format, startOfDay, endOfDay } from "date-fns";
import { useInView } from "react-intersection-observer";
import { Switch } from "@/components/ui/switch";
import { useAppContext } from "@/context/AppContext";
import { getAccountYear } from "@/utils/formateBillNumber/formateBillNumber";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { useNavigate, useParams } from "react-router-dom";

export default function AccountSalary({ employeeId }) {
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [isDebitModalOpen, setIsDebitModalOpen] = useState(false);
  const { ref, inView } = useInView();
  const { is_black } = useAppContext();
  const [keyboardIndex, setKeyboardIndex] = useState(0);
  const navigate = useNavigate();
  const { storeId } = useParams();
  const [filters, setFilters] = useState({
    type: "all",
    dateRange: {
      from: undefined,
      to: undefined,
    },
  });

  const [pagination, setPagination] = useState({
    limit: 20,
    offset: 0,
  });

  const {
    data: transactionsData,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["employee-transactions", employeeId, filters, pagination],
    queryFn: async ({ pageParam = 0 }) => {
      const params = {
        limit: pagination.limit,
        offset: pageParam,
      };

      if (filters.type !== "all") {
        params.type = filters.type;
      }
      params.is_black = filters.is_black;

      if (filters.dateRange.from) {
        params.from = format(startOfDay(filters.dateRange.from), "yyyy-MM-dd");
      }
      if (filters.dateRange.to) {
        params.to = format(endOfDay(filters.dateRange.to), "yyyy-MM-dd");
      }

      const response = await getEmployeeTransactions(employeeId, params);
      // Handle different response structures
      if (Array.isArray(response)) return response;
      if (response?.data && Array.isArray(response.data)) return response.data;
      if (response?.transactions && Array.isArray(response.transactions))
        return response.transactions;
      return [];
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.length < pagination.limit) return undefined;
      return allPages.length * pagination.limit;
    },
    initialPageParam: 0,
    enabled: !!employeeId,
  });

  const transactions = useMemo(() => {
    if (!transactionsData?.pages) return [];
    return transactionsData.pages.flat();
  }, [transactionsData]);

  console.log(transactionsData);

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleFilterChange = (key, value) => {
    if (key === "dateRange") {
      if (value.from && value.to) {
        setFilters((prev) => ({ ...prev, dateRange: value }));
        setPagination((prev) => ({ ...prev, offset: 0 }));
      }
    } else {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setPagination((prev) => ({ ...prev, offset: 0 }));
    }
  };

  const clearFilters = () => {
    setFilters({
      type: "all",
      dateRange: {
        from: undefined,
        to: undefined,
      },
    });
    setPagination((prev) => ({ ...prev, offset: 0 }));
  };

  useEffect(() => {
    if (transactions.length > 0) {
      setKeyboardIndex(0);
    }
  }, [transactions]);

  const { selectedIndex } = useKeyboardNavigation({
    selector: ".transaction-row",
    onNavigate: (element) => {
      const transactionId = element.dataset.transactionId;
      if (transactionId) {
        navigate(
          `/stores/${storeId}/accounts/all-transactions/${transactionId}`
        );
      }
    },
    enabled: transactions.length > 0,
    initialIndex: keyboardIndex,
    onIndexChange: (index) => {
      setKeyboardIndex(index);
    },
  });

  return (
    <div className="flex flex-col gap-2 border rounded-md p-2 bg-white mb-2 shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-muted-foreground" />
          <span className="text-lg font-bold">Salary Account</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-2 text-green-600 hover:text-green-600 hover:bg-green-50"
            onClick={() => setIsCreditModalOpen(true)}
          >
            <ArrowDownCircle className="h-4 w-4" />
            <span>Receive</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-2 text-red-600 hover:text-red-600 hover:bg-red-50"
            onClick={() => setIsDebitModalOpen(true)}
          >
            <ArrowUpCircle className="h-4 w-4" />
            <span>Pay</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between flex-wrap gap-2 px-4 pt-4 pb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <DateRangePicker
            value={{
              from: filters.dateRange.from
                ? new Date(filters.dateRange.from)
                : undefined,
              to: filters.dateRange.to
                ? new Date(filters.dateRange.to)
                : undefined,
            }}
            onChange={(range) => {
              setFilters((prev) => ({
                ...prev,
                dateRange: {
                  from: range?.from ? range.from.toISOString() : null,
                  to: range?.to ? range.to.toISOString() : null,
                },
              }));
            }}
          />

          <Select
            value={filters.type}
            onValueChange={(value) => handleFilterChange("type", value)}
          >
            <SelectTrigger className="w-[140px] sm:w-[160px]">
              <SelectValue placeholder="Transaction Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="credit">Credit</SelectItem>
              <SelectItem value="debit">Debit</SelectItem>
            </SelectContent>
          </Select>

          {is_black && (
            <div className="flex items-center gap-2">
              <Switch
                id="is_black"
                checked={filters.is_black}
                onCheckedChange={(checked) =>
                  handleFilterChange("is_black", checked)
                }
                className="data-[state=checked]:bg-blue-600"
              />
              <label
                htmlFor="is_black"
                className="text-xs select-none cursor-pointer"
              >
                રામ ભરોસે
              </label>
            </div>
          )}

          <Button
            variant="outline"
            onClick={clearFilters}
            disabled={
              filters.type === "all" &&
              !filters.is_black &&
              !filters.dateRange.from &&
              !filters.dateRange.to
            }
          >
            Clear Filters
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : isError ? (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Error loading transactions: {error.message}
              <Button
                variant="link"
                onClick={() => refetch()}
                className="p-0 h-auto ml-2"
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : transactions.length > 0 ? (
          <div className="w-full overflow-x-auto overflow-y-auto md:h-[calc(100vh-385px)] lg:h-[calc(100vh-385px)] border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Receipt No.</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Credit</TableHead>
                  <TableHead className="text-right">Debit</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction, index) => (
                  <TableRow
                    key={transaction.id}
                    className={`transaction-row ${
                      index === selectedIndex ? "bg-muted" : ""
                    }`}
                    data-transaction-id={transaction.id}
                    onClick={() => {
                      navigate(
                        `/stores/${storeId}/accounts/all-transactions/${transaction.id}`
                      );
                    }}
                  >
                    <TableCell>
                      {is_black ? (
                        <span>
                          AT/
                          {getAccountYear(
                            transaction.date || transaction.created_at
                          )}
                          /{transaction.serial_number}
                        </span>
                      ) : (
                        <span>
                          AT/
                          {getAccountYear(
                            transaction.date || transaction.created_at
                          )}
                          /{transaction.serial_number}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(transaction.date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      {transaction.type === "credit" ? (
                        <span className="text-black">
                          ₹{transaction.amount}
                        </span>
                      ) : (
                        <span className="text-black">₹0</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {transaction.type === "debit" ? (
                        <span className="text-black">
                          ₹{transaction.amount}
                        </span>
                      ) : (
                        <span className="text-black">₹0</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {transaction.closing_balance}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div ref={ref} className="flex justify-center py-4">
              {isFetchingNextPage ? (
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              ) : hasNextPage ? (
                <Button variant="ghost" onClick={() => fetchNextPage()}>
                  Load More
                </Button>
              ) : transactions.length > 0 ? (
                <span className="text-muted-foreground">
                  No more transactions to load
                </span>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No transactions found. Use the buttons above to add transactions.
          </div>
        )}
      </div>

      <ClientCreditModal
        employeeId={employeeId}
        open={isCreditModalOpen}
        onOpenChange={setIsCreditModalOpen}
        typeOfUser="employee_payment"
      />

      <ClientDebitModal
        employeeId={employeeId}
        open={isDebitModalOpen}
        onOpenChange={setIsDebitModalOpen}
        typeOfUser="employee_payment"
      />
    </div>
  );
}
