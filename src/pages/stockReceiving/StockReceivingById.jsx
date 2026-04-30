"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Trash2,
  Share2,
  FileText,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  getStockTransferById,
  updateStockTransferStatus,
  deleteStockTransferById,
  getBillById,
} from "@/services/api";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { CompleteOrRejectPopUp } from "@/components/StockTransferReceiving/CompleteOrRejectPopUp";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import BillListOfStockTransfer from "@/components/stock-transfer/BillListOfStockTransfer";
import DownloadPrintStockTransfer from "@/components/stock-transfer/DownloadPrintStockTransfer";

const getAccountYear = (date) => {
  const billDate = new Date(date);
  const month = billDate.getMonth(); // 0-11 (0 is January)
  const year = billDate.getFullYear();

  // If month is before April (0-2), use previous year
  return month < 3 ? year - 1 : year;
};

export default function StockReceivingById() {
  const { stockReceivingId, storeId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);

  const hasReadPermission = useHasPermission(storeId, "stockTransfer.read");
  const hasUpdatePermission = useHasPermission(storeId, "stockTransfer.update");
  const hasDeletePermission = useHasPermission(storeId, "stockTransfer.delete");
  const hasReadPurchasePricePermission = useHasPermission(
    storeId,
    "purchasePrice.read"
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === "Backspace" &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        navigate(-1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  const shareViaWhatsApp = () => {
    const transferData = stockTransfer;
    const transferNumber = transferData.id;
    const senderStore = transferData.sender_store.name;
    const receiverStore = transferData.receiver_store.name;
    const shareText = `Stock Transfer #${transferNumber} from ${senderStore} to ${receiverStore}`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(whatsappUrl, "_blank");
    toast.success("Opening WhatsApp to share transfer details");
  };

  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+d",
        action: () => {
          if (!isLocked) {
            setIsDeleteDialogOpen(true);
          }
        },
      },
      {
        key: "meta+d",
        action: () => {
          if (!isLocked) {
            setIsDeleteDialogOpen(true);
          }
        },
      },
      {
        key: "ctrl+s",
        action: shareViaWhatsApp,
      },
      {
        key: "meta+s",
        action: shareViaWhatsApp,
      },
      {
        key: "ctrl+p",
        action: () => handleViewBill("purchase"),
      },
      {
        key: "meta+p",
        action: () => handleViewBill("purchase"),
      },
      {
        key: "ctrl+b",
        action: () => handleViewBill("sale"),
      },
      {
        key: "meta+b",
        action: () => handleViewBill("sale"),
      },
      {
        key: "ctrl+c",
        action: () => {
          if (isLocked) {
            setIsCompleteDialogOpen(true);
          }
        },
      },
      {
        key: "meta+c",
        action: () => {
          if (isLocked) {
            setIsCompleteDialogOpen(true);
          }
        },
      },
      {
        key: "ctrl+r",
        action: () => {
          if (isLocked) {
            setIsRejectDialogOpen(true);
          }
        },
      },
      {
        key: "meta+r",
        action: () => {
          if (isLocked) {
            setIsRejectDialogOpen(true);
          }
        },
      },
    ],
    enabled: true,
  });

  const {
    data: stockTransfer,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["stockTransfer", stockReceivingId],
    queryFn: () => getStockTransferById(stockReceivingId),
    enabled: !!stockReceivingId && hasReadPermission,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ status, message }) =>
      updateStockTransferStatus(stockReceivingId, { status, message }),
    onSuccess: () => {
      queryClient.invalidateQueries(["stockTransfer", stockReceivingId]);
      toast.success(
        `Stock transfer ${
          status === "completed" ? "completed" : "rejected"
        } successfully`
      );
      navigate(-1);
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to update stock transfer status");
    },
  });

  const deleteTransferMutation = useMutation({
    mutationFn: () => deleteStockTransferById(stockReceivingId),
    onSuccess: () => {
      toast.success("Stock transfer deleted successfully");
      queryClient.invalidateQueries(["stockTransfers", storeId]);
      navigate(-1);
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to delete stock transfer");
    },
  });

  const handleViewBill = (type) => {
    const transactionId =
      type === "sale"
        ? stockTransfer.sale_transaction_id
        : stockTransfer.purchase_transaction_id;

    if (!transactionId) {
      toast.error(
        `${type === "sale" ? "Sale" : "Purchase"} bill not generated yet`
      );
      return;
    }

    navigate(`/stores/${storeId}/bills/${type}/${transactionId}`);
  };

  const handleComplete = () => {
    updateStatusMutation.mutate({
      status: "completed",
      message: "Stock transfer completed successfully",
    });
  };

  const handleReject = (remarks) => {
    updateStatusMutation.mutate({
      status: "rejected",
      message: remarks,
    });
  };

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Stock Transfer Access Restricted"
        message="You don't have permission to view this stock transfer. Please contact your administrator if you believe this is an error."
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700">
          <p>
            Failed to load stock transfer details:{" "}
            {error?.message || "Unknown error"}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="underline mt-2"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "completed":
        return "bg-blue-100 text-primary";
      case "inventory_locked":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            });
  };

  const isLocked = stockTransfer.status === "inventory_locked";

  return (
    <div className="space-y-2">
      {/* Header Section */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between mb-4">
        <div className="flex items-center">
          <Button
            variant="outline"
            size="icon"
            className="mr-4"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold ml-10 md:ml-0">
            STR/{getAccountYear(stockTransfer.created_at)}/
            {stockTransfer.serial_number || "0000"}
          </h1>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          {/* Transfer Header */}
          <div className="mb-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between">
              <div>
                <div className="mt-2 space-y-1 text-sm">
                  <p>
                    <span className="font-medium">Status:</span>{" "}
                    <Badge className={getStatusColor(stockTransfer.status)}>
                      {stockTransfer.status}
                    </Badge>
                  </p>
                  <p>
                    <span className="font-medium">Sender:</span>{" "}
                    {stockTransfer.sender_store.name}
                  </p>
                  <p>
                    <span className="font-medium">Receiver:</span>{" "}
                    {stockTransfer.receiver_store.name}
                  </p>
                  <p>
                    <span className="font-medium">Created:</span>{" "}
                    {formatDate(stockTransfer.created_at)}
                  </p>
                  <p>
                    <span className="font-medium">Updated:</span>{" "}
                    {formatDate(stockTransfer.updated_at)}
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
                {isLocked && hasUpdatePermission ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                      onClick={() => setIsCompleteDialogOpen(true)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <CheckCircle className="h-3.5 w-3.5 mr-1" />
                      <span>
                        <u>C</u>omplete
                      </span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                      onClick={() => setIsRejectDialogOpen(true)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <XCircle className="h-3.5 w-3.5 mr-1" />
                      <span>
                        <u>R</u>eject
                      </span>
                    </Button>
                  </>
                ) : (
                  hasDeletePermission && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setIsDeleteDialogOpen(true)}
                        disabled={deleteTransferMutation.isPending}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" />
                        <span>
                          <u>D</u>elete
                        </span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8"
                        onClick={shareViaWhatsApp}
                      >
                        <Share2 className="h-3.5 w-3.5 mr-1" />
                        <span>
                          <u>S</u>hare
                        </span>
                      </Button>
                    </>
                  )
                )}
                {/* Download / Print stock transfer items */}
                <DownloadPrintStockTransfer
                  header={{
                    transferNo: `STR/${getAccountYear(stockTransfer.created_at)}/${stockTransfer.serial_number || "0000"}`,
                    date: new Date(stockTransfer.created_at).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            }),
                    fromStore: stockTransfer?.sender_store?.name,
                    toStore: stockTransfer?.receiver_store?.name,
                    totalAmount:
                      stockTransfer?.purchase_transaction?.total ??
                      stockTransfer?.sale_transaction?.total ?? 0,
                  }}
                  products={
                    stockTransfer?.purchase_transaction?.products ||
                    stockTransfer?.sale_transaction?.products ||
                    []
                  }
                  showPrices={hasReadPurchasePricePermission}
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          {/* Products Table */}
          {stockTransfer.requested_products?.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-medium mb-3">Requested Products</h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="text-left py-2 px-3 border text-sm font-medium">
                        Product Code
                      </th>
                      <th className="text-left py-2 px-3 border text-sm font-medium">
                        Product Name
                      </th>
                      <th className="text-center py-2 px-3 border text-sm font-medium">
                        Quantity
                      </th>
                      {hasReadPurchasePricePermission && (
                        <th className="text-right py-2 px-3 border text-sm font-medium">
                          Price(₹)
                        </th>
                      )}
                      {hasReadPurchasePricePermission && (
                        <th className="text-right py-2 px-3 border text-sm font-medium">
                          Total(₹)
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {stockTransfer.requested_products.map((product) => (
                      <tr key={product.id} className="border-b">
                        <td className="py-2 px-3 border text-sm">
                          {product.code}
                        </td>
                        <td className="py-2 px-3 border text-sm">
                          {product.name}
                        </td>
                        <td className="py-2 px-3 border text-sm text-center">
                          {product.quantity}
                        </td>
                        {hasReadPurchasePricePermission && (
                          <td className="py-2 px-3 border text-sm text-right">
                            {product?.purchase_price?.toFixed(2)}
                          </td>
                        )}
                        {hasReadPurchasePricePermission && (
                          <td className="py-2 px-3 border text-sm text-right">
                            {(
                              product.quantity * product.purchase_price
                            ).toFixed(2)}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Remarks */}
          {stockTransfer.remark && (
            <div className="mt-8">
              <h2 className="text-lg font-medium mb-2">Remarks</h2>
              <div className="p-3 border rounded-md bg-slate-50 min-h-[60px]">
                {stockTransfer.remark}
              </div>
            </div>
          )}

          {/* Bill Navigation Buttons */}
          <div className="mt-8">
            <h2 className="text-lg font-medium mb-4">Associated Bills</h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex items-center gap-2"
                onClick={() => handleViewBill("sale")}
              >
                <FileText className="h-4 w-4" />
                <span>
                  <u>B</u>ill
                </span>
              </Button>
              <Button
                variant="outline"
                className="flex items-center gap-2"
                onClick={() => handleViewBill("purchase")}
              >
                <FileText className="h-4 w-4" />
                <span>
                  <u>P</u>urchase Bill
                </span>
              </Button>
            </div>
          </div>
        </div>

        {/* Right Side Summary */}
        <div className="lg:w-80">
          <div className="border rounded-md">
            <div className="bg-slate-50 p-3 border-b">
              <h2 className="font-medium">Transfer Summary</h2>
            </div>
            <div className="p-3 space-y-2">
              {stockTransfer.sale_transaction && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Sale Transaction</h3>

                  <div className="flex justify-between">
                    <span className="text-sm">Date:</span>
                    <span className="text-sm">
                      {formatDate(stockTransfer.sale_transaction.date)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Total:</span>
                    <span className="font-medium">
                      ₹{stockTransfer.sale_transaction.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              {stockTransfer.purchase_transaction && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Purchase Transaction</h3>
                  <div className="flex justify-between">
                    <span className="text-sm">Date:</span>
                    <span className="text-sm">
                      {formatDate(stockTransfer.purchase_transaction.date)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Total:</span>
                    <span className="font-medium">
                      ₹{stockTransfer.purchase_transaction.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {stockTransfer?.sale_transaction && (
        <BillListOfStockTransfer
          stockTransfer={stockTransfer?.sale_transaction}
          hasReadPermission={hasReadPermission}
          hasReadPurchasePricePermission={hasReadPurchasePricePermission}
        />
      )}

      {/* Delete Confirmation Dialog - Only show if not locked */}
      {!isLocked && (
        <ConfirmationDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          title="Delete Stock Transfer"
          description={`Are you sure you want to delete Stock Transfer #STR/${getAccountYear(
            stockTransfer.created_at
          )}/${
            stockTransfer.serial_number || "0000"
          }? This action cannot be undone.`}
          onConfirm={() => deleteTransferMutation.mutate()}
          confirmText="Delete Transfer"
          confirmVariant="destructive"
          isLoading={deleteTransferMutation.isPending}
        />
      )}

      {/* Complete Dialog */}
      <CompleteOrRejectPopUp
        isOpen={isCompleteDialogOpen}
        onClose={() => setIsCompleteDialogOpen(false)}
        onComplete={handleComplete}
        type="complete"
        isLoading={updateStatusMutation.isPending}
      />

      {/* Reject Dialog */}
      <CompleteOrRejectPopUp
        isOpen={isRejectDialogOpen}
        onClose={() => setIsRejectDialogOpen(false)}
        onReject={handleReject}
        type="reject"
        isLoading={updateStatusMutation.isPending}
      />
    </div>
  );
}
