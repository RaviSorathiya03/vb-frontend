import React, { useEffect, useRef, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Barcode, FileText, IndianRupee, Plus, PlusCircle, X, Tag, ShoppingCart } from "lucide-react";
import SelectProduct from "@/components/shared/select-product";
import { useParams, useNavigate } from "react-router-dom";
import { Separator } from "../ui/separator";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createProductSchema, getBarcodeById, productById, updateProduct } from "@/services/api";
import toast from "react-hot-toast";
import { useCreateProductSchema, useProductSchemaDetail, useUpdateProductSchema } from "@/hooks/use-product-schema";
import { cn } from "@/lib/utils";

const productSchema = z.object({
  product_id: z.string().uuid("Please select product"),
  items: z.array(
    z.object({
      product_id: z.string().uuid("Please select product"),
      quantity: z.number("please enter quantity").min(0, "Quantity must be greater than 0"),
      remark: z.string().max(500).optional().nullable(),
      purchase: z.number().min(0, "Rate must be greater than 0"),
      code: z.string().optional().nullable(),
    })
  ),
  additional_charges: z
    .array(
      z.object({
        name: z.string().min(1, "Charge name is required"),
        amount: z.number().min(0, "Amount must be at least 0"),
      })
    )
    .max(5),
  description: z.string().optional().nullable(),
  purchase_price: z.coerce.number().min(0, "Purchase price must be greater than 0").optional(),
  selling_price: z.coerce.number().min(0, "Selling price must be greater than 0").optional(),
});

