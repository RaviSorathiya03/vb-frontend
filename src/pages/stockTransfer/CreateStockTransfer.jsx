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
  Check,
  ChevronsUpDown,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  storeList,
  ProductStockList,
  getBarcodeById,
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
import { useStockTransfer } from "@/context/StockTransferContext";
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

// Validation schema
const stockTransferSchema = z.object({
  to_store_id: z.string().min(1, "Please select a store"),
  items: z
    .array(
      z.object({
        id: z.string().min(1, "Please select a product"),
        code: z.string().min(1, "Product code is required"),
        name: z.string().min(1, "Product name is required"),
        quantity: z.string().min(1, "Quantity is required"),
        rate: z.string().optional(),
        amount: z.string().optional(),
        remarks: z.string().optional(),
      })
    )
    .min(1, "At least one product is required"),
  tax: z.string().optional(),
  remark: z.string().optional(),
  mu: z.string().optional(),
});

export default function CreateStockTransfer({ flag }) {
  const { storeId } = useParams();
  const { transferItems, updateTransferItems, resetTransferItems } =
    useStockTransfer();
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [activeItemIndex, setActiveItemIndex] = useState(null);
  const [selectedDropdownIndex, setSelectedDropdownIndex] = useState(0);
  const [scannerInput, setScannerInput] = useState("");
  const [isScannedProductLoading, setIsLoadingScannedProduct] = useState(false);
  const [outOfStockItems, setOutOfStockItems] = useState([]);
  const [openDropdownIndex, setOpenDropdownIndex] = useState(null);
  const scannerInputRef = useRef(null);
  const productDropdownRef = useRef(null);
  const productInputRefs = useRef({});

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isRequest = flag === "request";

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

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = form;

  const watchedItems = watch("items");
  const watchedTax = watch("tax") || "0";
  const watchedMU = watch("mu") || "2";

  // Fetch stores list
  const { data: stores = [] } = useQuery({
    queryKey: ["stores"],
    queryFn: () => storeList(),
  });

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

  const calculateItemAmount = (quantity, rate) => {
    return (Number.parseFloat(quantity) * Number.parseFloat(rate)).toFixed(2);
  };

  const findExistingProduct = (id) => {
    return form.getValues("items").findIndex((field) => {
      return field.id && field.id === id;
    });
  };

  // Check if product is out of stock
  const checkStockAvailability = (product, quantity) => {
    if (isRequest) return true; // Skip stock check for requests
    const currentStock = Number.parseFloat(product.stock) || 0;
    const requestedQuantity = Number.parseFloat(quantity) || 0;
    return currentStock >= requestedQuantity;
  };

  // Update out of stock items
  const updateOutOfStockItems = () => {
    if (isRequest) {
      setOutOfStockItems([]); // No out of stock items for requests
      return;
    }
    const outOfStock = watchedItems.filter((item) => {
      const product = allProducts.find((p) => p.id === item.id);
      return product && !checkStockAvailability(product, item.quantity);
    });
    setOutOfStockItems(outOfStock);
  };

  // Handle product selection
  const handleSelectProduct = (product, index) => {
    console.log("handleSelectProduct called with:", { product, index });

    if (!product?.id || !product?.name) {
      toast.error("Invalid product selected");
      return;
    }

    // Check if product has any stock (only for regular transfers)
    if (!isRequest && Number.parseFloat(product.stock) <= 0) {
      toast.error(`No stock available for ${product.name}`);
      return;
    }

    const existingIndex = findExistingProduct(product.id);

    if (existingIndex !== -1 && existingIndex !== index) {
      const currentQty =
        Number.parseFloat(form.getValues(`items.${existingIndex}.quantity`)) ||
        0;
      const newQty = currentQty + 1;

      if (!isRequest && !checkStockAvailability(product, newQty)) {
        toast.error(`Not enough stock available for ${product.name}`);
        return;
      }

      form.setValue(`items.${existingIndex}.quantity`, newQty.toString());
      if (!isRequest) {
        form.setValue(
          `items.${existingIndex}.amount`,
          (
            newQty *
            Number.parseFloat(
              form.getValues(`items.${existingIndex}.rate`) || 0
            )
          ).toString()
        );
      }
      remove(index);
      toast.success(`Updated quantity: ${product.name} (${newQty})`);
      return;
    }

    // Set all required fields for the product
    const newItem = {
      id: product.id,
      name: product.name,
      code: product.code || "",
      quantity: "1",
      remarks: "",
    };

    if (!isRequest) {
      newItem.rate = product.purchase_price?.toString() || "0";
      newItem.amount = Number.parseFloat(
        product.purchase_price || 0
      ).toString();
    }

    // Update the form values
    Object.entries(newItem).forEach(([key, value]) => {
      form.setValue(`items.${index}.${key}`, value);
    });

    // Clear search and close dropdown
    setOpenDropdownIndex(null);
    setActiveItemIndex(null);
    setProductSearchTerm("");
    updateOutOfStockItems();

    // Focus on quantity input after selection
    setTimeout(() => {
      const quantityInput = document.querySelector(
        `input[name="items.${index}.quantity"]`
      );
      if (quantityInput) {
        quantityInput.focus();
      }
    }, 0);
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
        // Check if product has any stock (only for regular transfers)
        if (!isRequest && Number.parseFloat(barcodeData.product.stock) <= 0) {
          toast.error(`No stock available for ${barcodeData.product.name}`);
          return;
        }

        const existingIndex = findExistingProduct(barcodeData.product.id);

        if (existingIndex !== -1) {
          const currentQty =
            Number.parseFloat(
              form.getValues(`items.${existingIndex}.quantity`)
            ) || 0;
          const barcodeQty = Number.parseFloat(barcodeData.quantity) || 1;
          const newQty = currentQty + barcodeQty;

          if (
            !isRequest &&
            !checkStockAvailability(barcodeData.product, newQty)
          ) {
            toast.error(
              `Not enough stock available for ${barcodeData.product.name}`
            );
            return;
          }

          form.setValue(`items.${existingIndex}.quantity`, newQty.toString());
          if (!isRequest) {
            form.setValue(
              `items.${existingIndex}.amount`,
              (
                newQty *
                Number.parseFloat(barcodeData.product.purchase_price || 0)
              ).toString()
            );
          }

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
          };

          if (!isRequest) {
            newItem.rate =
              barcodeData.product.purchase_price?.toString() || "0";
            newItem.amount = (
              Number.parseFloat(barcodeData.product.purchase_price || 0) *
              Number.parseFloat(barcodeData.quantity || 1)
            ).toString();
          }

          if (
            !isRequest &&
            !checkStockAvailability(barcodeData.product, newItem.quantity)
          ) {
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

    if (product && !isRequest) {
      if (!checkStockAvailability(product, quantity)) {
        toast.error(
          `Not enough stock available for ${product.name}. Available: ${product.stock}`
        );
        form.setValue(`items.${index}.quantity`, product.stock.toString());
        const rate =
          Number.parseFloat(form.getValues(`items.${index}.rate`)) || 0;
        const amount = (product.stock * rate).toString();
        form.setValue(`items.${index}.amount`, amount);
      } else {
        form.setValue(`items.${index}.quantity`, value);
        const rate =
          Number.parseFloat(form.getValues(`items.${index}.rate`)) || 0;
        const amount = (quantity * rate).toString();
        form.setValue(`items.${index}.amount`, amount);
      }
    } else {
      form.setValue(`items.${index}.quantity`, value);
      if (!isRequest) {
        const rate =
          Number.parseFloat(form.getValues(`items.${index}.rate`)) || 0;
        const amount = (quantity * rate).toString();
        form.setValue(`items.${index}.amount`, amount);
      }
    }

    updateOutOfStockItems();
  };

  // Handle rate change
  const handleRateChange = useCallback(
    (index, value) => {
      const quantity =
        Number.parseFloat(form.getValues(`items.${index}.quantity`)) || 0;
      const rate = Number.parseFloat(value) || 0;
      const amount = calculateItemAmount(quantity, rate);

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
        productDropdownRef.current &&
        !productDropdownRef.current.contains(event.target)
      ) {
        setOpenDropdownIndex(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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

  // Update context when form values change
  useEffect(() => {
    const subscription = form.watch((value) => {
      if (value.items) {
        updateTransferItems(value.items);
      }
    });
    return () => subscription.unsubscribe();
  }, [form.watch, updateTransferItems]);

  const createTransferMutation = useMutation({
    mutationFn: (transferData) => createStockTransfer(storeId, transferData),
    onSuccess: () => {
      toast.success("Stock transfer created successfully");
      resetTransferItems();
      form.reset({
        to_store_id: "",
        items: [],
        tax: "0",
        remark: "",
        mu: "2",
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
      if (!isRequest && outOfStockItems.length > 0) {
        toast.error("Cannot create transfer with out-of-stock items");
        return;
      }

      // Validate each item
      const invalidItems = data.items.filter(
        (item) => !item.id || !item.quantity
      );
      if (invalidItems.length > 0) {
        toast.error("Please fill in all product details");
        return;
      }

      const productData = data.items.map(({ rate, ...item }) => {
        const product = {
          id: item.id,
          quantity: item.quantity,
          remark: item.remarks || "",
        };

        if (!isRequest) {
          product.price = rate;
          product.discount = 0;
        }

        return product;
      });

      // Add MU as additional_charges
      const muValue = Number(data.mu) || 0;
      const muAmount =
        muValue > 0
          ? ((subtotal ? Number(subtotal) : 0) +
              (taxAmount ? Number(taxAmount) : 0)) /
              (1 - muValue / 100) -
            ((subtotal ? Number(subtotal) : 0) +
              (taxAmount ? Number(taxAmount) : 0))
          : 0;
      const additional_charges =
        muValue > 0 ? [{ name: "MU", amount: muAmount.toFixed(2) }] : [];

      const transferData = {
        to_store_id: data.to_store_id,
        is_requested: isRequest,
        products: productData,
        remark: data.remark,
        additional_charges,
      };

      createTransferMutation.mutate(transferData);
    } catch (error) {
      console.error("Transfer creation error:", error);
      toast.error("Failed to create transfer");
    }
  };

  return (
    <div className="space-y-2">
      {/* Add Back Button */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate(-1)}
          className="h-9 w-9"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">
          {isRequest ? "Create Stock Request" : "Create Stock Transfer"}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
        {/* Store Selection */}
        <div className="border rounded-lg">
          <div className="p-4 space-y-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {isRequest ? "Request From Store" : "Transfer To Store"}
                </label>
                <Select
                  onValueChange={(value) => setValue("to_store_id", value)}
                  value={getValues("to_store_id")}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={`Select ${
                        isRequest ? "source" : "destination"
                      } store`}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {stores.map((store) => {
                      if (store.id !== storeId) {
                        return (
                          <SelectItem key={store.id} value={store.id}>
                            {store.name}
                          </SelectItem>
                        );
                      }
                    })}
                  </SelectContent>
                </Select>
                {errors.to_store_id && (
                  <p className="text-sm text-red-500">
                    {errors.to_store_id.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Barcode Scanner */}

        {/* Out of Stock Warning */}
        {outOfStockItems.length > 0 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {outOfStockItems.length === 1
                ? `Not enough stock available for ${outOfStockItems[0].name}`
                : `${outOfStockItems.length} items have insufficient stock`}
            </AlertDescription>
          </Alert>
        )}

        {/* Product Table */}
        <div className="border rounded-lg shadow-sm">
          <div className="p-4 border-b bg-slate-50">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                {isRequest ? "Request Items" : "Transfer Items"}
              </h3>
              <Badge variant="outline" className="text-xs">
                {fields.length} {fields.length === 1 ? "item" : "items"}
              </Badge>
            </div>
          </div>
          <div className="">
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
                    {!isRequest && (
                      <>
                        <TableHead className="w-[15%] text-right py-1">
                          Rate
                        </TableHead>
                        <TableHead className="w-[15%] text-right py-1">
                          Amount
                        </TableHead>
                      </>
                    )}
                    <TableHead className="w-[10%] py-1">Remarks</TableHead>
                    <TableHead className="w-[5%] py-1"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field, index) => {
                    const product = allProducts.find((p) => p.id === field.id);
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
                          <div className="space-y-2">
                            <Input
                              placeholder="Code"
                              className={cn(
                                "h-8",
                                errors.items?.[index]?.id &&
                                  "border-red-300 focus:border-red-400 focus:ring-red-400"
                              )}
                              autoComplete="off"
                              {...register(`items.${index}.code`)}
                              onChange={(e) => {
                                setValue(`items.${index}.code`, e.target.value);
                              }}
                              onBlur={(e) => {
                                const matchingProduct = allProducts.find(
                                  (p) =>
                                    p.code &&
                                    p.code.toLowerCase() ===
                                      e.target.value.toLowerCase()
                                );
                                if (matchingProduct) {
                                  handleSelectProduct(matchingProduct, index);
                                } else {
                                  setValue(`items.${index}.id`, "");
                                  setValue(`items.${index}.name`, "");
                                  setValue(`items.${index}.code`, "");
                                  setValue(`items.${index}.rate`, "0");
                                  setValue(`items.${index}.amount`, "0");
                                }
                              }}
                            />
                            {errors.items?.[index]?.id && (
                              <p className="text-sm text-red-500">
                                {errors.items[index].id.message}
                              </p>
                            )}
                          </div>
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
                                    {getValues(`items.${index}.name`) ? (
                                      <>
                                        <Package className="h-4 w-4 shrink-0" />
                                        <span className="truncate">
                                          {getValues(`items.${index}.name`)}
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
                                                    getValues(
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

                            {getValues(`items.${index}.name`) && (
                              <button
                                type="button"
                                className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600"
                                onClick={() => {
                                  setValue(`items.${index}.id`, "");
                                  setValue(`items.${index}.name`, "");
                                  setValue(`items.${index}.code`, "");
                                  setValue(`items.${index}.rate`, "0");
                                  setValue(`items.${index}.amount`, "0");
                                }}
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}

                            <input
                              type="hidden"
                              {...register(`items.${index}.id`)}
                            />
                            {errors.items?.[index]?.id && (
                              <p className="text-sm text-red-500">
                                {errors.items[index].id.message}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center py-1">
                          <div className="space-y-2">
                            <Input
                              type="number"
                              min="1"
                              className={cn(
                                "h-8 text-center",
                                isOutOfStock &&
                                  "border-red-300 focus:border-red-400 focus:ring-red-400"
                              )}
                              {...register(`items.${index}.quantity`)}
                              onChange={(e) => {
                                handleQuantityChange(index, e.target.value);
                              }}
                            />
                            {isOutOfStock && product && (
                              <div className="text-xs text-red-500 mt-1">
                                Available: {product.stock}
                              </div>
                            )}
                            {errors.items?.[index]?.quantity && (
                              <p className="text-sm text-red-500">
                                {errors.items[index].quantity.message}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        {!isRequest && (
                          <>
                            <TableCell className="text-right py-1">
                              <div className="space-y-2">
                                <Input
                                  type="number"
                                  className="h-8 text-right"
                                  {...register(`items.${index}.rate`)}
                                  onChange={(e) => {
                                    handleRateChange(index, e.target.value);
                                  }}
                                />
                                {errors.items?.[index]?.rate && (
                                  <p className="text-sm text-red-500">
                                    {errors.items[index].rate.message}
                                  </p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-right py-1">
                              <div className="space-y-2">
                                <Input
                                  type="text"
                                  className="h-8 text-right bg-slate-50 font-medium"
                                  readOnly
                                  {...register(`items.${index}.amount`)}
                                />
                                {errors.items?.[index]?.amount && (
                                  <p className="text-sm text-red-500">
                                    {errors.items[index].amount.message}
                                  </p>
                                )}
                              </div>
                            </TableCell>
                          </>
                        )}
                        <TableCell className="py-1">
                          <div className="space-y-2">
                            <Input
                              placeholder="Add remarks"
                              className="h-8"
                              {...register(`items.${index}.remarks`)}
                            />
                            {errors.items?.[index]?.remarks && (
                              <p className="text-sm text-red-500">
                                {errors.items[index].remarks.message}
                              </p>
                            )}
                          </div>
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
            <div className="mt-4 flex flex-row items-center gap-2 px-4 pb-4">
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
                  disabled={!getValues("to_store_id")}
                >
                  <Plus className="h-4 w-4" /> Add Product
                </Button>
              </div>
              <div className="relative w-full">
                <Barcode className="absolute left-3 top-2.5 h-5 w-5" />
                <Input
                  placeholder={
                    getValues("to_store_id")
                      ? "Scan product barcode or enter code here..."
                      : "Select store first"
                  }
                  disabled={!getValues("to_store_id")}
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

        {/* Summary Card - Only show for regular transfers */}
        {!isRequest && (
          <div className="border rounded-lg shadow-sm">
            <div className="p-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">MU (%)</span>
                  <Input
                    type="number"
                    min="0"
                    className="w-24"
                    {...register("mu")}
                    onChange={(e) => setValue("mu", e.target.value)}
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
        )}

        {/* Add Clear Button */}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetTransferItems();
              form.reset({
                to_store_id: "",
                items: [],
                tax: "0",
                remark: "",
                mu: "2",
              });
              navigate(-1);
            }}
          >
            Clear
          </Button>
          <Button
            type="submit"
            disabled={
              createTransferMutation.isPending || outOfStockItems.length > 0
            }
          >
            {createTransferMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isRequest ? "Creating Request..." : "Creating Transfer..."}
              </>
            ) : isRequest ? (
              "Create Request"
            ) : (
              "Create Transfer"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
