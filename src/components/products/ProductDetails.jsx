"use client";

import { useState } from "react";
import { useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import AddProductModal from "@/components/modals/AddProductModal";
import { useHasPermission } from "@/context/PermissionsContext";
import { Package, Edit2, Check, X } from "lucide-react";
import DisplayPhotosOfProduct from "./DisplayPhotosOfProduct";
import { updateMaxQuantity, updateMaxOrderQuantityPercent, setProductPriority } from "@/services/api/index";
import { useEffect } from "react";
import { Loader2, Eye } from "lucide-react";

export default function ProductDetails({ product, admin, category = "" }) {
  const { storeId } = useParams();
  const queryClient = useQueryClient();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditingMaxQuantity, setIsEditingMaxQuantity] = useState(false);
  const [isEditingPurchaseLimit, setIsEditingPurchaseLimit] = useState(false);

  const thisStoreTotalStock = product.inventories.filter((e) => {
    return e?.store?.id === storeId;
  });

  console.log(category);
  const hasReadPurchasePricePermission = useHasPermission(
    storeId,
    "purchasePrice.read"
  );

  if (!product) {
    return (
      <div className=" rounded-md border p-3">
        <div className="flex justify-center items-center h-20">
          <span className="text-muted-foreground">
            Product information not available
          </span>
        </div>
      </div>
    );
  }

  const [maxQuantity, setMaxQuantity] = useState(
    thisStoreTotalStock[0]?.max_quantity || ""
  );
  const [purchaseLimit, setPurchaseLimit] = useState(
    thisStoreTotalStock[0]?.max_order_quantity_percent || ""
  );
  const [priority, setPriority] = useState(
    Array.isArray(product.priority) ? product.priority : ['a', 'b', 'c']
  );

  useEffect(() => {
    setMaxQuantity(thisStoreTotalStock[0]?.max_quantity || "");
    setPurchaseLimit(thisStoreTotalStock[0]?.max_order_quantity_percent || "");
    setPriority(Array.isArray(product.priority) ? product.priority : ['a', 'b', 'c']);
  }, [product, storeId]);

  const updateMaxQuantityMutation = useMutation({
    mutationFn: (data) => updateMaxQuantity(storeId, data),
    onSuccess: () => {
      toast.success("Max quantity updated successfully");
      queryClient.invalidateQueries(["products", product.id]);
      setIsEditingMaxQuantity(false);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to update max quantity");
    },
  });

  const updatePurchaseLimitMutation = useMutation({
    mutationFn: (data) => updateMaxOrderQuantityPercent(storeId, data),
    onSuccess: () => {
      toast.success("Purchase limit updated successfully");
      queryClient.invalidateQueries(["products", product.id]);
      setIsEditingPurchaseLimit(false);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to update purchase limit");
    },
  });

  const updatePriorityMutation = useMutation({
    mutationFn: (newPriority) => setProductPriority(product.id, { priority: newPriority }),
    onSuccess: (data, newPriority) => {
      toast.success(`Visibility updated to ${getPriorityLabel(newPriority)}`);
      queryClient.invalidateQueries(["products", product.id]);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to update visibility");
      setPriority(Array.isArray(product.priority) ? product.priority : ['a', 'b', 'c']);
    },
  });

  const getPriorityLabel = (p) => {
    if (Array.isArray(p)) {
      if (p.length === 3) return "All";
      return p.map(v => v.toUpperCase()).join(", ");
    }
    return p;
  };

  const togglePriority = (val) => {
    let newPriority;
    if (priority.includes(val)) {
      // Don't allow deselecting all
      if (priority.length === 1) return;
      newPriority = priority.filter(v => v !== val);
    } else {
      newPriority = [...priority, val].sort();
    }
    setPriority(newPriority);
    updatePriorityMutation.mutate(newPriority);
  };

  const toggleAll = () => {
    const allSelected = priority.length === 3;
    // If all selected, don't deselect all — at minimum keep 'a'
    // If not all selected, select all
    if (!allSelected) {
      const newPriority = ['a', 'b', 'c'];
      setPriority(newPriority);
      updatePriorityMutation.mutate(newPriority);
    }
  };

  const handleUpdateMaxQuantity = () => {
    updateMaxQuantityMutation.mutate({
      product_id: product.id,
      max_quantity: maxQuantity === "" ? null : Number(maxQuantity),
    });
  };

  const handleUpdatePurchaseLimit = () => {
    updatePurchaseLimitMutation.mutate({
      product_id: product.id,
      max_order_quantity_percent: purchaseLimit === "" ? null : Number(purchaseLimit),
    });
  };

  const handleEditSuccess = () => {
    queryClient.invalidateQueries(["products", product.id]);
    toast.success("Product updated successfully");
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row items-start gap-8">
        {/* Left Side - Product Details */}
        <div className="flex-1 max-w-xl w-full space-y-4 mb-6 lg:mb-0">
          <div className="rounded-md border">
            <div className="flex items-center justify-between p-3 border-b">
              <h3 className="text-sm font-medium">Product Details</h3>
              <div>
                <span className="font-medium mr-2">
                  {thisStoreTotalStock[0]?.stock || 0} in stock
                </span>
                <span className="font-medium mr-2 text-amber-600">
                  {thisStoreTotalStock[0]?.booked || 0} booked
                </span>
                {!product.stock_quantity || product.stock_quantity === 0 ? (
                  <Badge
                    variant="destructive"
                    className="text-[10px] py-0 px-1"
                  >
                    Out of Stock
                  </Badge>
                ) : product.stock_quantity <=
                  (product.low_stock_threshold || 5) ? (
                  <Badge
                    variant="warning"
                    className="bg-yellow-500 text-[10px] py-0 px-1"
                  >
                    Low Stock
                  </Badge>
                ) : (
                  <Badge
                    variant="success"
                    className="bg-green-500 text-[10px] py-0 px-1"
                  >
                    In Stock
                  </Badge>
                )}
              </div>
            </div>

            <div className="p-3">
              {/* Max Quantity Field */}
              <div className="pt-3 border-t">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground whitespace-nowrap w-32">Max Quantity:</span>

                  {isEditingMaxQuantity ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        placeholder="No Limit"
                        autoFocus
                        className="border rounded px-2 py-1 w-24 text-sm"
                        value={maxQuantity}
                        onChange={(e) => setMaxQuantity(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleUpdateMaxQuantity();
                          if (e.key === 'Escape') {
                            setIsEditingMaxQuantity(false);
                            setMaxQuantity(thisStoreTotalStock[0]?.max_quantity || "");
                          }
                        }}
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 w-7 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                        onClick={handleUpdateMaxQuantity}
                        disabled={updateMaxQuantityMutation.isLoading}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => {
                          setIsEditingMaxQuantity(false);
                          setMaxQuantity(thisStoreTotalStock[0]?.max_quantity || "");
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 group">
                      <span className="font-medium text-sm">
                        {maxQuantity ? `${maxQuantity} units` : "No Limit"}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => setIsEditingMaxQuantity(true)}
                      >
                        <Edit2 className="h-3 w-3 text-muted-foreground" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Purchase Limit Field */}
              <div className="mb-4 pt-3 border-t border-dashed">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground whitespace-nowrap w-32">Purchase Limit:</span>

                  {isEditingPurchaseLimit ? (
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <input
                          type="number"
                          placeholder="No Limit"
                          autoFocus
                          className="border rounded px-2 py-1 w-24 text-sm pr-6" // pr-6 for % sign space
                          value={purchaseLimit}
                          onChange={(e) => setPurchaseLimit(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleUpdatePurchaseLimit();
                            if (e.key === 'Escape') {
                              setIsEditingPurchaseLimit(false);
                              setPurchaseLimit(thisStoreTotalStock[0]?.max_order_quantity_percent || "");
                            }
                          }}
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">%</span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 w-7 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                        onClick={handleUpdatePurchaseLimit}
                        disabled={updatePurchaseLimitMutation.isLoading}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => {
                          setIsEditingPurchaseLimit(false);
                          setPurchaseLimit(thisStoreTotalStock[0]?.max_order_quantity_percent || "");
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 group">
                      <span className="font-medium text-sm">
                        {purchaseLimit ? `${purchaseLimit}%` : "No Limit"}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => setIsEditingPurchaseLimit(true)}
                      >
                        <Edit2 className="h-3 w-3 text-muted-foreground" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {/* Name */}
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">Name : </span>
                  <span className="font-medium truncate text-lg">
                    {product.name}
                  </span>
                </div>

                {/* Code */}
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">Code : </span>
                  <span className="font-medium text-lg">{product.code}</span>
                </div>

                {/* Selling Price */}
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">
                    Selling Price :{" "}
                  </span>
                  <span className="font-medium text-lg">₹{product.price}</span>
                </div>

                {/* Purchase Price */}
                {hasReadPurchasePricePermission && (
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground">
                      Purchase Price :{" "}
                    </span>
                    <span className="font-medium">
                      ₹{product.purchase_price}
                    </span>
                  </div>
                )}

                {/* Current Stock */}
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">
                    Current Stock :{" "}
                  </span>
                  <span className="font-medium">
                    {thisStoreTotalStock[0]?.stock || 0} units
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">
                    Booked Stock :{" "}
                  </span>
                  <span className="font-medium text-amber-600">
                    {thisStoreTotalStock[0]?.booked || 0} units
                  </span>
                </div>

                {/* Category */}
                <div className="space-y-0.5">
                  <span className="text-muted-foreground">Category : </span>
                  <span className="font-medium">
                    {product?.category?.name || "Uncategorized"}
                  </span>
                </div>

                {/* GST Rate */}
                {product.gst_rate !== undefined && (
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground">GST Rate :</span>
                    <span className="font-medium">
                      {product.gst_rate || 0}%
                    </span>
                  </div>
                )}

                {/* HSN Code */}
                {product.hsn_code && (
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground">HSN Code :</span>
                    <span className="font-medium">{product.hsn_code}</span>
                  </div>
                )}

                {/* Visible To (Priority) - Multi Select */}
                <div className="pt-3 border-t border-dashed mt-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground w-32 shrink-0">
                      <Eye className="h-4 w-4" />
                      <span className="text-sm">Visible To :</span>
                    </div>

                    <div className="flex items-center gap-2 flex-1 flex-wrap">
                      <button
                        type="button"
                        onClick={toggleAll}
                        disabled={updatePriorityMutation.isPending}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${priority.length === 3
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-white text-muted-foreground border-gray-200 hover:border-gray-400"
                          }`}
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePriority('a')}
                        disabled={updatePriorityMutation.isPending}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${priority.includes('a')
                          ? "bg-red-100 text-red-700 border-red-300"
                          : "bg-white text-muted-foreground border-gray-200 hover:border-gray-400"
                          }`}
                      >
                        A
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePriority('b')}
                        disabled={updatePriorityMutation.isPending}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${priority.includes('b')
                          ? "bg-amber-100 text-amber-700 border-amber-300"
                          : "bg-white text-muted-foreground border-gray-200 hover:border-gray-400"
                          }`}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePriority('c')}
                        disabled={updatePriorityMutation.isPending}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${priority.includes('c')
                          ? "bg-blue-100 text-blue-700 border-blue-300"
                          : "bg-white text-muted-foreground border-gray-200 hover:border-gray-400"
                          }`}
                      >
                        C
                      </button>
                      {updatePriorityMutation.isPending && (
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      )}
                    </div>

                  </div>
                </div>
              </div>

              {/* Description */}
              {product.description && (
                <div className="mt-3 pt-3 border-t">
                  <span className="text-muted-foreground mb-0.5">
                    Description
                  </span>
                  <span className="">{product.description}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side - Product Photos */}
        <div className="w-full lg:w-[420px] xl:w-[500px] self-stretch">
          <DisplayPhotosOfProduct product={product} />
        </div>
      </div>

      {/* Edit Product Modal */}
      <AddProductModal
        isRawProduct={product.is_raw_product}
        product={product}
        isOpen={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onSuccess={handleEditSuccess}
      />
    </>
  );
}
