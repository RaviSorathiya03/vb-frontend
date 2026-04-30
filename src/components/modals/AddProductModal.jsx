"use client";
import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Package,
  Tag,
  IndianRupee,
  ShoppingCart,
  FileText,
  ListFilter,
  Filter,
} from "lucide-react";
import {
  createProduct,
  updateProduct,
  productCategoryList,
} from "@/services/api";

// Validation schema for product form
const productSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  code: z
    .string()
    .min(3, "Code must be at least 3 characters")
    .regex(/^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?$/, {
      message:
        "Code must contain only letters, numbers, or hyphens (no leading/trailing hyphens spaces)",
    }),
  price: z.coerce.number().positive("Price must be a positive number"),
  purchase_price: z.coerce
    .number()
    .positive("Purchase price must be a positive number"),
  description: z.string(),
  category_id: z.string().min(1, "Please select a category"),
  is_raw_product: z.boolean(),
});

export default function AddProductModal({
  product = null,
  isOpen = false,
  onOpenChange,
  onSuccess,
  isRawProduct = false,
}) {
  const queryClient = useQueryClient();
  const isEditMode = !!product;
  const [mu, setMu] = useState("");
  const priceManuallyEditedRef = useRef(false);
  const purchasePriceManuallyEditedRef = useRef(false);
  const muAutoCalculatedRef = useRef(false);
  const muManuallyEditedRef = useRef(false);
  const originalPriceRef = useRef(null);

  // Fetch categories
  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: productCategoryList,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      code: "",
      price: "",
      purchase_price: "",
      description: "",
      category_id: categories.length > 0 ? categories[0].id.toString() : "",
      is_raw_product: isRawProduct,
    },
  });

  // Initialize form with product data when in edit mode
  useEffect(() => {
    if (isEditMode && product) {
      const initialPrice = product.price || "";
      setValue("name", product.name || "");
      setValue("code", product.code || "");
      setValue("price", initialPrice);
      setValue("purchase_price", product.purchase_price || "");
      setValue("description", product.description || "");
      setValue("category_id", product.category_id?.toString() || "");
      setValue("is_raw_product", product.is_raw_product || false);
      // Store original price (the price when modal opened)
      originalPriceRef.current = initialPrice;
      setMu("");
      priceManuallyEditedRef.current = false;
      purchasePriceManuallyEditedRef.current = false;
      muAutoCalculatedRef.current = false;
      muManuallyEditedRef.current = false;
    } else {
      reset({
        name: "",
        code: "",
        price: "",
        purchase_price: "",
        description: "",
        category_id: categories.length > 0 ? categories[0].id.toString() : "",
        is_raw_product: isRawProduct,
      });
      // Store original price (empty for new products)
      originalPriceRef.current = "";
      setMu("");
      priceManuallyEditedRef.current = false;
      purchasePriceManuallyEditedRef.current = false;
      muAutoCalculatedRef.current = false;
      muManuallyEditedRef.current = false;
    }
  }, [product, isEditMode, setValue, reset, categories, isRawProduct]);

  // Watch the category_id value to use in the UI
  const selectedCategory = watch("category_id");

  // Watch the is_raw_product value
  const selectedProductType = watch("is_raw_product");

  // Watch purchase_price and price for mu calculation
  const purchasePrice = watch("purchase_price");
  const price = watch("price");

  // Calculate price when mu changes (Margin Unit formula: Price = Purchase_Price / (1 - MU/100))
  // Price does NOT update when purchase_price changes, only when MU changes or user directly edits price
  useEffect(() => {
    // Don't recalculate if price was manually edited (user wants to keep their value)
    if (priceManuallyEditedRef.current) {
      return;
    }
    
    // Don't recalculate if MU was just auto-calculated from prices (to prevent circular calculation)
    if (muAutoCalculatedRef.current) {
      muAutoCalculatedRef.current = false;
      return;
    }
    
    // If MU is empty or cleared, restore original price
    if (!mu || mu.trim() === "") {
      if (originalPriceRef.current !== null && originalPriceRef.current !== undefined) {
        setValue("price", originalPriceRef.current, { shouldValidate: true });
      }
      return;
    }
    
    // Calculate price from MU if MU has a value (uses current purchasePrice value)
    // Allow MU to be 0 (no margin)
    if (mu !== "" && purchasePrice) {
      const purchase = parseFloat(purchasePrice);
      const marginUnit = parseInt(mu, 10);
      if (!isNaN(purchase) && purchase > 0 && !isNaN(marginUnit) && marginUnit >= 0 && marginUnit < 100) {
        // Margin Unit formula: Price = Purchase_Price / (1 - MU/100)
        // If MU is 0, price equals purchase price
        const calculatedPrice = purchase / (1 - marginUnit / 100);
        setValue("price", calculatedPrice.toFixed(2), { shouldValidate: true });
      }
    }
  }, [mu, setValue]);

  // Calculate MU when both purchase_price and price are manually edited
  useEffect(() => {
    // Don't auto-calculate MU if user has manually edited/cleared it
    if (muManuallyEditedRef.current) {
      return;
    }
    
    if (purchasePrice && price) {
      const purchase = parseFloat(purchasePrice);
      const priceValue = parseFloat(price);
      if (!isNaN(purchase) && purchase > 0 && !isNaN(priceValue) && priceValue > 0 && purchase <= priceValue) {
        // Only calculate MU if either purchase_price or price was manually edited
        const purchasePriceManuallyEdited = purchasePriceManuallyEditedRef.current;
        const priceManuallyEdited = priceManuallyEditedRef.current;
        const shouldCalculateMU = purchasePriceManuallyEdited || priceManuallyEdited;
        
        if (shouldCalculateMU) {
          // Calculate MU from: Price = Purchase_Price / (1 - MU/100)
          // Rearranged: MU = (1 - Purchase_Price / Price) * 100
          const calculatedMU = (1 - purchase / priceValue) * 100;
          // Allow MU to be 0 (when price equals purchase price)
          if (calculatedMU >= 0 && calculatedMU < 100) {
            muAutoCalculatedRef.current = true;
            setMu(Math.round(calculatedMU).toString());
          }
        }
      }
    }
  }, [purchasePrice, price, mu]);

  // Reset mu when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setMu("");
      priceManuallyEditedRef.current = false;
      purchasePriceManuallyEditedRef.current = false;
      muAutoCalculatedRef.current = false;
      muManuallyEditedRef.current = false;
    }
  }, [isOpen]);

  // Handle category selection
  const handleCategoryChange = (value) => {
    setValue("category_id", value, { shouldValidate: true });
  };

  // Create product mutation
  const createProductMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      toast.success("Product added successfully");
      onOpenChange(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      // invalidate the inventory list

      // Call onSuccess callback if provided
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to add product");
    },
  });

  // Update product mutation
  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }) => updateProduct(id, data),
    onSuccess: () => {
      toast.success("Product updated successfully");
      onOpenChange(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["products"] });
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to update product");
    },
  });

  const onSubmit = (data) => {
    if (isEditMode) {
      // Update existing product
      updateProductMutation.mutate({
        id: product.id,
        data: {
          ...data,
        },
      });
    } else {
      // Create new product
      createProductMutation.mutate({
        ...data,
      });
    }
  };

  const handleCancel = () => {
    if (!isEditMode) {
      reset();
    }
    onOpenChange(false);
  };

  // Determine if any mutation is loading
  const isLoading =
    createProductMutation.isPending || updateProductMutation.isPending;

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] ">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Package className="h-5 w-5 mr-2 text-primary" />
            {isEditMode
              ? isRawProduct
                ? "Edit Raw Product"
                : "Edit Product"
              : isRawProduct
              ? "Add New Raw Product"
              : "Add New Product"}
          </DialogTitle>
          <DialogDescription>
            {categories.length == 0 ? (
              <span className="text-muted-foreground">
                No categories found please create a category first
              </span>
            ) : isEditMode ? (
              "Update the product details below."
            ) : (
              "Fill in the product details to add it to your inventory."
            )}
          </DialogDescription>
        </DialogHeader>
        {categories.length !== 0 && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center">
                Product Name
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <Package className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="name"
                  {...register("name")}
                  className="pl-10"
                  placeholder="Enter product name"
                  disabled={isLoading}
                />
              </div>
              {errors.name && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="flex items-center">
                Category
                <RequiredIndicator />
              </Label>
              {isLoadingCategories ? (
                <div className="flex items-center space-x-2 h-10 px-3 border rounded-md">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Loading categories...
                  </span>
                </div>
              ) : isCategoriesError ? (
                <div className="text-sm text-red-500 font-medium">
                  Failed to load categories. Please try again.
                </div>
              ) : (
                <Select
                  value={selectedCategory}
                  onValueChange={handleCategoryChange}
                  disabled={isLoading}
                >
                  <SelectTrigger>
                    <div className="flex items-center">
                      <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                      <SelectValue placeholder="Select a category" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {errors.category_id && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.category_id.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="code" className="flex items-center">
                Code
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <Tag className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="code"
                  {...register("code")}
                  className="pl-10"
                  placeholder="Enter product code"
                  disabled={isLoading}
                />
              </div>
              {errors.code && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.code.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="purchase_price" className="flex items-center">
                  Purchase Price
                  <RequiredIndicator />
                </Label>
                <div className="relative">
                  <ShoppingCart className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="purchase_price"
                    type="number"
                    step="any"
                    {...register("purchase_price", {
                      onChange: () => {
                        purchasePriceManuallyEditedRef.current = true;
                      },
                    })}
                    onFocus={() => {
                      purchasePriceManuallyEditedRef.current = true;
                    }}
                    className="pl-10"
                    placeholder="0.00"
                    disabled={isLoading}
                  />
                </div>
                {errors.purchase_price && (
                  <p className="text-sm text-red-500 font-medium">
                    {errors.purchase_price.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="mu" className="flex items-center">
                    MU (%)
                  </Label>
                  {isEditMode && product?.purchase_price && product?.price && (
                    <Badge variant="outline" className="text-xs">
                      Old: {(() => {
                        // Calculate old MU from product data
                        const oldPurchase = product.purchase_price;
                        const oldPrice = product.price;
                        if (oldPurchase > 0 && oldPrice > 0 && oldPurchase < oldPrice) {
                          const oldMU = (1 - oldPurchase / oldPrice) * 100;
                          if (oldMU > 0 && oldMU < 100) {
                            return `${Math.round(oldMU)}%`;
                          }
                        }
                        return "N/A";
                      })()}
                    </Badge>
                  )}
                </div>
                <div className="relative">
                  <Tag className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="mu"
                    type="number"
                    step="1"
                    min="0"
                    max="99"
                    value={mu}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Only allow integers (empty string, or valid integer including 0)
                      if (value === "" || /^\d+$/.test(value)) {
                        setMu(value);
                        priceManuallyEditedRef.current = false;
                        muAutoCalculatedRef.current = false;
                        muManuallyEditedRef.current = true; // Mark as manually edited
                      }
                    }}
                    className="pl-10"
                    placeholder="Enter margin unit %"
                    disabled={isLoading}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Auto-calculates price from MU, or calculates MU when both prices are entered
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="flex items-center">
                Price
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="price"
                  type="number"
                  step="any"
                  {...register("price", {
                    onChange: (e) => {
                      priceManuallyEditedRef.current = true;
                    },
                  })}
                  onFocus={() => {
                    priceManuallyEditedRef.current = true;
                  }}
                  className="pl-10"
                  placeholder="0.00"
                  disabled={isLoading}
                />
              </div>
              {errors.price && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <div className="relative">
                <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="description"
                  {...register("description")}
                  className="pl-10"
                  placeholder="Enter product description (optional)"
                  disabled={isLoading}
                />
              </div>
              {errors.description && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="productType" className="flex items-center">
                Product Type
                <RequiredIndicator />
              </Label>
              <Select
                value={selectedProductType ? "raw" : "product"}
                onValueChange={(value) =>
                  setValue("is_raw_product", value === "raw")
                }
                disabled={isLoading}
              >
                <SelectTrigger>
                  <div className="flex items-center">
                    <Package className="h-4 w-4 mr-2 text-muted-foreground" />
                    <SelectValue placeholder="Select product type" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="product">Product</SelectItem>
                  <SelectItem value="raw">Raw Product</SelectItem>
                </SelectContent>
              </Select>
              {errors.is_raw_product && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.is_raw_product.message}
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-primary hover:bg-primary"
                disabled={isLoading || isLoadingCategories}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditMode ? "Updating..." : "Adding..."}
                  </>
                ) : isEditMode ? (
                  "Update Product"
                ) : (
                  "Add Product"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
