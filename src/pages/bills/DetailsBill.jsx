"use client";

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Download,
  Printer,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getBillById, deleteBill } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import { toast } from "react-hot-toast";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { usePdfOperations } from "@/hooks/use-pdf";
import { WhatsAppShareDialog } from "@/components/whatsappSend/Whats-app-send";
import { useProfile } from "@/hooks/use-profile";
import { FaWhatsapp } from "react-icons/fa";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";

// Function to get account year (April to April)

const calculatePastOutStanding = (bill) => {
  if (bill.type === "purchase") {
    return bill.party?.balance - bill.total;
  } else if (bill.type === "purchase_return") {
    return bill.party?.balance + bill.total;
  } else if (bill.type === "sale") {
    return bill.party?.balance + bill.total;
  } else if (bill.type === "sale_return") {
    return bill.party?.balance - bill.total;
  } else if (bill.type === "stock_send") {
    return bill.party?.balance + bill.total;
  } else if (bill.type === "stock_receive") {
    return bill.party?.balance - bill.total;
  }
};
const getAccountYear = (date) => {
  const billDate = new Date(date);
  const month = billDate.getMonth(); // 0-11 (0 is January)
  const year = billDate.getFullYear();

  // If month is before April (0-2), use previous year
  return month < 3 ? year - 1 : year;
};
// Share via WhatsApp
const shareViaWhatsApp = () => {
  // Get bill number for filename
  const billData = bill?.data || bill || {};
  const billNumber =
    billData.billNo || billData.serial_number || billData.id || transactionId;

  // Create WhatsApp sharing text
  const clientName = billData.party?.name || "Client";
  const amount = formatCurrency(billData.grand_total || billData.total || 0);
  const shareText = `Bill #${billNumber} for ${clientName} - Amount: ${amount}`;

  // Create WhatsApp sharing URL
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  // Open WhatsApp in a new tab
  window.open(whatsappUrl, "_blank");
  toast.success("Opening WhatsApp to share bill");
};

// Function to format bill number
const formatBillNumber = (bill) => {
  const accountYear = getAccountYear(bill.date || bill.created_at);
  const serialNumber = bill.serial_number;

  switch (bill.type) {
    case "purchase":
      return `PI/${accountYear}/${serialNumber}`;
    case "purchase_return":
      return `PRI/${accountYear}/${serialNumber}`;
    case "sale":
      return `SI/${accountYear}/${serialNumber}`;
    case "sale_return":
      return `SIR/${accountYear}/${serialNumber}`;
    case "stock_send":
      return `STS/${accountYear}/${serialNumber}`;
    case "stock_receive":
      return `STR/${accountYear}/${serialNumber}`;

    default:
      return serialNumber;
  }
};

