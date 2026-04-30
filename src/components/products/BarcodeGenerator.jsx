"use client";

import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Printer, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listBarcodes, generateBarcode, deleteBarcode } from "@/services/api";
import { toast } from "react-hot-toast";
import { ConfirmationDialog } from "../ui/confirmation-dialog";
import JsBarcode from "jsbarcode";
import { useHasPermission } from "@/context/PermissionsContext";

export default function BarcodeGenerator({ product, openModal, onOpenChange }) {
  const { storeId } = useParams();
  const queryClient = useQueryClient();
  const [showGenerateDialog, setShowGenerateDialog] = useState(
    openModal || false
  );
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [printQuantity, setPrintQuantity] = useState(1);
  const [selectedBarcode, setSelectedBarcode] = useState(null);

  const hasDeletePermission = useHasPermission(storeId, "product.delete");
  const hasUpdatePermission = useHasPermission(storeId, "product.update");

  // Sync with external open state
  useEffect(() => {
    setShowGenerateDialog(openModal);
  }, [openModal]);

  // Handle controlled/uncontrolled state
  const handleOpenChange = (newOpen) => {
    setShowGenerateDialog(newOpen);
    if (onOpenChange) onOpenChange(newOpen);
  };

  // Fetch barcodes for the product
  const { data: barcodes = [], isLoading } = useQuery({
    queryKey: ["barcodes", storeId, product?.id],
    queryFn: () => listBarcodes(product?.id),
    enabled: !!product?.id,
  });

  // Generate new barcodes
  const generateMutation = useMutation({
    mutationFn: (data) => generateBarcode(data),
    onSuccess: () => {
      queryClient.invalidateQueries(["barcodes", storeId, product?.id]);
      setShowGenerateDialog(false);
      toast.success("Barcodes generated successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to generate barcodes");
    },
  });

  // Delete barcode
  const deleteMutation = useMutation({
    mutationFn: (id) => deleteBarcode(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["barcodes", storeId, product?.id]);
      setShowDeleteDialog(false);
      toast.success("Barcode deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete barcode");
    },
  });

  const handleGenerate = () => {
    if (!product?.id || !quantity) return;

    generateMutation.mutate({
      product_id: product.id,
      quantity: Number(quantity),
    });
  };

  const handleDelete = (barcode) => {
    setSelectedBarcode(barcode);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (selectedBarcode) {
      deleteMutation.mutate(selectedBarcode.code);
    }
  };

  const handlePrint = (barcode) => {
    // setSelectedBarcode(barcode);

    // setShowPrintDialog(true);
    handleConfirmPrint(barcode);
  };

  const handleConfirmPrint = (barcode) => {
    if (!barcode) return;

    // High-DPI rendering: 10x the target size
    const targetWidthMM = 20;
    const targetHeightMM = 18;
    const scale = 10; // 10x for sharpness

    // 1mm = 3.78px at 96dpi, but we use a higher scale for clarity
    const widthPx = targetWidthMM * scale;
    const heightPx = targetHeightMM * scale;

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = widthPx;
    tempCanvas.height = heightPx;

    JsBarcode(tempCanvas, barcode.code, {
      format: "CODE128",
      width: scale, // Each bar is scale px wide
      height: heightPx,
      displayValue: false,
      margin: 0,
    });
    const barcodeDataUrl = tempCanvas.toDataURL("image/png");

    const printWindow = window.open("", "_blank" + Date.now());
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>Thermal Sticker</title>
          <style>
            @media print {
              @page {
                size: 30mm 18mm;
                margin: 0;
              }
              html, body {
                width: 30mm;
                height: 18mm;
                margin: 0;
                padding: 0;
                overflow: hidden;
                -webkit-print-color-adjust: exact;
              }
              body > *:not(.sticker) {
                display: none !important;
              }
              .sticker {
                width: 30mm;
                height: 18mm;
                font-family: Arial, sans-serif;
                font-size: 9px;
                box-sizing: border-box;
                margin: 1mm;
                padding: 0mm;
                display: flex;
                flex-direction: column;
                justify-content: start;
                gap: 0mm;
              }
              .top-row {
                display: flex;
                width: calc(100% - 2mm);
                flex-direction: row;
                justify-content: space-between;
                font-size: 8px;
                font-weight: 600;
              }
              .top-row > .price { 
                font-size: 10px;
                text-align: right;
              }
              .barcode {
                display: flex;
                width: calc(100% - 6mm);
                align-items: center;
                justify-content: center;
                padding-left: 2mm;
                padding-right: 2mm;
              }
              .barcode img {
                display: block;
                width: 100%;
                height: 7mm;
                object-fit: contain;
              }
              .barcode-text {
                text-align: center;
                font-size: 10px;
              }
              .bottom-row {
                text-align: left;
                font-size: 11px;
              }
              .no-print {
                display: none;
              }
            }
            @media screen {
              .print-only {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="sticker print-only">
            <div class="top-row">
              <span>VB</span>
              <span class="price">${product.price / 10}</span>
            </div>
            <div class="barcode">
              <img src="${barcodeDataUrl}" />
            </div>
            <div class="barcode-text">${product.code}/Q${barcode.quantity}</div>
            <div class="bottom-row">${barcode.code}</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
            window.onafterprint = function() {
              window.opener && window.opener.location.reload();
              window.close();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (!product) return null;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Barcodes for {product.name}</h3>
        {hasUpdatePermission && (
          <Button onClick={() => handleOpenChange(true)}>
            <Plus className="w-4 h-4 mr-2" />
            <span>
              <u>G</u>enerate Barcodes
            </span>
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-4">Loading barcodes...</div>
      ) : barcodes.length === 0 ? (
        <div className="text-center py-4 text-muted-foreground">
          No barcodes generated yet
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
          {barcodes.map((barcode) => (
            <div key={barcode.id} className="border rounded-lg p-4">
              <div className="flex flex-col items-center">
                <div className="flex flex-row items-center gap-2">
                  <div>Vb </div>
                  <p className="text-sm ">{product.price / 10}</p>
                </div>
                <canvas
                  ref={(canvas) => {
                    if (canvas) {
                      JsBarcode(canvas, barcode.code, {
                        format: "CODE128",
                        width: 1,
                        height: 20,
                        displayValue: false,
                        margin: 0,
                      });
                    }
                  }}
                />
                <p className="font-medium mt-2">
                  {product.code}/Q{barcode.quantity}
                </p>
                <p className="font-medium mt-2">{barcode.code}</p>
              </div>
              <div className="flex justify-center gap-2 mt-4">
                <Button
                  variant="outline"
                  className="hover:bg-blue-500 hover:text-white"
                  size="sm"
                  onClick={() => handlePrint(barcode)}
                >
                  <Printer className="w-4 h-4 " />
                </Button>

                {/* {hasDeletePermission && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="hover:bg-red-500 hover:text-white"
                    onClick={() => handleDelete(barcode)}>
                    <Trash2 className="w-4 h-4 " />
                  </Button>
                )} */}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={showGenerateDialog} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate New Barcodes</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <div>
              <label className="text-sm font-medium">Quantity</label>
              <Input
                type="number"
                min="1"
                max="100"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? "Generating..." : "Generate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showPrintDialog} onOpenChange={setShowPrintDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Print Barcode</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <div>
              <label className="text-sm font-medium">Number of Copies</label>
              <Input
                type="number"
                min="1"
                max="100"
                value={printQuantity}
                onChange={(e) => setPrintQuantity(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPrintDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmPrint}>Print</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Barcode"
        description="Are you sure you want to delete this barcode? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="destructive"
      />
    </div>
  );
}
