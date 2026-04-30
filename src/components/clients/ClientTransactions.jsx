"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  AlertCircle,
  ArrowDownCircle,
  ArrowUpCircle,
  Download,
  FileText,
  Check,
  X,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import ClientCreditModal from "@/components/modals/ClientCreditModal";
import ClientDebitModal from "@/components/modals/ClientDebitModal";
import { getClientTransactionById, getClientTransactionDataForExcelOrPdf, getClientViseCategoryList } from "@/services/api";
import { useParams, useNavigate } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useInView } from "react-intersection-observer";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { useHasPermission } from "@/context/PermissionsContext";
import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate";
import ExcelExport from './ExcelExport';
import PDFExport from './PDFExport';
import { pdf } from '@react-pdf/renderer';
import { FileShareDialog } from '@/components/whatsappSend/FileShareDialog';

export default function ClientTransactions({
  client,
  isCreditModalOpen,
  setIsCreditModalOpen,
  isDebitModalOpen,
  setIsDebitModalOpen,
  openingBalance,
  currentBalance,
  clientName,
  clientPhone,
}) {
  const { clientId, storeId } = useParams();
  const navigate = useNavigate();
  const { ref, inView } = useInView();

  const queryClient = useQueryClient();

  const { data: clientViseCategoryList } = useQuery({
    queryKey: ["clientViseCategoryList", clientId],
    queryFn: () => getClientViseCategoryList(clientId),
  });

  console.log(clientViseCategoryList);

  const hasStoreAccountPermission = useHasPermission(storeId, "store.account");

  const [dateRange, setDateRange] = useState(null);

  const [filters, setFilters] = useState({
    type: "all",
    category: "all",
  });

  const [pagination, setPagination] = useState({
    limit: 20,
    offset: 0,
  });

  const [isPDFExporting, setIsPDFExporting] = useState(false);
  const [isExcelShareOpen, setIsExcelShareOpen] = useState(false);
  const [isPDFShareOpen, setIsPDFShareOpen] = useState(false);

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
    queryKey: [
      "clientTransactions",
      storeId,
      clientId,
      filters,
      pagination,
      dateRange,
    ],
    queryFn: async ({ pageParam = 0 }) => {
      const params = {
        limit: pagination.limit,
        offset: pageParam,
        store_id: storeId,
      };

      // Only add date parameters if both from and to dates are selected
      if (dateRange?.from && dateRange?.to) {
        params.from = dateRange.from.toISOString();
        params.to = dateRange.to.toISOString();
      }

      // Add filters only if they have values
      if (filters.type !== "all") {
        params.type = filters.type;
      }
      if (filters.category !== "all") {
        params.category = filters.category;
      }


      const response = await getClientTransactionById(clientId, params);
      return response;
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage?.length < pagination.limit) return undefined;
      return allPages.length * pagination.limit;
    },
    initialPageParam: 0,
    enabled: !!storeId && !!clientId,
  });

  // Flatten all pages of transactions
  const transactions = useMemo(() => {
    return transactionsData?.pages?.flat() || [];
  }, [transactionsData]);

  const getTransactionKey = useCallback(
    (transaction) => {
      if (transaction?.id) {
        return `${transaction._type || "unknown"}:${transaction.id}`;
      }
      return `${transaction._type || "unknown"}:sr:${transaction.serial_number || ""
        }:${transaction.date || transaction.created_at || ""}`;
    },
    []
  );

  const { data: allTransactionsForDue = [] } = useQuery({
    queryKey: [
      "clientTransactionsDueData",
      storeId,
      clientId,
    ],
    queryFn: async () => {
      const params = {
        store_id: storeId,
      };

      return getClientTransactionDataForExcelOrPdf(clientId, params);
    },
    enabled: !!storeId && !!clientId,
  });

  const { transactionsWithDueData, latestPendingSnapshot } = useMemo(() => {
    const millisecondsInDay = 24 * 60 * 60 * 1000;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const openingBalanceValue = Number(client?.opening_balance ?? openingBalance ?? 0);
    const clientCreatedAtDate = new Date(client?.created_at || "");
    const sourceTransactions = Array.isArray(allTransactionsForDue) && allTransactionsForDue.length > 0
      ? allTransactionsForDue
      : transactions;

    const getDaysFromToday = (rawDate) => {
      const parsedDate = new Date(rawDate || "");
      if (Number.isNaN(parsedDate.getTime())) return 0;
      parsedDate.setHours(0, 0, 0, 0);
      const dayDifference = Math.floor(
        (today.getTime() - parsedDate.getTime()) / millisecondsInDay
      );
      return Math.max(0, dayDifference);
    };

    const chronologicalTransactions = sourceTransactions
      .map((transaction) => {
        const primaryDate = new Date(transaction.date || transaction.created_at);
        const createdAtDate = new Date(transaction.created_at || transaction.date);
        const primaryTime = Number.isNaN(primaryDate.getTime()) ? 0 : primaryDate.getTime();
        const createdAtTime = Number.isNaN(createdAtDate.getTime())
          ? primaryTime
          : createdAtDate.getTime();

        return {
          transaction,
          key: getTransactionKey(transaction),
          primaryDate,
          primaryTime,
          createdAtTime,
        };
      })
      .sort((a, b) => {
        if (a.primaryTime !== b.primaryTime) return a.primaryTime - b.primaryTime;
        if (a.createdAtTime !== b.createdAtTime) return a.createdAtTime - b.createdAtTime;
        return String(a.transaction.id || "").localeCompare(String(b.transaction.id || ""));
      });

    const dueDataByKey = new Map();
    const dueDataById = new Map();
    const agedPendingByKey = new Map();
    const agedPendingById = new Map();

    const openingDueDate = !Number.isNaN(clientCreatedAtDate.getTime())
      ? clientCreatedAtDate
      : chronologicalTransactions[0]?.primaryDate;
    const totalUserPaymentAmount = chronologicalTransactions.reduce(
      (sum, { transaction }) => {
        // Any credit to the party behaves as a payment towards their due amount (e.g. party_payment, sale_return)
        const isUserPayment = transaction.type === "credit";
        return isUserPayment ? sum + Number(transaction.amount || 0) : sum;
      },
      0
    );
    // Rule requested:
    // 1) Start with total amount paid by party.
    // 2) Move from oldest to newest and subtract debit amounts.
    // 3) While remaining is >= 0, due is 0 and days is 0.
    // 4) Once remaining becomes < 0, due is abs(remaining) and days grow from that first pending row.
    let remainingPaymentAmount = Math.max(
      0,
      totalUserPaymentAmount + Math.max(0, openingBalanceValue)
    );
    let pendingStartDate = null;

    if (openingBalanceValue < 0) {
      remainingPaymentAmount -= Math.abs(openingBalanceValue);
      if (remainingPaymentAmount < 0) {
        pendingStartDate = openingDueDate;
      }
    }

    // First pass:   due amounts and due days
    chronologicalTransactions.forEach(({ transaction, key, primaryDate }) => {
      if (transaction.type === "debit") {
        remainingPaymentAmount -= Number(transaction.amount || 0);
      }

      const dueAmount = Math.max(0, -remainingPaymentAmount);

      if (dueAmount > 0 && !pendingStartDate) {
        pendingStartDate = primaryDate;
      }

      const dueDays = getDaysFromToday(primaryDate);

      dueDataByKey.set(key, {
        dueAmount,
        dueDays,
      });
      if (transaction.id) {
        dueDataById.set(String(transaction.id), {
          dueAmount,
          dueDays,
        });
      }
    });

    // Second pass: calculate aged pending amounts
    // For each transaction row showing X days: reference date = today - X days
    // This matches the backend's calculatePendingAmount: NOW() - INTERVAL 'X days'
    // Then calculate: sum of sales BEFORE reference date, minus ALL payments ever
    chronologicalTransactions.forEach(({ transaction, key, primaryDate }) => {
      const dueData = dueDataByKey.get(key);
      const dueDays = dueData?.dueDays || 0;

      // Reference date = today - dueDays (matches backend: NOW() - INTERVAL 'X days')
      const referenceDate = new Date(today);
      referenceDate.setDate(referenceDate.getDate() - dueDays);
      referenceDate.setHours(0, 0, 0, 0);

      // Sum of all sale (debit) amounts BEFORE the reference date
      let totalSalesBeforeRef = 0;
      chronologicalTransactions.forEach(({ transaction: txn, primaryDate: txnPrimaryDate }) => {
        const txnDate = new Date(txnPrimaryDate);
        txnDate.setHours(0, 0, 0, 0);

        if (txnDate <= referenceDate && txn.type === "debit") {
          totalSalesBeforeRef += Number(txn.amount || 0);
        }
      });

      // Pending = max(0, salesBeforeRef - allPayments)
      // This matches the backend: overdue_sales - (sale_returns + party_payments + opening_balance)
      const agedPendingAmount = Math.max(0, totalSalesBeforeRef - (totalUserPaymentAmount + openingBalanceValue));

      agedPendingByKey.set(key, agedPendingAmount);
      if (transaction.id) {
        agedPendingById.set(String(transaction.id), agedPendingAmount);
      }
    });

    const latestChronologicalTransaction =
      chronologicalTransactions[chronologicalTransactions.length - 1];
    const latestDueData = latestChronologicalTransaction
      ? dueDataByKey.get(latestChronologicalTransaction.key)
      : null;

    const latestDueAmount = Math.max(0, Number(latestDueData?.dueAmount || 0));
    const latestDueDays = Number.isFinite(Number(latestDueData?.dueDays))
      ? Number(latestDueData?.dueDays)
      : 0;
    const latestAgedPending = latestChronologicalTransaction
      ? (agedPendingByKey.get(latestChronologicalTransaction.key) ?? 0)
      : 0;

    const mappedTransactions = transactions.map((transaction) => {
      const rowDueData =
        (transaction.id ? dueDataById.get(String(transaction.id)) : undefined) ||
        dueDataByKey.get(getTransactionKey(transaction));

      const rowAgedPendingAmount =
        (transaction.id ? agedPendingById.get(String(transaction.id)) : undefined) ||
        agedPendingByKey.get(getTransactionKey(transaction));

      return {
        ...transaction,
        dueAmount: rowDueData?.dueAmount ?? 0,
        dueDays: rowDueData?.dueDays ?? 0,
        agedPendingAmount: rowAgedPendingAmount ?? 0,
      };
    });

    return {
      transactionsWithDueData: mappedTransactions,
      latestPendingSnapshot: {
        dueAmount: latestDueAmount,
        dueDays: latestDueDays,
        hasPending: latestDueAmount > 0,
        agedPendingAmount: latestAgedPending,
      },
    };
  }, [
    allTransactionsForDue,
    client?.created_at,
    client?.opening_balance,
    getTransactionKey,
    openingBalance,
    transactions,
  ]);

  // Load more when scroll to bottom
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, offset: 0 }));
  };

  const clearFilters = () => {
    setFilters({
      type: "all",
      category: "all",
    });
    setDateRange(null);
    setPagination((prev) => ({ ...prev, offset: 0 }));
  };
  const getAccountYear = (date) => {
    const billDate = new Date(date);
    const month = billDate.getMonth();
    const year = billDate.getFullYear();
    return month < 3 ? year - 1 : year;
  };
  const formatBillNumber = (bill) => {
    const accountYear = getAccountYear(bill.date || bill.created_at);
    const serialNumber = bill.serial_number;

    switch (bill.category) {
      case "purchase":
        return `PI/${accountYear}/${serialNumber}`;
      case "purchase_return":
        return `PRI/${accountYear}/${serialNumber}`;
      case "sale":
        return `SI/${accountYear}/${serialNumber}`;
      case "sale_return":
        return `SRI/${accountYear}/${serialNumber}`;
      case "stock_send":
        return `STR/${accountYear}/${serialNumber}`;
      case "stock_receive":
        return `STR/${accountYear}/${serialNumber}`;
      default:
        return serialNumber;
    }
  };


  // Export functions using separate components
  const { exportToExcel } = ExcelExport({
    clientId,
    storeId,
    clientName,
    dateRange,
    filters,
    getClientTransactionDataForExcelOrPdf,
    formatBillNumber,
    getAccountYear
  });

  const { exportToPDF, showPDF, setShowPDF, PDFDocument } = PDFExport({
    clientId,
    storeId,
    clientName,
    dateRange,
    filters,
    getClientTransactionDataForExcelOrPdf,
    formatBillNumber,
    getAccountYear,
    setIsPDFExporting
  });

  // PDF download handler
  const handlePDFDownload = async () => {
    try {
      setIsPDFExporting(true);
      const blob = await pdf(<PDFDocument />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${clientName}-${dateFormateDDMMYYYY(dateRange?.from || new Date())} - ${dateFormateDDMMYYYY(dateRange?.to || new Date())}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Error downloading PDF. Please try again.');
    } finally {
      setIsPDFExporting(false);
    }
  };

  const handleTransactionClick = (transaction) => {
    const { id, category, _type } = transaction;
    if (_type === "transaction") {
      navigate(`/stores/${storeId}/bills/${category}/${id}`);
    } else if (_type === "party_payment") {
      navigate(`/stores/${storeId}/accounts/all-transactions/${id}`);
    }
  };


  const { selectedIndex } = useKeyboardNavigation({
    selector: ".transaction-row",
    onNavigate: (element) => {
      const transactionId = element.dataset.transactionId;
      const transactionType = element.dataset.transactionType;
      const transactionCategory = element.dataset.transactionCategory;
      if (transactionId && transactionType && transactionCategory) {
        // Re-adding navigation logic here to ensure keyboard navigation still works as before
        if (transactionType === "transaction") {
          navigate(`/stores/${storeId}/bills/${transactionCategory}/${transactionId}`);
        } else if (transactionType === "party_payment") {
          navigate(`/stores/${storeId}/accounts/all-transactions/${transactionId}`);
        }
      }
    },
    enabled: true,
  });

  return (
    <div className="space-y-2">
      <div className=" rounded-lg border border-gray shadow-sm">
        <div className="p-2">
          {/* Header Section */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-2">
            <h2 className="text-lg font-semibold">Transactions</h2>
            <div className="flex gap-2 justify-end">
              {/* Export Buttons */}
              <Button
                variant="outline"
                onClick={() => setIsExcelShareOpen(true)}
                disabled={transactions.length === 0}
                className="border-green-500 hover:bg-green-50"
              >
                <Download className="h-4 w-4 mr-2" />
                Excel
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsPDFShareOpen(true)}
                disabled={transactions.length === 0}
                className="border-red-500 hover:bg-red-50"
              >
                <FileText className="h-4 w-4 mr-2" />
                PDF
              </Button>

              {hasStoreAccountPermission && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setIsCreditModalOpen(true)}
                  >
                    <ArrowDownCircle className="h-4 w-4 mr-2 text-success" />
                    <span>
                      <u>C</u>redit Money
                    </span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsDebitModalOpen(true)}
                  >
                    <ArrowUpCircle className="h-4 w-4 mr-2 text-danger" />
                    <span>
                      <u>D</u>ebit Money
                    </span>
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Filters Section */}
          <div className="flex flex-col sm:flex-row gap-2 items-end justify-end mb-6 w-full">
            <div className="flex gap-2 item-end justify-end">
              <Select
                value={filters.type}
                onValueChange={(value) => handleFilterChange("type", value)}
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
                value={filters.category}
                onValueChange={(value) => handleFilterChange("category", value)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="party_payment">Party Payment</SelectItem>
                  <SelectItem value="sale">Sale</SelectItem>
                  <SelectItem value="purchase">Purchase</SelectItem>
                  <SelectItem value="sale_return">Sale Return</SelectItem>
                  <SelectItem value="purchase_return">
                    Purchase Return
                  </SelectItem>
                </SelectContent>
              </Select>

            </div>
            <div className="flex gap-2 item-end justify-en">
              <DateRangePicker value={dateRange} onChange={setDateRange} />
              <Button
                variant="outline"
                onClick={clearFilters}
                disabled={
                  filters.type === "all" &&
                  filters.category === "all" &&
                  !dateRange
                }
                className="border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
              >
                Clear Filters
              </Button>
            </div>
          </div>

          {/* Transactions Table */}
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
            <div className="space-y-2">

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Receipt No.</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Account</TableHead>

                      <TableHead className="text-right">Credit</TableHead>
                      <TableHead className="text-right">Debit</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                      <TableHead className="text-right">Due Amount</TableHead>
                      <TableHead className="text-right">Due Days</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactionsWithDueData.map((transaction, index) => (
                      <TableRow
                        key={transaction.id || `transaction-${index}`}
                        className={`cursor-pointer  hover:bg-blue-200 hover:border-blue-200 transaction-row ${selectedIndex === index ? "bg-slate-100" : ""
                          }`}
                        data-transaction-id={transaction.id}
                        data-transaction-type={transaction._type}
                        data-transaction-category={transaction.category}
                        onClick={() => handleTransactionClick(transaction)}
                      >
                        <TableCell className="font-medium">
                          {transaction._type === "transaction"
                            ? formatBillNumber(transaction)
                            : `AT/${getAccountYear(
                              transaction.date || transaction.created_at
                            )}/${transaction.serial_number}`}
                        </TableCell>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                {dateFormateDDMMYYYY(transaction.date)}
                              </TooltipTrigger>
                              <TooltipContent className="bg-slate-800 text-white">
                                Created at:{" "}
                                {dateFormateDDMMYYYY(transaction.created_at)}
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell>
                          <span className="capitalize">
                            {transaction.category}
                          </span>
                        </TableCell>
                        <TableCell
                          onClick={(e) => {
                            e.stopPropagation();
                            if (transaction.account) {
                              navigate(
                                `/stores/${storeId}/accounts/${transaction.account.id}`
                              );
                            }
                          }}
                        >
                          {transaction.account?.name || "-"}
                        </TableCell>


                        <TableCell className="text-right">
                          {transaction.type === "credit" ? (
                            <span className="text-success">
                              {/* want to formate in indian rupees ₹ */}₹
                              {transaction.amount.toLocaleString("en-IN", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          ) : (
                            <span>₹0</span>
                          )}
                        </TableCell>

                        <TableCell className="text-right">
                          {transaction.type === "debit" ? (
                            <span className="text-danger">
                              {/* want to formate in indian rupees ₹ */}₹
                              {transaction.amount.toLocaleString("en-IN", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          ) : (
                            <span>₹0</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={
                              transaction.closing_balance < 0
                                ? "text-danger"
                                : "text-success"
                            }
                          >
                            {transaction.closing_balance.toLocaleString(
                              "en-IN",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={
                              transaction.agedPendingAmount > 0
                                ? "text-danger font-medium"
                                : "text-success font-medium"
                            }
                          >
                            ₹
                            {transaction.agedPendingAmount.toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-medium">
                            {transaction.dueDays <= 1 ? "Today" : transaction.dueDays === 2 ? "Yesterday" : `${transaction.dueDays} day`}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="border-0">
                      <TableCell className="font-semibold text-gray-700">
                        Total Summary
                      </TableCell>
                      <TableCell></TableCell>
                      <TableCell></TableCell>
                      <TableCell></TableCell>
                      <TableCell className="text-right font-semibold text-success">
                        ₹{(transactions
                          .filter(t => t.type === "credit")
                          .reduce((sum, t) => sum + (t.amount || 0), 0) + Number(client?.opening_balance ?? openingBalance ?? 0))
                          .toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-danger">
                        ₹{transactions
                          .filter(t => t.type === "debit")
                          .reduce((sum, t) => sum + (t.amount || 0), 0)
                          .toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                      </TableCell>
                      <TableCell></TableCell>
                      <TableCell
                        className={`text-right font-semibold ${latestPendingSnapshot.agedPendingAmount > 0
                          ? "text-danger"
                          : "text-success"
                          }`}
                      >
                        ₹
                        {latestPendingSnapshot.agedPendingAmount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-gray-700">
                        {latestPendingSnapshot.hasPending
                          ? (latestPendingSnapshot.dueDays <= 1 ? "Today" : latestPendingSnapshot.dueDays === 2 ? "Yesterday" : `${latestPendingSnapshot.dueDays} day(s)`)
                          : "Today"}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>

              </div>
              <div ref={ref} className="flex justify-center py-4">
                {isFetchingNextPage ? (
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                ) : hasNextPage ? (
                  <Button variant="ghost" onClick={() => fetchNextPage()}>
                    Load More
                  </Button>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              No transactions found for the selected filters.
            </div>
          )}
        </div>
      </div>

      <ClientCreditModal
        clientId={clientId}
        open={isCreditModalOpen}
        onOpenChange={setIsCreditModalOpen}
      />
      <ClientDebitModal
        clientId={clientId}
        open={isDebitModalOpen}
        onOpenChange={setIsDebitModalOpen}
      />

      <FileShareDialog
        open={isExcelShareOpen}
        onOpenChange={setIsExcelShareOpen}
        data={{ clientId, party: { id: clientId } }}
        fileType="excel"
        fileName={`${clientName}-transactions-${dateFormateDDMMYYYY(dateRange?.from || new Date())}-${dateFormateDDMMYYYY(dateRange?.to || new Date())}.xlsx`}
        clientName={clientName}
        clientPhone={clientPhone || undefined}
        onGenerateFile={async () => {
          try {
            // Get all transactions without pagination for export
            const params = { store_id: storeId };

            if (dateRange?.from && dateRange?.to) {
              params.from = dateRange.from.toISOString();
              params.to = dateRange.to.toISOString();
            }

            if (filters.type !== "all") {
              params.type = filters.type;
            }
            if (filters.category !== "all") {
              params.category = filters.category;
            }
            if (filters.source !== "all") {
              params.source = filters.source;
            }

            console.log('Excel export params:', params);
            const response = await getClientTransactionDataForExcelOrPdf(clientId, params);
            console.log('Excel export response:', response);

            if (response && response.length > 0) {
              // Import XLSX dynamically to avoid SSR issues
              const XLSX = await import('xlsx');

              // Prepare data for Excel
              const excelData = response.map((transaction, index) => ({
                'Sr. No.': index + 1,
                'Receipt No.': transaction._type === "transaction"
                  ? formatBillNumber(transaction)
                  : `AT/${getAccountYear(transaction.date || transaction.created_at)}/${transaction.serial_number}`,
                'Date': dateFormateDDMMYYYY(transaction.date),
                'Category': transaction.category?.charAt(0).toUpperCase() + transaction.category?.slice(1),
                'Account': transaction.account?.name || '-',
                'Credit': transaction.type === "credit" ? (transaction.amount || 0) : 0,
                'Debit': transaction.type === "debit" ? (transaction.amount || 0) : 0,
                'Balance': transaction.closing_balance || 0,
                'Status': transaction.status || 'Accepted',
                'Source': transaction.from || 'Web',
                'Description': transaction.description || '-'
              }));

              // Add summary row
              const totalCredit = response.filter(t => t.type === "credit").reduce((sum, t) => sum + (t.amount || 0), 0);
              const totalDebit = response.filter(t => t.type === "debit").reduce((sum, t) => sum + (t.amount || 0), 0);

              excelData.push({
                'Sr. No.': '',
                'Receipt No.': 'TOTAL SUMMARY',
                'Date': '',
                'Category': '',
                'Account': '',
                'Credit': totalCredit,
                'Debit': totalDebit,
                'Balance': '',
                'Description': ''
              });

              console.log('Excel data prepared:', excelData);

              const ws = XLSX.utils.json_to_sheet(excelData);
              const wb = XLSX.utils.book_new();
              XLSX.utils.book_append_sheet(wb, ws, "Transactions");

              // Auto-size columns
              const colWidths = [
                { wch: 8 },   // Sr. No.
                { wch: 20 },  // Receipt No.
                { wch: 12 },  // Date
                { wch: 15 },  // Category
                { wch: 20 },  // Account
                { wch: 15 },  // Credit
                { wch: 15 },  // Debit
                { wch: 15 },  // Balance
                { wch: 25 }   // Description
              ];
              ws['!cols'] = colWidths;

              // Generate blob instead of writing to file
              const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
              console.log('Excel buffer generated, size:', excelBuffer.length);

              const blob = new Blob([excelBuffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
              });
              console.log('Excel blob created, size:', blob.size);
              return blob;
            } else {
              throw new Error('No data available for export');
            }
          } catch (error) {
            console.error('Error generating Excel file:', error);
            throw new Error(`Failed to generate Excel file: ${error.message}`);
          }
        }}
      />

      {/* PDF Share Dialog */}
      <FileShareDialog
        open={isPDFShareOpen}
        onOpenChange={setIsPDFShareOpen}
        data={{ clientId, party: { id: clientId } }}
        fileType="pdf"
        fileName={`${clientName}-transactions-${dateFormateDDMMYYYY(dateRange?.from || new Date())}-${dateFormateDDMMYYYY(dateRange?.to || new Date())}.pdf`}
        clientName={clientName}
        clientPhone={clientPhone || undefined}
        onGenerateFile={async () => {
          // Generate PDF using the existing PDF component
          const pdfBlob = await pdf(<PDFDocument />).toBlob();
          return pdfBlob;
        }}
      />
    </div>
  );
}
