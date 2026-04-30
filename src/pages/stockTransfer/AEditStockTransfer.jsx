"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useParams, useNavigate } from "react-router-dom";
import {
  Loader2,
  X,
  Plus,
  Search,
  Package,
  Trash2,
  ShoppingCart,
  AlertTriangle,
  ArrowLeft,
  Barcode,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  storeList,
  ProductStockList,
  getBarcodeById,
  getStockTransferById,
  updateStockTransfer,
  getBillById,
  createStockTransfer,
} from "@/services/api";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useDebounce } from "@/hooks/useDebounce";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";

// Validation schema
const stockTransferSchema = z.object({
  to_store_id: z.string().min(1, "Please select a store"),
  items: z.array(
    z.object({
      id: z.string().optional(),
      code: z.string().optional(),
      name: z.string().optional(),
      quantity: z.union([z.string(), z.number()]).optional(),
      rate: z.union([z.string(), z.number()]).optional(),
      amount: z.union([z.string(), z.number()]).optional(),
      remarks: z.string().optional(),
    })
  ),
  tax: z.string().optional(),
  remark: z.string().optional(),
  mu: z.string().optional(),
});

export default function EditStockTransfer() {
  const { stockTransferId, storeId } = useParams();
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [activeItemIndex, setActiveItemIndex] = useState(null);
  const [selectedDropdownIndex, setSelectedDropdownIndex] = useState(0);
  const [scannerInput, setScannerInput] = useState("");
  const [isScannedProductLoading, setIsLoadingScannedProduct] = useState(false);
  const [outOfStockItems, setOutOfStockItems] = useState([]);
  const [openDropdownIndex, setOpenDropdownIndex] = useState(null);
  const scannerInputRef = useRef(null);
  const productInputRefs = useRef({});

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const debouncedProductSearch = useDebounce(productSearchTerm, 300);

  const form = useForm({
    resolver: zodResolver(stockTransferSchema),
    defaultValues: {
      to_store_id: "",
      items: [],
      tax: "0",
      remark: "",
      mu: "2",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const watchedItems = form.watch("items");
  const watchedTax = form.watch("tax") || "0";
  const watchedMU = form.watch("mu") || "2";

  // Fetch stores list
  const { data: stores = [] } = useQuery({
    queryKey: ["stores"],
    queryFn: () => storeList(),
  });

  // Fetch existing stock transfer
  const { data: stockTransfer, isLoading: isLoadingStockTransfer } = useQuery({
    queryKey: ["stockTransfer", stockTransferId],
    queryFn: () => getStockTransferById(stockTransferId),
    enabled: !!stockTransferId,
  });

  // Debug: Log stock transfer data
  useEffect(() => {
    if (stockTransfer) {
      console.log("Stock transfer data:", stockTransfer);
      console.log("Additional charges:", stockTransfer?.additional_charges);
    }
  }, [stockTransfer]);

  // Fetch bill data from sender store
  const { data: billData, isLoading: isLoadingBill } = useQuery({
    queryKey: ["bill", stockTransfer?.sale_transaction_id],
    queryFn: () => getBillById(stockTransfer?.sale_transaction_id),
    enabled: !!stockTransfer?.sale_transaction_id,
  });

  useEffect(() => {
    if (billData && !(stockTransfer?.requested_products?.length > 0)) {
      form.reset({
        to_store_id: billData?.party?.id,
        items: billData?.products?.map((product) => {
          const quantity = Number(product.quantity) || 0;
          const rate = Number(product.price) || 0;
          return {
            id: product?.id,
            code: product.code,
            name: product.name,
            quantity: product.quantity,
            rate: product.price,
            amount: (quantity * rate).toFixed(2),
            remarks: product.remarks,
          };
        }),
        tax: "0",
        remark: billData.remark,
        mu: "2", // Add default MU value
      });
    }
    if (stockTransfer?.requested_products?.length > 0) {
      // Extract MU value from existing additional_charges
      const existingMU = stockTransfer?.additional_charges?.find(
        (charge) => charge.name === "MU"
      );
      const muValue = existingMU ? "2" : "2"; // Default to 2 if no MU found

      form.reset({
        to_store_id: stockTransfer?.receiver_store?.id,
        items: stockTransfer?.requested_products?.map((product) => {
          const quantity = Number(product.quantity) || 0;
          const rate = Number(product.purchase_price) || 0;
          return {
            id: product?.id,
            code: product.code,
            name: product.name,
            quantity: product.quantity,
            rate: product.purchase_price,
            amount: (quantity * rate).toFixed(2),
            remarks: product.remarks,
          };
        }),
        mu: muValue,
      });
    }
  }, [billData, stockTransfer]);

  // Fetch products
  const { data: products = [], isLoading: isLoadingProducts } = useQuery({
    queryKey: ["products", storeId, "search", debouncedProductSearch],
    queryFn: () =>
      ProductStockList(storeId, { search: debouncedProductSearch, limit: 20 }),
    enabled:
      !!storeId &&
      (debouncedProductSearch.length > 1 || openDropdownIndex !== null),
  });

  const { data: allProducts = [] } = useQuery({
    queryKey: ["products", storeId, "all"],
    queryFn: () => ProductStockList(storeId, { limit: 100 }),
    enabled: !!storeId,
  });

  const createTransferMutation = useMutation({
    mutationFn: (transferData) => createStockTransfer(storeId, transferData),
    onSuccess: () => {
      toast.success("Stock transfer created successfully");
      form.reset({
        to_store_id: "",
        items: [],
        tax: "0",
        remark: "",
      });
      navigate(-1);
      queryClient.invalidateQueries(["stockTransfers", storeId]);
    },
    onError: (error) => {
      toast.error(
        `Failed to create transfer: ${error.message || "Unknown error"}`
      );
    },
  });

  const calculateItemAmount = (quantity, rate) => {
    return (Number.parseFloat(quantity) * Number.parseFloat(rate)).toFixed(2);
  };

  const findExistingProduct = (code) => {
    return fields.findIndex((field) => {
      return field.code && field.code.toLowerCase() === code.toLowerCase();
    });
  };

  // Check if product is out of stock
  const checkStockAvailability = (product, quantity) => {
    const currentStock = Number.parseFloat(product.stock) || 0;
    const requestedQuantity = Number.parseFloat(quantity) || 0;
    return currentStock >= requestedQuantity;
  };

  // Update out of stock items
  const updateOutOfStockItems = () => {
    const outOfStock = watchedItems.filter((item) => {
      const product = allProducts.find((p) => p.id === item.id);
      return product && !checkStockAvailability(product, item.quantity);
    });
    setOutOfStockItems(outOfStock);
  };

  // Handle product selection
  const handleSelectProduct = (product, index) => {
    if (!product?.id || !product?.name) {
      toast.error("Invalid product selected");
      return;
    }

    // Check if product has any stock
    if (Number.parseFloat(product.stock) <= 0) {
      toast.error(`No stock available for ${product.name}`);
      return;
    }

    const existingIndex = findExistingProduct(product.code);

    if (existingIndex !== -1 && existingIndex !== index) {
      const currentQty =
        Number.parseFloat(form.getValues(`items.${existingIndex}.quantity`)) ||
        0;
      const newQty = currentQty + 1;

      if (!checkStockAvailability(product, newQty)) {
        toast.error(`Not enough stock available for ${product.name}`);
        return;
      }

      form.setValue(`items.${existingIndex}.quantity`, newQty.toString());
      form.setValue(
        `items.${existingIndex}.amount`,
        (
          newQty *
          Number.parseFloat(form.getValues(`items.${existingIndex}.rate`) || 0)
        ).toString()
      );
      remove(index);
      toast.success(`Updated quantity: ${product.name} (${newQty})`);
      return;
    }

    form.setValue(`items.${index}.id`, product.id);
    form.setValue(`items.${index}.name`, product.name);
    form.setValue(`items.${index}.code`, product.code || "");
    form.setValue(
      `items.${index}.rate`,
      product.purchase_price?.toString() || "0"
    );
    form.setValue(
      `items.${index}.amount`,
      Number.parseFloat(product.purchase_price || 0).toString()
    );
    form.setValue(`items.${index}.quantity`, "1");

    setOpenDropdownIndex(null);
    setActiveItemIndex(null);
    setProductSearchTerm("");
    updateOutOfStockItems();
  };

  const handleScannerSubmit = async () => {
    if (!scannerInput.trim()) return;
    setIsLoadingScannedProduct(true);

    try {
      const barcodeData = await getBarcodeById(
        storeId,
        scannerInput.padStart(6, "0")
      );
      if (barcodeData?.product) {
        // Check if product has any stock
        if (Number.parseFloat(barcodeData.product.stock) <= 0) {
          toast.error(`No stock available for ${barcodeData.product.name}`);
          return;
        }

        const existingIndex = findExistingProduct(barcodeData.product.code);

        if (existingIndex !== -1) {
          const currentQty =
            Number.parseFloat(
              form.getValues(`items.${existingIndex}.quantity`)
            ) || 0;
          const barcodeQty = Number.parseFloat(barcodeData.quantity) || 1;
          const newQty = currentQty + barcodeQty;

          if (!checkStockAvailability(barcodeData.product, newQty)) {
            toast.error(
              `Not enough stock available for ${barcodeData.product.name}`
            );
            return;
          }

          form.setValue(`items.${existingIndex}.quantity`, newQty.toString());
          form.setValue(
            `items.${existingIndex}.amount`,
            (
              newQty *
              Number.parseFloat(barcodeData.product.purchase_price || 0)
            ).toString()
          );

          toast.success(
            `Updated quantity: ${barcodeData.product.name} (${newQty})`
          );
        } else {
          const newItem = {
            id: barcodeData.product.id,
            name: barcodeData.product.name,
            quantity: barcodeData.quantity?.toString() || "1",
            code: barcodeData.product.code,
            remarks: "",
            rate: barcodeData.product.purchase_price?.toString() || "0",
            amount: (
              Number.parseFloat(barcodeData.product.purchase_price || 0) *
              Number.parseFloat(barcodeData.quantity || 1)
            ).toString(),
          };

          if (!checkStockAvailability(barcodeData.product, newItem.quantity)) {
            toast.error(
              `Not enough stock available for ${barcodeData.product.name}`
            );
            return;
          }

          const currentItems = form.getValues("items") || [];
          form.setValue("items", [...currentItems, newItem]);
          toast.success(`Added: ${barcodeData.product.name}`);
        }
      } else {
        toast.error("Product not found");
      }
    } catch {
      toast.error("Error scanning product");
    } finally {
      setIsLoadingScannedProduct(false);
      setScannerInput("");
      if (scannerInputRef.current) {
        scannerInputRef.current.focus();
      }
    }
  };

  // Handle quantity change
  const handleQuantityChange = (index, value) => {
    const quantity = Number.parseFloat(value) || 0;
    const product = allProducts.find(
      (p) => p.id === form.getValues(`items.${index}.id`)
    );
    const rate = Number.parseFloat(form.getValues(`items.${index}.rate`)) || 0;
    const amount = (quantity * rate).toFixed(2);

    if (product) {
      if (!checkStockAvailability(product, quantity)) {
        toast.error(
          `Not enough stock available for ${product.name}. Available: ${product.stock}`
        );
        form.setValue(`items.${index}.quantity`, product.stock.toString());
        const fixedAmount = (Number(product.stock) * rate).toFixed(2);
        form.setValue(`items.${index}.amount`, fixedAmount);
      } else {
        form.setValue(`items.${index}.quantity`, value);
        form.setValue(`items.${index}.amount`, amount);
      }
    } else {
      form.setValue(`items.${index}.quantity`, value);
      form.setValue(`items.${index}.amount`, amount);
    }

    updateOutOfStockItems();
  };

  // Handle rate change
  const handleRateChange = useCallback(
    (index, value) => {
      const quantity =
        Number.parseFloat(form.getValues(`items.${index}.quantity`)) || 0;
      const rate = Number.parseFloat(value) || 0;
      const amount = (quantity * rate).toFixed(2);

      form.setValue(`items.${index}.rate`, value);
      form.setValue(`items.${index}.amount`, amount);
    },
    [form]
  );

  // Handle keyboard navigation in product dropdown
  const handleProductKeyDown = (e, index) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedDropdownIndex((prev) =>
        Math.min(prev + 1, products.length - 1)
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedDropdownIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (products[selectedDropdownIndex]) {
        handleSelectProduct(products[selectedDropdownIndex], index);
      }
    } else if (e.key === "Escape") {
      setOpenDropdownIndex(null);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        productInputRefs.current[openDropdownIndex] &&
        !productInputRefs.current[openDropdownIndex].contains(event.target)
      ) {
        setOpenDropdownIndex(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openDropdownIndex]);

  // Focus scanner input on mount
  useEffect(() => {
    if (scannerInputRef.current) {
      scannerInputRef.current.focus();
    }
  }, []);

  // Update out of stock items when items change
  useEffect(() => {
    updateOutOfStockItems();
  }, [watchedItems]);

  const updateTransferMutation = useMutation({
    mutationFn: (transferData) =>
      updateStockTransfer(stockTransferId, transferData),
    onSuccess: () => {
      toast.success("Stock transfer updated successfully");
      navigate(-1);
      queryClient.invalidateQueries(["stockTransfers", storeId]);
    },
    onError: (error) => {
      toast.error(
        `Failed to update transfer: ${error.message || "Unknown error"}`
      );
    },
  });

  const calculateTotal = () => {
    // Calculate subtotal from items
    const subtotal = watchedItems.reduce((sum, item) => {
      return sum + (Number.parseFloat(item.amount) || 0);
    }, 0);

    // Calculate tax amount
    const taxPercentage = Number.parseFloat(watchedTax) || 0;
    const taxAmount = (subtotal * taxPercentage) / 100;

    // Calculate MU amount using the correct formula: MU Amount = (Subtotal + Tax) / (1 - MU_percentage)
    const muPercentage = Number.parseFloat(watchedMU) || 0;
    const muAmount =
      muPercentage > 0
        ? (subtotal + taxAmount) / (1 - muPercentage / 100) -
          (subtotal + taxAmount)
        : 0;

    // Calculate final total
    const total = subtotal + taxAmount + muAmount;

    return {
      subtotal: subtotal.toFixed(2),
      taxAmount: taxAmount.toFixed(2),
      muAmount: muAmount.toFixed(2),
      total: total.toFixed(2),
    };
  };

  const { subtotal, taxAmount, muAmount, total } = calculateTotal();

  const onSubmit = async (data) => {
    try {
      // if (outOfStockItems.length > 0) {
      //   toast.error("Cannot update transfer with out-of-stock items");
      //   return;
      // }

      const productData = data.items.map(({ rate, ...item }) => ({
        id: item.id,
        quantity: item.quantity,
        price: rate,
        discount: 0,
        remark: item.remarks || "",
      }));

      // Add MU as additional_charges
      const muValue = Number(data.mu) || 0;
      const subtotalForMU = productData.reduce((sum, item) => {
        return (
          sum +
          (Number.parseFloat(item.price) * Number.parseFloat(item.quantity) ||
            0)
        );
      }, 0);
      const muAmount =
        muValue > 0 ? subtotalForMU / (1 - muValue / 100) - subtotalForMU : 0;
      const additional_charges =
        muValue > 0 ? [{ name: "MU", amount: muAmount.toFixed(2) }] : [];
      const transferData = {
        products: productData,
        remark: data.remark,
        additional_charges,
      };

      // Debug logging
      console.log("Form data:", data);
      console.log("MU value:", muValue);
      console.log("Subtotal for MU:", subtotalForMU);
      console.log("MU amount:", muAmount);
      console.log("Additional charges:", additional_charges);
      console.log("Final transfer data:", transferData);

      //   if (stockTransfer?.requested_products?.length >0) {
      //     transferData.to_store_id = stockTransfer?.receiver_store?.id
      //     createTransferMutation.mutate(transferData)
      //   }
      //   else{
      updateTransferMutation.mutate(transferData);
      //   }
    } catch (error) {
      console.error("Transfer update error:", error);
      toast.error("Failed to update transfer");
    }
  };

  if (isLoadingStockTransfer || isLoadingBill) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* back arrow */}
      <Button
        variant="outline"
        size="sm"
        className="h-8"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="h-3.5 w-3.5 mr-1" />
        Back
      </Button>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
          {/* Store Selection */}
          <div className="border rounded-lg">
            <div className="p-4 space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <FormField
                  control={form.control}
                  name="to_store_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transfer To Store</FormLabel>
                      <div className="h-10 px-3 py-2 bg-slate-50 rounded-md border border-slate-200 text-sm">
                        {billData?.party?.name ||
                          stockTransfer?.receiver_store?.name ||
                          "Loading..."}
                      </div>
                      <input type="hidden" {...field} />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          {/* Barcode Scanner */}

          {/* Out of Stock Warning */}
          {/* {outOfStockItems.length > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {outOfStockItems.length === 1
                  ? `Not enough stock available for ${outOfStockItems[0].name}`
                  : `${outOfStockItems.length} items have insufficient stock`}
              </AlertDescription>
            </Alert>
          )} */}

          {/* Product Table */}
          <div className="border rounded-lg shadow-sm">
            <div className="p-4 border-b bg-slate-50">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Transfer Items</h3>
                <Badge variant="outline" className="text-xs">
                  {fields.length} {fields.length === 1 ? "item" : "items"}
                </Badge>
              </div>
            </div>
            <div className="p-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="w-[5%] py-1">#</TableHead>
                      <TableHead className="w-[15%] py-1">Code</TableHead>
                      <TableHead className="w-[30%] py-1">Product</TableHead>
                      <TableHead className="w-[10%] text-center py-1">
                        Qty
                      </TableHead>
                      <TableHead className="w-[15%] text-right py-1">
                        Rate
                      </TableHead>
                      <TableHead className="w-[15%] text-right py-1">
                        Amount
                      </TableHead>
                      <TableHead className="w-[10%] py-1">Remarks</TableHead>
                      <TableHead className="w-[5%] py-1"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((field, index) => {
                      const product = allProducts.find(
                        (p) => p.id === field.id
                      );
                      const isOutOfStock =
                        product &&
                        !checkStockAvailability(product, field.quantity);

                      return (
                        <TableRow
                          key={field.id}
                          className={cn(
                            "border-b",
                            field.id && "bg-slate-50/50",
                            isOutOfStock && "bg-red-50"
                          )}
                        >
                          <TableCell className="font-medium py-1">
                            {index + 1}
                          </TableCell>
                          <TableCell className="py-1">
                            <FormField
                              control={form.control}
                              name={`items.${index}.code`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      placeholder="Code"
                                      className="h-8"
                                      autoComplete="off"
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        form.setValue(
                                          `items.${index}.code`,
                                          e.target.value
                                        );
                                      }}
                                      onBlur={(e) => {
                                        const matchingProduct =
                                          allProducts.find(
                                            (p) =>
                                              p.code &&
                                              p.code.toLowerCase() ===
                                                e.target.value.toLowerCase()
                                          );
                                        if (matchingProduct) {
                                          handleSelectProduct(
                                            matchingProduct,
                                            index
                                          );
                                        }
                                      }}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </TableCell>
                          <TableCell className="relative py-1">
                            <div className="relative">
                              <Popover
                                open={openDropdownIndex === index}
                                onOpenChange={(open) => {
                                  setOpenDropdownIndex(open ? index : null);
                                  if (open) {
                                    setProductSearchTerm("");
                                    setActiveItemIndex(index);
                                    setSelectedDropdownIndex(0);
                                  } else {
                                    setActiveItemIndex(null);
                                    setSelectedDropdownIndex(0);
                                  }
                                }}
                              >
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={openDropdownIndex === index}
                                    className="w-full justify-between h-8 text-left"
                                    onClick={() => {
                                      setActiveItemIndex(index);
                                      setSelectedDropdownIndex(0);
                                    }}
                                  >
                                    <div className="flex items-center gap-2 min-w-0 flex-1">
                                      {form.getValues(`items.${index}.name`) ? (
                                        <>
                                          <Package className="h-4 w-4 shrink-0" />
                                          <span className="truncate">
                                            {form.getValues(
                                              `items.${index}.name`
                                            )}
                                          </span>
                                        </>
                                      ) : (
                                        <span className="text-muted-foreground">
                                          Search products...
                                        </span>
                                      )}
                                    </div>
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                  className="w-[400px] p-0"
                                  align="start"
                                >
                                  <Command>
                                    <CommandInput
                                      placeholder="Search products..."
                                      value={productSearchTerm}
                                      onValueChange={setProductSearchTerm}
                                    />
                                    <CommandList>
                                      <CommandEmpty>
                                        {isLoadingProducts ? (
                                          <div className="flex items-center justify-center p-2">
                                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                            <span>Searching products...</span>
                                          </div>
                                        ) : (
                                          "No products found"
                                        )}
                                      </CommandEmpty>
                                      <CommandGroup>
                                        {products.map(
                                          (product, dropdownIndex) => (
                                            <CommandItem
                                              key={product.id}
                                              value={`${product.name} ${
                                                product.code || ""
                                              }`}
                                              onSelect={() =>
                                                handleSelectProduct(
                                                  product,
                                                  index
                                                )
                                              }
                                              className={cn(
                                                selectedDropdownIndex ===
                                                  dropdownIndex && "bg-accent"
                                              )}
                                            >
                                              <div className="flex items-center justify-between w-full">
                                                <div className="flex items-center">
                                                  <Check
                                                    className={cn(
                                                      "mr-2 h-4 w-4",
                                                      form.getValues(
                                                        `items.${index}.id`
                                                      ) === product.id
                                                        ? "opacity-100"
                                                        : "opacity-0"
                                                    )}
                                                  />
                                                  <Package className="h-3 w-3 mr-2 text-muted-foreground" />
                                                  <span className="font-medium">
                                                    {product.name}
                                                  </span>
                                                </div>
                                                <Badge
                                                  variant={
                                                    product.stock > 0
                                                      ? "outline"
                                                      : "destructive"
                                                  }
                                                  className="text-xs"
                                                >
                                                  {product.stock || 0} in stock
                                                </Badge>
                                              </div>
                                              <div className="flex justify-between mt-1 text-xs text-slate-500">
                                                <span>
                                                  {product.code || "No code"}
                                                </span>
                                              </div>
                                            </CommandItem>
                                          )
                                        )}
                                      </CommandGroup>
                                    </CommandList>
                                  </Command>
                                </PopoverContent>
                              </Popover>

                              {form.getValues(`items.${index}.name`) && (
                                <button
                                  type="button"
                                  className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600"
                                  onClick={() => {
                                    form.setValue(`items.${index}.id`, "");
                                    form.setValue(`items.${index}.name`, "");
                                    form.setValue(`items.${index}.code`, "");
                                    form.setValue(`items.${index}.rate`, "0");
                                    form.setValue(`items.${index}.amount`, "0");
                                  }}
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              )}

                              <input
                                type="hidden"
                                {...form.register(`items.${index}.id`)}
                              />
                            </div>
                          </TableCell>
                          <TableCell className="text-center py-1">
                            <FormField
                              control={form.control}
                              name={`items.${index}.quantity`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      min="1"
                                      className={cn(
                                        "h-8 text-center",
                                        isOutOfStock &&
                                          "border-red-300 focus:border-red-400 focus:ring-red-400"
                                      )}
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        handleQuantityChange(
                                          index,
                                          e.target.value
                                        );
                                      }}
                                    />
                                  </FormControl>
                                  {isOutOfStock && product && (
                                    <div className="text-xs text-red-500 mt-1">
                                      Available: {product.stock}
                                    </div>
                                  )}
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </TableCell>
                          <TableCell className="text-right py-1">
                            <FormField
                              control={form.control}
                              name={`items.${index}.rate`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      className="h-8 text-right"
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        handleRateChange(index, e.target.value);
                                      }}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </TableCell>
                          <TableCell className="text-right py-1">
                            <FormField
                              control={form.control}
                              name={`items.${index}.amount`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      type="text"
                                      className="h-8 text-right bg-slate-50 font-medium"
                                      readOnly
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </TableCell>
                          <TableCell className="py-1">
                            <FormField
                              control={form.control}
                              name={`items.${index}.remarks`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input
                                      placeholder="Add remarks"
                                      className="h-8"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </TableCell>
                          <TableCell className="py-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => remove(index)}
                              className="h-9 w-9 text-slate-400 hover:text-red-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Add Item Button */}
              <div className="mt-4 flex flex-row items-center gap-2 ">
                <div className="w-full">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      append({
                        id: "",
                        code: "",
                        name: "",
                        quantity: "1",
                        rate: "0",
                        amount: "0",
                        remarks: "",
                      });

                      // Prevent any automatic focus and directly activate product search
                      const newIndex = fields.length;

                      // Use requestAnimationFrame to ensure DOM is updated
                      requestAnimationFrame(() => {
                        // Automatically open the dropdown for the new row
                        setOpenDropdownIndex(newIndex);
                        setActiveItemIndex(newIndex);
                        setSelectedDropdownIndex(0);
                        setProductSearchTerm("");
                      });
                    }}
                    className="w-full flex items-center justify-center gap-1 border-blue-200 text-primary hover:bg-blue-50 hover:text-primary"
                  >
                    <Plus className="h-4 w-4" /> Add Product
                  </Button>
                </div>

                <div className="relative w-full">
                  <Barcode className="absolute left-3 top-2.5 h-5 w-5 text-primary" />
                  <Input
                    placeholder="Scan product barcode or enter code here..."
                    className="pl-10 border-blue-200 focus:border-blue-400 focus:ring-blue-400"
                    value={scannerInput}
                    autoComplete="off"
                    onChange={(e) => setScannerInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleScannerSubmit();
                      }
                    }}
                    ref={scannerInputRef}
                  />
                  {isScannedProductLoading && (
                    <div className="absolute right-3 top-2.5">
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Summary Card */}
          <div className="border rounded-lg shadow-sm">
            <div className="p-4 border-b bg-slate-50">
              <h3 className="font-semibold">Summary</h3>
            </div>
            <div className="p-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">MU (%)</span>
                  <FormField
                    control={form.control}
                    name="mu"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            className="w-24"
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>MU ({watchedMU}%)</span>
                  <span>₹{muAmount}</span>
                </div>
                <div className="flex justify-between text-base font-medium pt-2">
                  <span>Total</span>
                  <span>₹{total}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-2">
            <Button type="submit" disabled={updateTransferMutation.isPending}>
              {updateTransferMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating Transfer...
                </>
              ) : (
                "Update Transfer"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