const AddProductSchema = () => {
  const { storeId, id } = useParams();
  const navigate = useNavigate();
  const productRefs = useRef({});
  const addItemRef = useRef(null);
  const addChargeRef = useRef(null);
  const updateProductSchemaQuery = useUpdateProductSchema();
  const createProductSchemaQuery = useCreateProductSchema();
  const queryClient = useQueryClient();
  const [scannerInput, setScannerInput] = useState("");
  const [isLoadingScannedProduct, setIsLoadingScannedProduct] = useState(false);
  const scannerInputRef = useRef(null);
  const [mu, setMu] = useState("");
  const sellingPriceManuallyEditedRef = useRef(false);
  const purchasePriceManuallyEditedRef = useRef(false);
  const muAutoCalculatedRef = useRef(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
    setValue,
    getValues,
    trigger,
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      product_id: "",
      items: [],
      additional_charges: [],
      description: "",
      purchase_price: "",
      selling_price: "",
    },
  });

  const { data } = useProductSchemaDetail(id);
  const selectedProductId = watch("product_id");

  // Fetch product details when product_id is selected
  const { data: selectedProductData } = useQuery({
    queryKey: ["product", selectedProductId],
    queryFn: () => productById(selectedProductId),
    enabled: !!selectedProductId,
    select: (data) => data?.data || data,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const {
    fields: chargeFields,
    append: appendCharge,
    remove: removeCharge,
  } = useFieldArray({
    control,
    name: "additional_charges",
  });

  useEffect(() => {
    if (data) {
      reset({
        product_id: data.product_id,
        items:
          data.items?.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            purchase: item.purchase,
            code: item.code,
            product: item.product,
            remark: item.remark || "",
          })) || [],
        additional_charges:
          data.additional_charges?.map((charge) => ({
            name: charge.name,
            amount: charge.amount,
          })) || [],
        description: data.description || "",
        purchase_price: data.product?.purchase_price || "",
        selling_price: data.product?.price || "",
      });
    }
  }, [data, reset]);

  // Watch items to calculate total purchase price
  const items = watch("items");
  const totalPurchasePrice = items?.reduce((total, item) => {
    const purchasePrice = item.purchase || 0;
    const quantity = item.quantity || 0;
    return total + purchasePrice * quantity;
  }, 0) || 0;

  // Watch additional charges to calculate total (subtotal + additional charges)
  const additionalCharges = watch("additional_charges");
  const totalAdditionalCharges = additionalCharges?.reduce((total, charge) => {
    return total + (charge.amount || 0);
  }, 0) || 0;
  
  // Total = subtotal (items) + additional charges
  const totalPrice = totalPurchasePrice + totalAdditionalCharges;

  // Update purchase_price and selling_price when product is selected
  useEffect(() => {
    if (selectedProductData && selectedProductId) {
      // Use total (subtotal + additional charges) for purchase_price
      const newPurchasePrice = totalPrice > 0 ? totalPrice : selectedProductData.purchase_price || "";
      setValue("purchase_price", newPurchasePrice);
      
      // Only set selling price from product data, don't calculate using old ratio
      setValue("selling_price", selectedProductData.price || "");
      setMu("");
      sellingPriceManuallyEditedRef.current = false;
      purchasePriceManuallyEditedRef.current = false;
      muAutoCalculatedRef.current = false;
    }
  }, [selectedProductData, selectedProductId, setValue, totalPrice]);

  // Update purchase_price when total changes (if items exist and purchase_price hasn't been manually edited)
  const purchasePrice = watch("purchase_price");
  const sellingPrice = watch("selling_price");

  useEffect(() => {
    // Update purchase_price to total (subtotal + additional charges) when it changes
    if (totalPrice > 0 && selectedProductId && !purchasePriceManuallyEditedRef.current) {
      setValue("purchase_price", totalPrice, { shouldValidate: true });
      // Recalculate selling price only if MU is set, using totalPrice
      if (mu && !sellingPriceManuallyEditedRef.current) {
        const marginUnit = parseFloat(mu);
        if (!isNaN(marginUnit) && marginUnit > 0 && marginUnit < 100) {
          const calculatedPrice = totalPrice / (1 - marginUnit / 100);
          const roundedPrice = Math.round(calculatedPrice * 100) / 100;
          // flor value to , with out decimal
          const flooredPrice = Math.ceil(roundedPrice);
          setValue("selling_price", flooredPrice, { shouldValidate: true });
        }
      }
    }
  }, [totalPrice, setValue, mu, selectedProductId]);

  // Calculate selling price when mu or purchase_price changes (Margin Unit formula)
  // Only calculate if selling_price was NOT manually edited and MU was NOT auto-calculated
  useEffect(() => {
    // Don't recalculate if selling_price was manually edited (user wants to keep their value)
    if (sellingPriceManuallyEditedRef.current) {
      return;
    }
    
    // Don't recalculate if MU was just auto-calculated from prices (to prevent circular calculation)
    if (muAutoCalculatedRef.current) {
      muAutoCalculatedRef.current = false;
      return;
    }
    
    if (mu && purchasePrice && selectedProductId) {
      const purchase = parseFloat(purchasePrice);
      const marginUnit = parseFloat(mu);
      if (!isNaN(purchase) && purchase > 0 && !isNaN(marginUnit) && marginUnit > 0 && marginUnit < 100) {
        // Margin Unit formula: Price = Purchase_Price / (1 - MU/100)
        const calculatedPrice = purchase / (1 - marginUnit / 100);
        const roundedPrice = Math.round(calculatedPrice * 100) / 100;
        setValue("selling_price", roundedPrice.toFixed(2), { shouldValidate: true });
      }
    }
  }, [mu, purchasePrice, setValue, selectedProductId]);

  // Calculate MU when both purchase_price and selling_price have values
  // Only calculate when either price was manually edited (not on initial load)
  useEffect(() => {
    if (purchasePrice && sellingPrice && selectedProductId) {
      const purchase = parseFloat(purchasePrice);
      const price = parseFloat(sellingPrice);
      if (!isNaN(purchase) && purchase > 0 && !isNaN(price) && price > 0 && purchase < price) {
        // Only calculate MU if either purchase_price or selling_price was manually edited
        // This ensures MU stays empty on initial load and only calculates when user enters new amounts
        const purchasePriceManuallyEdited = purchasePriceManuallyEditedRef.current;
        const sellingPriceManuallyEdited = sellingPriceManuallyEditedRef.current;
        const shouldCalculateMU = purchasePriceManuallyEdited || sellingPriceManuallyEdited;
        
        if (shouldCalculateMU) {
          // Calculate MU from: Price = Purchase_Price / (1 - MU/100)
          // Rearranged: MU = (1 - Purchase_Price / Price) * 100
          const calculatedMU = (1 - purchase / price) * 100;
          if (calculatedMU > 0 && calculatedMU < 100) {
            muAutoCalculatedRef.current = true;
            setMu(calculatedMU.toFixed(2));
          }
        }
      }
    }
  }, [purchasePrice, sellingPrice, selectedProductId]);

  const handleAddProduct = () => {
    append({ product_id: "", quantity: 1, remark: "" });
    setTimeout(() => {
      const newIndex = fields.length;
      if (productRefs.current[newIndex]) {
        productRefs.current[newIndex].focus();
      }
    }, 50);
  };

  const handleFormSubmit = async (formData) => {
    try {
      // Handle your form submission here
      // remove purchase price,code,total from the all items in data
      const newItems = formData.items.map((item) => {
        const { purchase, code, ...rest } = item;
        return rest;
      });
      
      const schemaData = {
        ...formData,
        items: newItems,
      };

      // Remove purchase_price and selling_price from schema data as they're not part of schema
      const { purchase_price, selling_price, ...schemaPayload } = schemaData;

      const handleSuccess = () => {
        // Update product with new purchase_price and selling_price if provided
        // Include all required fields like in AddProductModal
        if (formData.product_id && selectedProductData) {
          // Convert to numbers if they exist
          const newPurchasePrice = purchase_price !== undefined && purchase_price !== "" 
            ? Number.parseFloat(purchase_price) 
            : selectedProductData.purchase_price;
          const newSellingPrice = selling_price !== undefined && selling_price !== "" 
            ? Number.parseFloat(selling_price) 
            : selectedProductData.price;

          const updateData = {
            // Include all existing product fields (required by API)
            name: selectedProductData.name || "",
            code: selectedProductData.code || "",
            description: selectedProductData.description || "",
            category_id: selectedProductData.category_id || "",
            is_raw_product: selectedProductData.is_raw_product || false,
            // Update with new values if provided, otherwise keep existing
            purchase_price: newPurchasePrice || 0,
            price: newSellingPrice || 0,
          };

          updateProduct(formData.product_id, updateData)
            .then(() => {
              queryClient.invalidateQueries({ queryKey: ["product", formData.product_id] });
              queryClient.invalidateQueries({ queryKey: ["products"] });
              toast.success("Product prices updated successfully");
            })
            .catch((error) => {
              console.error("Error updating product:", error);
              toast.error("Failed to update product prices");
            });
        }
        reset();
        navigate(-1);
      };

      if (id) {
        updateProductSchemaQuery.mutate(
          {
            id,
            data: schemaPayload,
          },
          {
            onSuccess: handleSuccess,
          }
        );
      } else {
        createProductSchemaQuery.mutate(
          schemaPayload,
          {
            onSuccess: handleSuccess,
          }
        );
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  const removeItems = (index) => {
    remove(index);
    scannerInputRef.current.focus();
  };

  const checkProductAlreadyExistsInItems = (product_id, index) => {
    if (watch("items").some((item, i) => item.product_id === product_id && i !== index)) {
      toast.error("Product already exists in items");
      removeItems(index);
    }
  };

  const handleScannerSubmit = async (e) => {
    e.preventDefault();
    if (!scannerInput.trim()) return;
    setIsLoadingScannedProduct(true);

    try {
      const barcodeData = await getBarcodeById(storeId, scannerInput.padStart(6, "0"));
      if (barcodeData?.product) {
        // Find existing item by product code
        const existingIndex = watch("items").findIndex((item) => item.product_id === barcodeData.product.id);

        if (existingIndex !== -1) {
          // Update quantity for existing item
          const currentQty = Number.parseFloat(getValues(`items.${existingIndex}.quantity`)) || 0;
          const barcodeQty = Number.parseFloat(barcodeData.quantity) || 1;
          const newQty = currentQty + barcodeQty;

          setValue(`items.${existingIndex}.quantity`, newQty);
          setValue(`items.${existingIndex}.rate`, barcodeData.product.price);
          setValue(`items.${existingIndex}.purchase`, barcodeData.product.purchase_price);
          setValue(`items.${existingIndex}.amount`, newQty * barcodeData.product.purchase_price);
          setValue(`items.${existingIndex}.product`, barcodeData.product);
          toast.success(`Updated quantity: ${barcodeData.product.name} (${newQty})`);
        } else {
          // Add new item
          const newItem = {
            product_id: barcodeData.product.id,
            product: barcodeData.product,
            quantity: Number.parseFloat(barcodeData.quantity) || 1,
            rate: barcodeData.product.price,
            purchase: barcodeData.product.purchase_price,
            code: barcodeData.product.code,
            amount:
              Number.parseFloat(barcodeData.product.purchase_price) * (Number.parseFloat(barcodeData.quantity) || 1),
            remark: "",
          };
          append(newItem);
          toast.success(`Added: ${barcodeData.product.name}`);
        }
      } else {
        toast.error("Product not found");
      }
    } catch (err) {
      console.error("Error scanning product:", err.message);
      toast.error("Error scanning product");
    } finally {
      setIsLoadingScannedProduct(false);
      setScannerInput("");
      // Ensure focus returns to scanner input immediately
      requestAnimationFrame(() => {
        if (scannerInputRef.current) {
          scannerInputRef.current.focus();
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-start gap-2">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">Add Products Schema</h1>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="product-search" className="text-lg font-medium">
              Select Product
            </Label>
          </div>
          <div className="relative">
            <SelectProduct
              storeId={storeId}
              defaultValue={data?.product?.id ? data?.product : undefined}
              onProductSelect={async (value) => {
                setValue(`product_id`, value.id);
                setValue("purchase_price", value.purchase_price || "");
                setValue("selling_price", value.price || "");
                setMu("");
                sellingPriceManuallyEditedRef.current = false;
                purchasePriceManuallyEditedRef.current = false;
                muAutoCalculatedRef.current = false;
                await trigger(`product_id`);
              }}
              className={`${errors.product_id ? "border-red-500 border-1 rounded-md" : ""} w-full`}
            />
            {errors.product_id && <p className="text-sm text-red-500 mt-1">{errors.product_id.message}</p>}
          </div>
        </div>
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-medium">Product Details</h3>
          </div>

          <div className="bg-gray-50 border rounded-lg p-5 space-y-5">
            <div className="grid grid-cols-12 gap-2 font-medium text-gray-500 px-1">
              <div className="col-span-4">Product</div>
              <div className="col-span-2">Code</div>
              <div className="col-span-1">Quantity</div>
              <div className="col-span-1">Purchase Price</div>
              <div className="col-span-1">Total</div>
              <div className="col-span-2">Remarks</div>
              <div className="col-span-1">Delete</div>
            </div>

            <Separator className="bg-gray-200" />

            {fields?.map((field, index) => (
              <div key={field.id} className={cn("grid grid-cols-12 gap-2 items-start")}>
                <div className="col-span-4">
                  <SelectProduct
                    ref={(el) => (productRefs.current[index] = el)}
                    storeId={storeId}
                    defaultValue={field?.product}
                    className="w-full"
                    onProductSelect={async (value) => {
                      console.log("Selected product:", value);
                      setValue(`items.${index}.product_id`, value.id);
                      setValue(`items.${index}.purchase`, value.purchase_price);
                      setValue(`items.${index}.code`, value.code);
                      checkProductAlreadyExistsInItems(value.id, index);
                      await trigger(`items.${index}.product_id`);
                    }}
                    showPriceName={"purchase_price"}
                    removeProductId={watch("product_id")}
                  />
                  {errors.items?.[index]?.product_id && (
                    <p className="text-sm text-red-500 mt-1">{errors.items[index].product_id.message}</p>
                  )}
                </div>
                <div className="col-span-2">
                  <Input type="text" disabled {...register(`items.${index}.code`)} readOnly />
                </div>
                <div className="col-span-1">
                  <Input type="number" {...register(`items.${index}.quantity`, { valueAsNumber: true })} />
                  {errors.items?.[index]?.quantity && (
                    <p className="text-sm text-red-500 mt-1">{errors.items[index].quantity.message}</p>
                  )}
                </div>
                <div className="col-span-1">
                  <Input
                    type="number"
                    min="0"
                    disabled
                    {...register(`items.${index}.purchase`, { valueAsNumber: true })}
                    readOnly
                  />
                </div>
                <div className="col-span-1">
                  <Input
                    type="number"
                    min="0"
                    disabled
                    value={watch(`items.${index}.quantity`) * watch(`items.${index}.purchase`)}
                    readOnly
                  />
                </div>
                <div className="col-span-2">
                  <Input {...register(`items.${index}.remark`)} placeholder="Add remarks..." />

                  {errors.items?.[index]?.remark && (
                    <p className="text-sm text-red-500 mt-1">{errors.items[index].remark.message}</p>
                  )}
                </div>
                <div className="col-span-1 flex justify-center">
                  {index > 0 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItems(index)}
                      className="text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md cursor-pointer">
                      <X size={18} className="text-red-500" />
                    </Button>
                  )}
                </div>
              </div>
            ))}

            <div className="flex items-start gap-2">
              <div className="relative w-full">
                <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 " />
                <Input
                  type="text"
                  placeholder="Scan barcode"
                  value={scannerInput}
                  onChange={(e) => setScannerInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleScannerSubmit(e);
                    }
                  }}
                  ref={scannerInputRef}
                  disabled={isLoadingScannedProduct}
                  className="w-full border-dashed border-blue-300 pl-10 text-primary hover:text-primary hover:bg-blue-50 cursor-pointer"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-dashed border-blue-300 text-primary hover:text-primary hover:bg-blue-50 cursor-pointer"
                onClick={handleAddProduct}
                ref={addItemRef}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Another Product
              </Button>
            </div>
          </div>
        </div>

        {/* Additional Charges Section */}
        <div className="space-y-5">
          <div className="flex items-center gap-2 justify-between">
            <div className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-medium">Additional Charges</h3>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-5 space-y-2">
            {chargeFields.length === 0 && <p className="text-slate-400 text-sm">No additional charges added.</p>}
            {chargeFields.map((field, idx) => (
              <div key={field.id} className="flex gap-2 items-center mb-2">
                <Input placeholder="Charge name" {...register(`additional_charges.${idx}.name`)} className="w-1/2" />
                <Input
                  type="number"
                  min="0"
                  placeholder="Amount"
                  {...register(`additional_charges.${idx}.amount`, { valueAsNumber: true })}
                  className="w-1/4"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    removeCharge(idx);
                    addChargeRef.current.focus();
                  }}
                  className="text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md cursor-pointer">
                  <X className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            ))}
            {errors.additional_charges && (
              <p className="text-sm text-red-500 mt-1">{errors.additional_charges.message}</p>
            )}

            <Button
              type="button"
              variant="ghost"
              className="text-primary hover:text-primary hover:bg-blue-50 cursor-pointer"
              onClick={() => appendCharge({ name: "", amount: 0 })}
              ref={addChargeRef}>
              <Plus className="mr-2 h-4 w-4" />
              Add Charge
            </Button>
          </div>
        </div>

        {/* Product Price Update Section */}
        {selectedProductId && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-medium">Update Product Prices</h3>
            </div>

            <div className="bg-gray-50 rounded-lg p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="purchase_price" className="flex items-center">
                      Purchase Price
                    </Label>
                    {selectedProductData?.purchase_price && (
                      <Badge variant="outline" className="text-xs">
                        Old: ₹{selectedProductData.purchase_price.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </Badge>
                    )}
                  </div>
                  <div className="relative">
                    <ShoppingCart className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                      id="purchase_price"
                      type="number"
                      step="any"
                      {...register("purchase_price", {
                        valueAsNumber: true,
                        onChange: () => {
                          purchasePriceManuallyEditedRef.current = true;
                        },
                      })}
                      onFocus={() => {
                        purchasePriceManuallyEditedRef.current = true;
                      }}
                      className="pl-10"
                      placeholder="0.00"
                    />
                  </div>
                  {errors.purchase_price && (
                    <p className="text-sm text-red-500 font-medium">{errors.purchase_price.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Default: Total (Subtotal: ₹{totalPurchasePrice.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} + Additional Charges: ₹{totalAdditionalCharges.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} = ₹{totalPrice.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })})
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="mu" className="flex items-center">
                      MU (%)
                    </Label>
                    {watch("purchase_price") && watch("selling_price") && (
                      <Badge variant="outline" className="text-xs">
                        Old: {(() => {
                          // current purchase price and price
                          const currentPurchase = watch("purchase_price");
                          const currentPrice = watch("selling_price");

                          if (currentPurchase > 0 && currentPrice > 0 ) {
                            const currentMU = (1 - currentPurchase / currentPrice) * 100;
                            return `${currentMU.toFixed(2)}%`;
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
                      step="any"
                      value={mu}
                      onChange={(e) => {
                        setMu(e.target.value);
                        sellingPriceManuallyEditedRef.current = false;
                        muAutoCalculatedRef.current = false;
                      }}
                      className="pl-10"
                      placeholder="Enter margin unit %"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Auto-calculates selling price from MU, or calculates MU when both prices are entered</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="selling_price" className="flex items-center">
                      Selling Price
                    </Label>
                    {selectedProductData?.price && (
                      <Badge variant="outline" className="text-xs">
                        Old: ₹{selectedProductData.price.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </Badge>
                    )}
                  </div>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                      id="selling_price"
                      type="number"
                      step="any"
                      {...register("selling_price", {
                        valueAsNumber: true,
                        onChange: () => {
                          sellingPriceManuallyEditedRef.current = true;
                        },
                      })}
                      onFocus={() => {
                        sellingPriceManuallyEditedRef.current = true;
                      }}
                      className="pl-10"
                      placeholder="0.00"
                    />
                  </div>
                  {errors.selling_price && (
                    <p className="text-sm text-red-500 font-medium">{errors.selling_price.message}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <Label htmlFor="description" className="text-lg font-medium">
                Description (Optional)
              </Label>
            </div>
          </div>
          <div className="flex items-stretch gap-5">
            <div className="bg-gray-50 rounded-lg w-[70%] p-5">
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Add any additional description..."
                className="h-full "
              />
              {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>}
            </div>
            <div className="bg-gray-50 flex flex-col justify-between rounded-lg w-[30%] p-5">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="font-light">Sub Total :</span>
                  <span className="font-medium">
                    ₹
                    {watch("items")?.reduce((total, item) => {
                      const purchasePrice = item.purchase || 0;
                      const quantity = item.quantity || 0;
                      return total + purchasePrice * quantity;
                    }, 0)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-light">Additional Charges :</span>
                  <span className="font-medium">
                    ₹
                    {watch("additional_charges")?.reduce((total, charge) => {
                      return total + charge.amount;
                    }, 0)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-light">Total :</span>
                  <span className="font-medium">
                    ₹
                    {watch("items")?.reduce((total, item) => {
                      const purchasePrice = item.purchase || 0;
                      const quantity = item.quantity || 0;
                      return total + purchasePrice * quantity;
                    }, 0) +
                      watch("additional_charges")?.reduce((total, charge) => {
                        return total + charge.amount;
                      }, 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pb-4">
          <Button type="button" variant="outline" className="cursor-pointer" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" className="cursor-pointer">
            {id ? "Update" : "Create"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddProductSchema;
