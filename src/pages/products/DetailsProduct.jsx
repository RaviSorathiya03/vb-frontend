"use client";
import { useParams, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import ProductDetails from "@/components/products/ProductDetails";
import BarcodeGenerator from "@/components/products/BarcodeGenerator";
import AddProductPhotoModal from "@/components/products/AddProductPhotoModal";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productById, deleteProduct } from "@/services/api";
import {
  ArrowLeft,
  Edit,
  Package,
  Trash2,
  Camera,
  Plus,
  Minus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useState } from "react";
import AddProductModal from "@/components/modals/AddProductModal";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import toast from "react-hot-toast";
import AdjustInventoryModal from "@/components/modals/AdjustInventoryModal";
import { Zap } from "lucide-react";
import { useArrivals } from "@/hooks/useArrivals";

export default function ProductDetailPage({ admin, isRaw }) {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");
  const navigate = useNavigate();
  const location = useLocation();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAdjustInventoryModalOpen, setIsAdjustInventoryModalOpen] =
    useState(false);
  const [adjustMode, setAdjustMode] = useState("add");
  const [selectedInventory, setSelectedInventory] = useState(null);
  const [isArrivalConfirmOpen, setIsArrivalConfirmOpen] = useState(false);
  const { storeId } = useParams();
  const hasReadPermission = useHasPermission(storeId, "product.read");
  const hasUpdatePermission = useHasPermission(storeId, "product.update");
  const hasDeletePermission = useHasPermission(storeId, "product.delete");
  const hasReadInventoryPermission = useHasPermission(
    storeId,
    "inventory.read"
  );
  const queryClient = useQueryClient();
  const { quickArrivalMutation } = useArrivals(storeId);

  // Add keyboard shortcuts
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "backspace",
        action: () => {
          if (
            document.activeElement.tagName !== "INPUT" &&
            document.activeElement.tagName !== "TEXTAREA"
          ) {
            if (location.state?.returnTo) {
              navigate(location.state.returnTo);
            } else if (admin) {
              navigate(`/admin/products?category=${category}`);
            } else {
              if (isRaw) {
                if (category) {
                  navigate(`/stores/${storeId}/raw-products?category=${category}`);

                }
                else {
                  navigate(`/stores/${storeId}/raw-products`);
                }
              } else {
                navigate(`/stores/${storeId}/products?category=${category}`);
              }
            }
          }
        },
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
        key: "meta+i",
        action: () =>
          navigate(`/stores/${storeId}/inventory/${productData?.id}`),
      },
      {
        key: "ctrl+i",
        action: () =>
          navigate(`/stores/${storeId}/inventory/${productData?.id}`),
      },
      {
        key: "ctrl+g",
        action: () => setIsBarcodeModalOpen(true),
      },
      {
        key: "meta+g",
        action: () => setIsBarcodeModalOpen(true),
      },
      {
        key: "ctrl+p",
        action: () => setIsPhotoModalOpen(true),
      },
      {
        key: "meta+p",
        action: () => setIsPhotoModalOpen(true),
      },
      {
        key: "ctrl+d",
        action: () => hasDeletePermission && setIsDeleteDialogOpen(true),
      },
      {
        key: "meta+d",
        action: () => hasDeletePermission && setIsDeleteDialogOpen(true),
      },
    ],
    enabled: true,
  });

  const {
    data: productData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["products", productId],
    queryFn: () => productById(productId),
    enabled: !!productId && hasReadPermission,
  });

  const hasReadInventoryUpdatePermission = useHasPermission(
    storeId,
    "inventory.update"
  );

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      setIsDeleteDialogOpen(false);
      toast.success("Product deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["products", productId] });
      queryClient.invalidateQueries({ queryKey: ["products", "infinite"] });

      navigate(-1);
    },
    onError: (error) => {
      if (error?.code === "foreign_key_violation") {
        toast.error("Product is used in other places");
      } else {
        toast.error(error?.message || "Failed to delete product");
      }
    },
  });

  // Handle photo upload success
  const handlePhotoUploadSuccess = () => {
    refetch(); // Refresh product data to show new photos
    toast.success("Photos added successfully!");
  };

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Product Access Restricted"
        message="You don't have permission to view this product. Please contact your administrator if you believe this is an error."
      />
    );
  }

  if (!productData) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Product not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              if (location.state?.returnTo) {
                navigate(location.state.returnTo);
              } else if (admin) {
                navigate(`/admin/products?category=${category}`);
              } else {
                if (isRaw) {
                  if (category) {
                    navigate(
                      `/stores/${storeId}/raw-products?category=${category}`
                    );
                  } else {
                    navigate(`/stores/${storeId}/raw-products`);
                  }
                } else {
                  if (category) {
                    navigate(`/stores/${storeId}/products?category=${category}`);
                  } else {
                    navigate(`/stores/${storeId}/products`);
                  }
                }
              }
            }}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          {productData?.is_raw_product ? (
            <h1 className="text-2xl font-bold ml-2">
              Raw Product : {productData?.name}
            </h1>
          ) : (
            <h1 className="text-2xl font-bold ml-2">{productData?.name}</h1>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasReadInventoryUpdatePermission && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="!gap-0 border-1 border-primary p-1 rounded-md"
                onClick={() => {
                  setIsAdjustInventoryModalOpen(true);
                  setSelectedInventory({
                    ...productData?.inventories.find(
                      (e) => e?.store?.id === storeId
                    ),
                    product: productData,
                    id: productData.id,
                    name: productData.name,
                    store: productData?.inventories.find(
                      (e) => e?.store?.id === storeId
                    ),
                  });
                }}
              >
                <Plus className="h-4 w-4 " />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="!gap-0 border-1 border-primary p-1 rounded-md"
                onClick={() => {
                  setIsAdjustInventoryModalOpen(true);
                  setAdjustMode("deduct");
                  setSelectedInventory({
                    ...productData?.inventories.find(
                      (e) => e?.store?.id === storeId
                    ),
                    product: productData,
                    id: productData.id,
                    name: productData.name,
                    store: productData?.inventories.find(
                      (e) => e?.store?.id === storeId
                    ),
                  });
                }}
              >
                <Minus className="h-4 w-4  " />
              </Button>
            </>
          )}
          {hasReadInventoryPermission && (
            <Button
              variant="outline"
              className="!gap-0"
              onClick={() =>
                navigate(`/stores/${storeId}/inventory/${productData?.id}`)
              }
            >
              V<u>i</u>ew Inventory
            </Button>
          )}
          {hasUpdatePermission && (
            <>
              <Button
                variant="outline"
                onClick={() => setIsPhotoModalOpen(true)}
                className="flex items-center gap-2"
              >
                <Camera className="h-4 w-4" />
                <span>
                  Add <u>P</u>hotos
                </span>
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsArrivalConfirmOpen(true)}
                className="flex items-center gap-2 border-yellow-500 text-yellow-600 hover:bg-yellow-50"
                disabled={quickArrivalMutation.isPending}
              >
                <Zap className="h-4 w-4 fill-yellow-500" />
                <span>New Arrival</span>
              </Button>
              <Button
                className="w-full sm:w-auto"
                onClick={() => setIsEditModalOpen(true)}
              >
                <Edit className="h-4 w-4 mr-2" />
                <span>
                  <u>E</u>dit
                </span>
              </Button>
            </>
          )}
          {hasDeletePermission && (
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(true)}
              disabled={deleteMutation.isLoading}
              className="flex-1 text-red-500 hover:text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              <span>
                <u>D</u>elete
              </span>
            </Button>
          )}
        </div>
      </div>

      <ProductDetails product={productData} admin={admin} category={category} />

      <BarcodeGenerator
        product={productData}
        openModal={isBarcodeModalOpen}
        onOpenChange={setIsBarcodeModalOpen}
      />

      {/* Edit Product Modal */}
      <AddProductModal
        product={productData}
        isOpen={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onSuccess={() => refetch()}
        isRawProduct={productData?.is_raw_product}
      />
      <AdjustInventoryModal
        isOpen={isAdjustInventoryModalOpen}
        onOpenChange={setIsAdjustInventoryModalOpen}
        inventoryItem={selectedInventory}
        mode={adjustMode}
      />

      {/* Add Photos Modal */}
      <AddProductPhotoModal
        product={productData}
        isOpen={isPhotoModalOpen}
        onOpenChange={setIsPhotoModalOpen}
        onSuccess={handlePhotoUploadSuccess}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${productData.name}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="destructive"
        onConfirm={() => deleteMutation.mutate(productId)}
        isLoading={deleteMutation.isLoading}
      />

      {/* Quick New Arrival Confirmation */}
      <ConfirmationDialog
        open={isArrivalConfirmOpen}
        onOpenChange={setIsArrivalConfirmOpen}
        title="Add to New Arrivals"
        description={`This will add "${productData?.name}" to New Arrivals for all priorities (A, B, C) with staggered visibility — same as when a purchase is made. Continue?`}
        confirmText="Add to Arrivals"
        onConfirm={() => {
          quickArrivalMutation.mutate(
            { product_ids: [productData.id] },
            {
              onSuccess: () => {
                setIsArrivalConfirmOpen(false);
              },
            }
          );
        }}
        isLoading={quickArrivalMutation.isPending}
      />
    </div>
  );
}
