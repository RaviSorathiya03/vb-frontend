"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Edit, Minus, Plus, ScanLine, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getInventoryItemById, getBarcodeById } from "@/services/api";
import AdjustInventoryModal from "@/components/modals/AdjustInventoryModal";
import InventoryDetailsTab from "@/components/inventory/InventoryDetailsTab";
import InventoryTransactionsTab from "@/components/inventory/InventoryTransactionsTab";
import MinimumStockAndLocationForInventory from "@/components/modals/MinimumStockAndLocationForInventory";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import DisplayPhotosOfProduct from "@/components/products/DisplayPhotosOfProduct";
import { Input } from "@/components/ui/input";
import { toast } from "react-hot-toast";

export default function InventoryDetailsPage({ stockCount=false }) {
  const { storeId, inventoryId } = useParams();
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [adjustmentType, setAdjustmentType] = useState("add"); // "add" or "deduct"
  const [barcodeInput, setBarcodeInput] = useState("");
  const barcodeInputRef = useRef(null);
  const navigate = useNavigate();
  const hasReadPermission = useHasPermission(storeId, "inventory.read");
  const hasUpdatePermission = useHasPermission(storeId, "inventory.update");
  const hasReadProductPermission = useHasPermission(storeId, "product.read");
  const hasReadInventoryUpdatePermission = useHasPermission(
    storeId,
    "inventory.update"
  );

  const [selectedInventory, setSelectedInventory] = useState(null);
  // Fetch inventory item details
  const {
    data: inventoryItem,
    isLoading: isLoadingItem,
    isError: isErrorItem,
    error: itemError,
  } = useQuery({
    queryKey: [storeId, "inventory", inventoryId],
    queryFn: () => getInventoryItemById(inventoryId),
    enabled: hasReadPermission,
  });

  // Barcode scan mutation
  const barcodeMutation = useMutation({
    mutationFn: (barcodeId) => getBarcodeById(storeId, barcodeId.padStart(6, "0")),
    onSuccess: (data) => {
      const productId = data?.product?.id || data?.product_id;
      if (productId) {
        navigate(`/stores/${storeId}/inventory/stock-count/${productId}`);
        setBarcodeInput(""); // Clear input after successful navigation
        // Focus input again after navigation (when new page loads)
        setTimeout(() => {
          barcodeInputRef.current?.focus();
        }, 200);
      } else {
        toast.error("Product ID not found in barcode response");
        // Refocus on error
        setTimeout(() => {
          barcodeInputRef.current?.focus();
        }, 100);
      }
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || error?.message || "Failed to fetch barcode");
      setBarcodeInput(""); // Clear input on error
      // Refocus on error
      setTimeout(() => {
        barcodeInputRef.current?.focus();
      }, 100);
    },
  });

  // Handle barcode input Enter key
  const handleBarcodeKeyPress = (e) => {
    if (e.key === "Enter" && barcodeInput.trim()) {
      e.preventDefault();
      barcodeMutation.mutate(barcodeInput.trim());
    }
  };

  // Focus barcode input when page loads and stockCount is true
  useEffect(() => {
    if (stockCount && barcodeInputRef.current) {
      // Use requestAnimationFrame for more reliable focusing
      const timeoutId = setTimeout(() => {
        barcodeInputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timeoutId);
    }
  }, [stockCount, inventoryId]); // Focus when stockCount changes or inventoryId changes (new page load)

  // Add keyboard shortcut for edit
  useKeyboardShortcut({
    shortcuts: [
      { key: "backspace", action: () => navigate(-1) },
      {
        key: "ctrl+e",
        action: () => !isLoadingItem && setIsEditModalOpen(true),
      },
      {
        key: "meta+e",
        action: () => !isLoadingItem && setIsEditModalOpen(true),
      },
    ],
    enabled: true,
  });

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Inventory Access Restricted"
        message="You don't have permission to view this inventory. Please contact your administrator if you believe this is an error."
      />
    );
  }

  if (isErrorItem) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center mb-6">
        {stockCount ? (
          <Button variant="outline" size="icon" onClick={() => navigate(`/stores/${storeId}/inventory`)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
        ):(
            <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <h1 className="text-2xl font-bold">Error</h1>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center h-40">
              <p className="text-red-500 font-medium">
                Failed to load inventory item details
              </p>
              <p className="text-muted-foreground">
                {itemError?.message || "Unknown error occurred"}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => window.location.reload()}
              >
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left: Product Info */}
       
        <div className="flex-1 min-w-0">
        
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <Button
                variant="outline"
                size="icon"
                className="mr-2"
                onClick={() => {
                  if (stockCount) {
                    navigate(`/stores/${storeId}/inventory`);
                  } else {
                    navigate(-1);
                  }
                }}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-2xl font-bold">
                {isLoadingItem ? (
                  <Skeleton className="h-8 w-48" />
                ) : (
                  `Inventory: ${inventoryItem?.name || "Unknown Product"}`
                )}
              </h1>
            </div>
            {!stockCount ? (
            <div className="flex items-center gap-2">
              {hasReadInventoryUpdatePermission && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="!gap-0 border-1 border-primary p-1 rounded-md"
                    onClick={() => {
                      setIsAdjustModalOpen(true);
                      setSelectedInventory(inventoryItem);
                      setAdjustmentType("add");
                    }}
                  >
                    <Plus className="h-4 w-4 " />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="!gap-0 border-1 border-primary p-1 rounded-md"
                    onClick={() => {
                      setIsAdjustModalOpen(true);
                      setSelectedInventory(inventoryItem);
                      setAdjustmentType("deduct");
                    }}
                  >
                    <Minus className="h-4 w-4 " />
                  </Button>
                </>
              )}
              {hasReadProductPermission && (
                <Button
                  variant="outline"
                  onClick={() =>
                    navigate(`/stores/${storeId}/products/${inventoryItem?.id}`)
                  }
                >
                  View Product
                </Button>
              )}
              {!isLoadingItem && hasUpdatePermission && (
                <Button
                  onClick={() => setIsEditModalOpen(true)}
                  className="w-full sm:w-auto"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  <span>
                    <u>E</u>dit
                  </span>
                </Button>
              )}
            </div>
            ):(
              <div className="flex items-center justify-between mb-2">
                <div className="relative w-full md:w-64">
                  <ScanLine className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    ref={barcodeInputRef}
                    type="text"
                    placeholder="Stock Count"
                    className="pl-8"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    onKeyDown={handleBarcodeKeyPress}
                    disabled={barcodeMutation.isPending}
                    autoFocus
                  />
                  {barcodeMutation.isPending && (
                    <Loader2 className="absolute right-2.5 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <InventoryDetailsTab
              inventoryItem={inventoryItem}
              isLoading={isLoadingItem}
              storeId={storeId}
              stockCount={stockCount}
            />
            <InventoryTransactionsTab
              storeId={storeId}
              inventoryId={inventoryId}
            />
          </div>
        </div>
      </div>

      <AdjustInventoryModal
        isOpen={isAdjustModalOpen}
        onOpenChange={setIsAdjustModalOpen}
        inventoryItem={selectedInventory}
        mode={adjustmentType}
      />

      <MinimumStockAndLocationForInventory
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        inventoryItem={inventoryItem}
        storeId={storeId}
      />
    </div>
  );
}
