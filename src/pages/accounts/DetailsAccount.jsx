"use client";

import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import {
  Loader2,
  AlertCircle,
  ArrowLeft,
  Search,
  Edit,
  Trash2,
} from "lucide-react";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CreditMoneyModal from "@/components/modals/CreditMoneyModal";
import DebitMoneyModal from "@/components/modals/DebitMoneyModal";
import {
  getAccountById,
  getTransactionsByAccountId,
  deleteTransaction,
} from "@/services/api";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { NoPermission } from "@/components/ui/no-permission";
import { useHasPermission } from "@/context/PermissionsContext";
import AddAccountModal from "@/components/modals/AddAccountModal";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { toast } from "react-hot-toast";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { formatDateWithTime } from "@/utils/customeDateFormate";

export default function AccountDetails() {
  const { storeId, accountId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [isDebitModalOpen, setIsDebitModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);

  const hasCreatePermission = useHasPermission(storeId, "store.account");
  const hasDeletePermission = useHasPermission(storeId, "transaction.delete");

  // Delete transaction mutation
  const deleteMutation = useMutation({
    mutationFn: (transactionId) => deleteTransaction(transactionId),
    onSuccess: () => {
      toast.success("Transaction deleted successfully");
      // Invalidate all accountTransactions queries for this account
      queryClient.invalidateQueries({
        queryKey: ["accountTransactions", storeId, accountId],
      });

      queryClient.invalidateQueries({
        queryKey: ["account", storeId, accountId],
      });

      setIsDeleteDialogOpen(false);
      setTransactionToDelete(null);
    },
    onError: (error) => {
      toast.error(
        `Failed to delete transaction: ${error.message || "Unknown error"}`
      );
    },
  });

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    if (transactionToDelete) {
      deleteMutation.mutate(transactionToDelete);
    }
  };

  // Handle delete button click
  const handleDelete = (transactionId, e) => {
    e.stopPropagation(); // Prevent row click navigation
    setTransactionToDelete(transactionId);
    setIsDeleteDialogOpen(true);
  };

  // Add keyboard shortcuts
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+c",
        action: () => setIsCreditModalOpen(true),
      },
      {
        key: "meta+c",
        action: () => setIsCreditModalOpen(true),
      },
      {
        key: "ctrl+e",
        action: () => setIsEditModalOpen(true),
      },
      {
        key: "meta+e",
        action: () => setIsEditModalOpen(true),
      },
      {
        key: "ctrl+d",
        action: () => setIsDebitModalOpen(true),
      },
      {
        key: "meta+d",
        action: () => setIsDebitModalOpen(true),
      },
      {
        key: "backspace",
        action: () => {
          if (
            document.activeElement.tagName !== "INPUT" &&
            document.activeElement.tagName !== "TEXTAREA"
          ) {
            navigate(-1);
          }
        },
      },
    ],
    enabled: true,
  });

  const [dateRange, setDateRange] = useState({ from: null, to: null });
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [limit] = useState(100); // Updated to 100 records per page

  const {
    data: account,
    isLoading: isLoadingAccount,
    isError: isAccountError,
    error: accountError,
  } = useQuery({
    queryKey: ["account", storeId, accountId],
    queryFn: () => getAccountById(accountId),
    select: (data) => {
      if (!data) return null;
      if (data.account) return data.account;
      return data;
    },
    enabled: !!storeId && !!accountId && hasCreatePermission,
  });

  const {
    data: transactionsData,
    isLoading: isLoadingTransactions,
    isError: isTransactionsError,
    error: transactionsError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["accountTransactions", storeId, accountId, categoryFilter, searchQuery, dateRange],
    queryFn: ({ pageParam = 0 }) =>
      getTransactionsByAccountId(
        accountId,
        {
          offset: pageParam,
          limit,
          category: categoryFilter || undefined,
          search: searchQuery || undefined,
          from: dateRange.from ? new Date(dateRange.from).toISOString() : undefined,
          to: dateRange.to ? new Date(dateRange.to).toISOString() : undefined,
        }
      ),
    getNextPageParam: (lastPage, allPages) => {
      const transactions = Array.isArray(lastPage)
        ? lastPage
        : lastPage.data || lastPage.transactions || [];
      if (transactions.length < limit) {
        return undefined;
      }
      return allPages.length * limit;
    },
    enabled: !!storeId && !!accountId && hasCreatePermission,
  });

  // Flatten the pages data
  const transactions =
    transactionsData?.pages.flatMap((page) =>
      Array.isArray(page) ? page : page.data || page.transactions || []
    ) || [];

  // Set up intersection observer for infinite scrolling
  const [loadMoreRef, isLoadMoreVisible] = useIntersectionObserver({
    threshold: 0.1,
    rootMargin: "100px",
  });

  // Fetch next page when the load more element is visible
  useEffect(() => {
    if (isLoadMoreVisible && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [isLoadMoreVisible, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Filter and sort transactions
  const { filteredTransactions, isFiltered } = useMemo(() => {
    if (!transactions.length) {
      return { filteredTransactions: [], isFiltered: false };
    }

    const filtered = [...transactions];
    let hasFilters = false;

    if (dateRange.from) {
      const start = new Date(dateRange.from);
      start.setHours(0, 0, 0, 0);
      hasFilters = true;
    }

    if (dateRange.to) {
      const end = new Date(dateRange.to);
      end.setHours(23, 59, 59, 999);
      hasFilters = true;
    }

    // Category filtering
    if (categoryFilter && categoryFilter !== "all") {
      hasFilters = true;
    }

    // Search filtering
    if (searchQuery) {
      hasFilters = true;
    }

    return { filteredTransactions: filtered, isFiltered: hasFilters };
  }, [transactions, dateRange, searchQuery, categoryFilter]);

  // Sort transactions by date (newest first)
  const sortedTransactions = filteredTransactions || [];

  const clearFilters = () => {
    setDateRange({ from: null, to: null });
    setSearchQuery("");
    setCategoryFilter("");
  };

  // Reset infinite query when filters change
  useEffect(() => {
    // Reset the infinite query to start from the beginning
    queryClient.resetQueries({
      queryKey: ["accountTransactions", storeId, accountId, categoryFilter, searchQuery, dateRange],
    });
  }, [categoryFilter, searchQuery, dateRange, queryClient, storeId, accountId]);

  const getAccountYear = (date) => {
    const billDate = new Date(date);
    const month = billDate.getMonth(); // 0-11 (0 is January)
    const year = billDate.getFullYear();

    // If month is before April (0-2), use previous year
    return month < 3 ? year - 1 : year;
  };

  const goBack = () => {
    navigate(-1);
  };

  const isLoading = isLoadingAccount || isLoadingTransactions;
  const isError = isAccountError || isTransactionsError;
  const error = accountError || transactionsError;

  if (!hasCreatePermission) {
    return (
      <NoPermission
        title="Account Access Restricted"
        message="You don't have permission to view this account. Please contact your administrator if you believe this is an error."
      />
    );
  }
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Error loading account details: {error.message}
          <Button variant="link" onClick={goBack} className="p-0 h-auto ml-2">
            Go Back
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!account) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Account not found
          <Button variant="link" onClick={goBack} className="p-0 h-auto ml-2">
            Go Back
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-2 gap-2">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">{account.name}</h1>
        </div>

        <div className="flex gap-2 items-center">
          <CreditMoneyModal
            accountId={accountId}
            openModal={isCreditModalOpen}
            onOpenChange={setIsCreditModalOpen}
          />
          <DebitMoneyModal
            accountId={accountId}
            openModal={isDebitModalOpen}
            onOpenChange={setIsDebitModalOpen}
          />
          <div>
            <Button onClick={() => setIsEditModalOpen(true)}>
              <Edit className="h-4 w-4" />
              <span>
                <u>E</u>dit
              </span>
            </Button>
          </div>
          <AddAccountModal
            accountId={accountId}
            openModal={isEditModalOpen}
            onOpenChange={setIsEditModalOpen}
            account={account}
          />
        </div>
      </div>
      {/* Account Details Section */}
      <div className="border rounded-md  p-6 shadow-sm mb-2">
        <div
          className={`text-3xl font-bold mb-6 ${
            account.balance <= 0 ? "text-red-500" : "text-green-600"
          }`}
        >
          {/* want to formate in indian rupees ₹ */}₹
          {account.balance.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
          <span
            className={`ml-4 px-3 py-1 rounded-full text-xs font-semibold ${
              account.type === "saving"
                ? "bg-blue-50 text-primary"
                : "bg-green-50 text-green-600"
            }`}
          >
            {account.type === "saving" ? "Savings" : "Current"}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 text-sm">
            <div className="flex gap-2">
              <span className="text-muted-foreground">Account Number:</span>
              <span className="font-medium">
                {account.account_number || "—"}
              </span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground">IFSC Code:</span>
              <span className="font-medium">{account.ifsc_code || "—"}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground">Bank:</span>
              <span className="font-medium">{account.bank || "—"}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground">Opening Balance:</span>
              <span className="font-medium">
                {account.opening_balance || "0"}
              </span>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex gap-2">
              <span className="text-muted-foreground">Branch:</span>
              <span className="font-medium">{account.branch || "—"}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground">UPI ID:</span>
              <span className="font-medium">{account.upi_id || "—"}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground">Account Holder:</span>
              <span className="font-medium">{account.holder_name || "—"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History Section */}
      <div className="border rounded-md  p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Transaction History</h2>
        </div>
        <div className="flex flex-row items-center gap-2 mb-4 w-full">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
            {/* Optionally add a search icon here if desired */}
          </div>
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="party_payment">Party Payment</SelectItem>
              <SelectItem value="store_payment">Store Payment</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
              <SelectItem value="other">Other</SelectItem>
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
        {sortedTransactions.length > 0 ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Receipt No.</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Credit</TableHead>
                  <TableHead className="text-right">Debit</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  {hasDeletePermission && (
                    <TableHead className="text-center">Actions</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTransactions.map((transaction, index) => (
                  <TableRow
                    key={
                      transaction.id ||
                      transaction.transaction_id ||
                      `transaction-${index}`
                    }
                    onClick={() =>
                      navigate(
                        `/stores/${storeId}/accounts/all-transactions/${transaction.id}`
                      )
                    }
                    className="cursor-pointer hover:bg-blue-200 hover:border-blue-200"
                  >
                    <TableCell>
                      AT/
                      {getAccountYear(transaction.date || transaction.created_at)}
                      /{transaction.serial_number || "—"}
                    </TableCell>
                    <TableCell>
                      {formatDateWithTime(transaction.date || transaction.created_at)}
                    </TableCell>
                    <TableCell>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            {transaction.category === "store_payment"
                              ? "Direct Payment"
                              : transaction.category === "party_payment"
                              ? "Party Payment"
                              : transaction.category}
                          </TooltipTrigger>
                          <TooltipContent>
                            {transaction.category === "store_payment" &&
                              transaction.associated_store && (
                                <div className="text-sm bg-gray-500 rounded-md p-2 text-white">
                                  <div>
                                    Store: {transaction.associated_store.name}
                                  </div>
                                </div>
                              )}
                            {transaction.category === "party_payment" &&
                              transaction.associated_party && (
                                <div className="text-sm bg-gray-500 rounded-md p-2 text-white">
                                  <div>
                                    Name: {transaction.associated_party.name}
                                  </div>
                                  <div>
                                    Phone:{" "}
                                    {transaction.associated_party.phone_number}
                                  </div>
                                </div>
                              )}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell className="text-right">
                      {transaction.type === "credit" ? (
                        // want to formate in indian rupees ₹
                        <span className="text-black">
                          ₹
                          {transaction.amount.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      ) : (
                        <span className="text-black">₹0</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {transaction.type === "debit" ? (
                        <span className="text-black">
                          ₹
                          {transaction.amount.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      ) : (
                        <span className="text-black">₹0</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          transaction.closing_balance < 0
                            ? "text-red-500"
                            : "text-green-500"
                        }
                      >
                        {/* want to formate in indian rupees ₹ */}₹
                        {transaction.closing_balance.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </TableCell>
                    {hasDeletePermission && (
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 hover:bg-red-50 hover:text-red-600"
                          onClick={(e) => handleDelete(transaction.id, e)}
                          disabled={deleteMutation.isPending}
                        >
                          {deleteMutation.isPending &&
                          transactionToDelete === transaction.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5 text-red-500" />
                          )}
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {/* Summary Row */}
            <div className="border-t bg-gray-50">
              <Table>
                <TableBody>
                  <TableRow className="border-0">
                    <TableCell className="font-semibold text-gray-700">Total Summary</TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell className="text-right font-semibold text-success">
                      ₹{sortedTransactions.filter(t => t.type === "credit").reduce((sum, t) => sum + (t.amount || 0), 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-danger">
                      ₹{sortedTransactions.filter(t => t.type === "debit").reduce((sum, t) => sum + (t.amount || 0), 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-gray-700">
                      ₹{sortedTransactions.reduce((sum, t) => sum + (t.closing_balance || 0), 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </TableCell>
                    {hasDeletePermission && <TableCell></TableCell>}
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            {/* Load More Section */}
            {(hasNextPage || isFetchingNextPage) && (
              <div ref={loadMoreRef} className="w-full py-4 flex justify-center">
                {isFetchingNextPage ? (
                  <div className="flex items-center">
                    <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
                    <span>Loading more...</span>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">
                    Scroll to load more
                  </span>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            {isFiltered
              ? "No transactions found matching your filters."
              : "No transactions found for this account."}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete Transaction"
        description="Are you sure you want to delete this transaction? This action cannot be undone and will affect the account balance."
        onConfirm={handleDeleteConfirm}
        confirmText="Delete Transaction"
        confirmVariant="destructive"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