export default function BillDetailPage() {
  const { storeId, transactionId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const {
    pdfOperations,
    isLoading: pdfGenerateLoading,
    currentOperation,
  } = usePdfOperations();
  const [shareOnWhatsapp, setShareOnWhatsapp] = useState(false);
  // Fetch bill data

  const hasReadPermission = useHasPermission(storeId, "transaction.read");
  const hasUpdatePermission = useHasPermission(storeId, "transaction.update");
  const hasDeletePermission = useHasPermission(storeId, "transaction.delete");

  const hasReadPurchasePricePermission = useHasPermission(
    storeId,
    "purchasePrice.read"
  );

  console.log(hasReadPurchasePricePermission);
  const {
    data: bill,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["bill", transactionId],
    queryFn: () => getBillById(transactionId),
    enabled: !!transactionId && hasReadPermission,
  });
  const calculatePreviousBalance = (bill) => {
    if (bill?.type === "purchase") {
      return bill?.party?.balance - bill?.total;
    } else if (bill?.type === "purchase_return") {
      return bill?.party?.balance + bill?.total;
    } else if (bill?.type === "sale") {
      return bill?.party?.balance + bill?.total;
    } else if (bill?.type === "sale_return") {
      return bill?.party?.balance - bill?.total;
    } else if (bill?.type === "stock_send") {
      return bill?.party?.balance + bill?.total;
    }
  };

  const { data: shopInfo } = useProfile(storeId);

  const balance = {
    previous_balance: calculatePreviousBalance(bill),
    current_balance: bill?.total || 0,
    closing_balance: bill?.party?.balance || 0,
  };

  const handleA4PrintPdf = () => {
    pdfOperations.print(
      {
        ...bill,
        ...balance,
        serial_number: formatBillNumber(bill),
        fileName: `bill_${formatBillNumber(bill)}.pdf`,
        fileType: "bill",
      },
      "A4"
    );
  };

  const handleDownloadPdf = () => {
    pdfOperations.download(
      {
        ...bill,
        ...balance,
        serial_number: formatBillNumber(bill),
        fileName: `bill_${formatBillNumber(bill)}.pdf`,
        fileType: "bill",
      },
      "A4"
    );
  };

  const handleA5PrintPdf = () => {
    pdfOperations.print(
      {
        ...bill,
        ...balance,
        serial_number: formatBillNumber(bill),
        fileName: `bill_${formatBillNumber(bill)}.pdf`,
        fileType: "bill",
      },
      "A5"
    );
  };

  // Add keyboard shortcut for back navigation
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

  // Add keyboard shortcuts for actions
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+e",
        action: () =>
          navigate(`/stores/${storeId}/bills/edit/${transactionId}`),
      },
      {
        key: "meta+e",
        action: () =>
          navigate(`/stores/${storeId}/bills/edit/${transactionId}`),
      },
      {
        key: "ctrl+d",
        action: () => setIsDeleteDialogOpen(true),
      },
      {
        key: "meta+d",
        action: () => setIsDeleteDialogOpen(true),
      },
      {
        key: "ctrl+s",
        action: () => setShareOnWhatsapp(true),
      },
      {
        key: "meta+s",
        action: shareViaWhatsApp,
      },
      {
        key: "ctrl+p",
        action: handleA4PrintPdf,
      },
      {
        key: "meta+p",
        action: handleA4PrintPdf,
      },
    ],
    enabled: true,
  });

  useEffect(() => {
    //refetch bill data when inventoryId changes
    if (transactionId) {
      queryClient.invalidateQueries({ queryKey: ["bill", transactionId] });
      console.log("Refetching bill data for transactionId:", transactionId);
    }
  }, [transactionId]);
  // Delete bill mutation
  const deleteMutation = useMutation({
    mutationFn: () => deleteBill(transactionId),
    onSuccess: () => {
      toast.success("Bill deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      navigate(-1);
    },
    onError: (error) => {
      toast.error(`Failed to delete bill: ${error.message || "Unknown error"}`);
    },
  });

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    deleteMutation.mutate();
  };

  // Handle back navigation
  const goBack = () => {
    navigate(-1);
  };

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Bill Details"
        description="You don't have permission to view this page"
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
        <Button variant="ghost" onClick={goBack} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700">
          <p>
            Failed to load bill details: {error?.message || "Unknown error"}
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

  // Process bill data
  const billData = bill?.data || bill || {};
  const client = billData.client || billData.party || {};
  const items = billData.products || [];

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="space-y-2 mb-2">
      {/* Back button - hidden when printing */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-4">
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
            Bill {formatBillNumber(billData)}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2 mt-4 md:mt-0 print:hidden">
          {hasUpdatePermission && (
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() =>
                navigate(`/stores/${storeId}/bills/edit/${transactionId}`)
              }
            >
              <Edit className="h-3.5 w-3.5 mr-1" />
              <span>
                <u>E</u>dit
              </span>
            </Button>
          )}
          {hasDeletePermission && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              <span>
                <u>D</u>elete
              </span>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="h-8"
            onClick={() => setShareOnWhatsapp(true)}
          >
            <FaWhatsapp className="h-3.5 w-3.5 mr-1 text-green-500" />
            <span>
              <u>S</u>hare
            </span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8"
            onClick={handleDownloadPdf}
          >
            {pdfGenerateLoading && currentOperation === "download" ? (
              <span className="animate-spin">
                <Loader2 className="h-3.5 w-3.5 mr-1" />
              </span>
            ) : (
              <Download className="h-3.5 w-3.5 mr-1" />
            )}
            <span>
              <u>D</u>ownload PDF
            </span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8"
            onClick={handleA4PrintPdf}
          >
            {pdfGenerateLoading && currentOperation === "a4Print" ? (
              <span className="animate-spin">
                <Loader2 className="h-3.5 w-3.5 mr-1" />
              </span>
            ) : (
              <Printer className="h-3.5 w-3.5 mr-1" />
            )}
            <span>
              <u>P</u>rint A4
            </span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8"
            onClick={handleA5PrintPdf}
          >
            {pdfGenerateLoading && currentOperation === "a5Print" ? (
              <span className="animate-spin">
                <Loader2 className="h-3.5 w-3.5 mr-1" />
              </span>
            ) : (
              <Printer className="h-3.5 w-3.5 mr-1" />
            )}
            <span>
              <u>P</u>rint A5
            </span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          {/* Bill Header */}
          <div className="mb-6 flex flex-col md:flex-row md:items-start md:justify-between">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between ">
              <div>
                <div className="mt-2 space-y-1 text-sm ">
                  <p
                    className="hover:cursor-pointer"
                    onClick={() => {
                      if (client.id) {
                        navigate(`/stores/${storeId}/clients/${client.id}`);
                      }
                    }}
                  >
                    <span className="font-medium ">Client:</span>{" "}
                    <span className="hover:text-blue-500">
                      {client.name || "N/A"}
                    </span>
                  </p>
                  {client.phone_number && (
                    <p>
                      <span className="font-medium">Client Phone:</span>{" "}
                      {client.phone_number}
                    </p>
                  )}
                  <p>
                    <span className="font-medium">Generated:</span>{" "}
                    {formatDate(billData.created_at || billData.date)}
                  </p>
                </div>
              </div>

              {/* Action buttons */}
            </div>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between ">
              <div
                onClick={() => {
                  if (localStorage.getItem("isRootUser") === "true")
                    navigate(`/admin/managers/${billData.created_by?.id}`);
                }}
                className="cursor-pointer"
              >
                <div className="mt-2 space-y-1 text-sm">
                  <p>
                    <span className="font-medium">Created By:</span>{" "}
                    {billData.created_by?.name || "N/A"}
                  </p>
                  {billData.created_by?.phone_number && (
                    <p>
                      <span className="font-medium">Created By Phone:</span>{" "}
                      {billData.created_by?.phone_number}
                    </p>
                  )}
                  {/* <p>
                    <span className="font-medium">Generated:</span> {formatDate(billData.date || billData.created_at)}
                  </p> */}
                </div>
              </div>

              {/* Action buttons */}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Products Table */}
          <div className="mb-6">
            <h2 className="text-lg font-medium mb-3">Products</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left py-2 px-3 border text-sm font-medium">
                      S.No
                    </th>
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
                        Rate
                      </th>
                    )}
                    {hasReadPurchasePricePermission && (
                      <th className="text-right py-2 px-3 border text-sm font-medium">
                        Amount
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {items.length > 0 ? (
                    items.map((item, index) => (
                      <tr key={item.id || index} className="border-b">
                        <td className="py-2 px-3 border text-sm">
                          {index + 1}
                        </td>
                        <td
                          className="py-2 px-3 border text-sm hover:cursor-pointer hover:text-blue-500"
                          onClick={() => {
                            if (item.id) {
                              navigate(
                                `/stores/${storeId}/inventory/${item.id}`
                              );
                            }
                          }}
                        >
                          {item.code || item.product_code}
                        </td>
                        <td
                          className="py-2 px-3 border text-sm hover:cursor-pointer hover:text-blue-500"
                          onClick={() => {
                            if (item.id) {
                              navigate(
                                `/stores/${storeId}/inventory/${item.id}`
                              );
                            }
                          }}
                        >
                          {item.name || item.product_name}
                        </td>
                        <td className="py-2 px-3 border text-sm text-center">
                          {item.quantity || 1}
                        </td>
                        {hasReadPurchasePricePermission && (
                          <>
                            <td className="py-2 px-3 border text-sm text-right">
                              {(item.rate || item.price || 0).toFixed(2)}
                            </td>
                            <td className="py-2 px-3 border text-sm text-right">
                              {(item.amount || item.total || 0).toFixed(2)}
                            </td>
                          </>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-4 text-center text-gray-500"
                      >
                        No items found in this bill
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Remarks */}
          <div className="mt-8">
            <h2 className="text-lg font-medium mb-2">Remarks</h2>
            <div className="p-3 border rounded-md bg-slate-50 min-h-[60px]">
              {billData.remark || ""}
            </div>
          </div>
        </div>
        {/* Bill Summary - Right Side */}
        <div className="lg:w-80 print:w-80">
          <div className="border rounded-md">
            <div className="bg-slate-50 p-3 border-b">
              <h2 className="font-medium">Bill Summary</h2>
            </div>
            <div className="p-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">
                  Subtotal (
                  {items.reduce((sum, item) => sum + Number(item.quantity), 0)}
                  ):
                </span>
                <span className="font-medium">
                  {" "}
                  {(billData.sub_total || 0).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">
                  Discount ({billData.discount}%):
                </span>
                <span className="font-medium">
                  - {(billData.sub_total * billData.discount) / 100 || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Cash Discount:</span>
                <span className="font-medium">
                  - {(billData.cash_discount || 0).toFixed(2)}
                </span>
              </div>

              {/* Additional Charges */}
              {billData.additional_charges &&
                billData.additional_charges.length > 0 && (
                  <>
                    {billData.additional_charges.map((charge, index) => (
                      <div key={index} className="flex justify-between">
                        <span className="text-sm">{charge.name}:</span>
                        <span className="font-medium">
                          {" "}
                          {charge.amount.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </>
                )}

              <Separator />

              <div className="flex justify-between font-medium">
                <span>Total:</span>
                <span> {(billData.total || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Past Outstanding:</span>
                <span>{calculatePastOutStanding(billData)}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>New Outstanding:</span>
                <span>{billData.party?.balance || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete Bill"
        description={`Are you sure you want to delete Bill #${
          billData.serial_number || transactionId
        }? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        confirmText="Delete Bill"
        confirmVariant="destructive"
        isLoading={deleteMutation.isPending}
      />
      <WhatsAppShareDialog
        open={shareOnWhatsapp}
        onOpenChange={setShareOnWhatsapp}
        data={{
          ...bill,
          ...balance,
          serial_number: formatBillNumber(bill),
          fileName: `bill_${formatBillNumber(bill)}`,
          fileType: "bill",
          shop_info: shopInfo,
        }}
        isBill={true}
      />

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 10mm;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
