"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductStockList, getBarcodeById } from "@/services/api";
import { useDebounce } from "@/hooks/useDebounce";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useFieldArray } from "react-hook-form";
import {
  Loader2,
  X,
  Plus,
  AlertCircle,
  Search,
  Package,
  Trash2,
  ShoppingCart,
  Barcode,
  Check,
  ChevronsUpDown,
} from "lucide-react";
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
import { toast } from "react-hot-toast";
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

export default function ProductTable({
  register,
  control,
  errors,
  storeId,
  getValues,
  setValue,
  billType,
  invoiceType,
  calculateBillTotals,
  disabled = false,
}) {
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [activeItemIndex, setActiveItemIndex] = useState(null);
  const [selectedDropdownIndex, setSelectedDropdownIndex] = useState(0);
  const [scannerInput, setScannerInput] = useState("");
  const [isScannedProductLoading, setIsLoadingScannedProduct] = useState(false);
  const [openDropdownIndex, setOpenDropdownIndex] = useState(null);
  const scannerInputRef = useRef(null);
  const productDropdownRef = useRef(null);
  const productInputRefs = useRef({});

  const debouncedProductSearch = useDebounce(productSearchTerm, 300);

  const { data: products = [], isLoading: isLoadingProducts } = useQuery({
    queryKey: ["products", storeId, "search", debouncedProductSearch],
    queryFn: () =>
      ProductStockList(storeId, { search: debouncedProductSearch, limit: 20 }),
    enabled:
      !!storeId &&
      (debouncedProductSearch.length > 1 || openDropdownIndex !== null),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "items",
  });

  // Clear any existing items on mount
  useEffect(() => {
    replace([]);
  }, [replace]);

  // Utility Functions
  const calculateItemAmount = (quantity, rate) => {
    return (Number.parseFloat(quantity) * Number.parseFloat(rate)).toFixed(2);
  };

  // Find existing product by code
  const findExistingProduct = (id) => {
    return getValues("items").findIndex((field) => {
      return field.id && field.id === id;
    });
  };

  // Handle product selection
  const handleSelectProduct = (product, index) => {
    if (!product?.id || !product?.name) {
      toast.error("Invalid product selected");
      return;
    }

    // Check stock only for sales and purchase return
    if (billType === "sale" || billType === "purchase_return") {
      if (product.stock <= 0) {
        remove(index);
        toast.error(`${product.name} is out of stock `);
        return;
      }
    }

    // Check for existing product with same code
    const existingIndex = findExistingProduct(product.id);

    if (existingIndex !== -1 && existingIndex !== index) {
      const currentQty =
        Number.parseFloat(getValues(`items.${existingIndex}.quantity`)) || 0;
      const newQty = currentQty + 1;

      if (billType === "sale" || billType === "purchase_return") {
        if (newQty > product.stock) {
          toast.error(`Quantity exceeds available stock (${product.stock})`);
          setValue(`items.${existingIndex}.quantity`, product.stock.toString());
          const price =
            invoiceType === "purchase" || invoiceType === "purchase_return"
              ? product.purchase_price
              : product.price;

          setValue(
            `items.${existingIndex}.amount`,
            (product.stock * Number.parseFloat(price || 0)).toString()
          );
          return;
        }
      }

      setValue(`items.${existingIndex}.quantity`, newQty.toString());
      const price =
        invoiceType === "purchase" || invoiceType === "purchase_return"
          ? product.purchase_price
          : product.price;

      setValue(
        `items.${existingIndex}.amount`,
        (newQty * Number.parseFloat(price || 0)).toString()
      );
      setValue(`items.${existingIndex}.stock`, product.stock);

      // Remove the current row since we updated the existing one
      remove(index);
      toast.success(`Updated quantity: ${product.name} (${newQty})`);
      return;
    }

    // If no existing product found, set the current row
    const price =
      invoiceType === "purchase" || invoiceType === "purchase_return"
        ? product.purchase_price
        : product.price;

    setValue(`items.${index}.id`, product.id);
    setValue(`items.${index}.name`, product.name);
    setValue(`items.${index}.code`, product.code || "");
    setValue(`items.${index}.rate`, price?.toString() || "0");
    setValue(
      `items.${index}.amount`,
      (
        Number.parseFloat(price || 0) *
        Number.parseFloat(getValues(`items.${index}.quantity`) || 1)
      ).toString()
    );
    setValue(`items.${index}.stock`, product.stock);

    // Clear dropdown state and search term
    setOpenDropdownIndex(null);
    setActiveItemIndex(null);
    setSelectedDropdownIndex(0);
    setProductSearchTerm("");

    if (calculateBillTotals) {
      calculateBillTotals();
    }
  };

  // Handle barcode scanning
  const handleScannerSubmit = async () => {
    if (!scannerInput.trim()) return;
    setIsLoadingScannedProduct(true);

    try {
      const barcodeData = await getBarcodeById(
        storeId,
        scannerInput.padStart(6, "0")
      );
      if (barcodeData?.product) {
        // Check stock only for sales and purchase return
        if (billType === "sale" || billType === "purchase_return") {
          if (barcodeData.product.stock <= 0) {
            toast.error(`${barcodeData.product.name} is out of stock`);
            return;
          }
        }

        // Find existing item by product code
        const existingIndex = findExistingProduct(barcodeData.product.id);

        if (existingIndex !== -1) {
          // Update quantity for existing item
          const currentQty =
            Number.parseFloat(getValues(`items.${existingIndex}.quantity`)) ||
            0;
          const barcodeQty = Number.parseFloat(barcodeData.quantity) || 1;
          const newQty = currentQty + barcodeQty;

          // Check stock only for sales and purchase return
          if (billType === "sale" || billType === "purchase_return") {
            if (newQty > barcodeData.product.stock) {
              toast.error(
                `Quantity exceeds available stock (${barcodeData.product.stock})`
              );
              setValue(
                `items.${existingIndex}.quantity`,
                barcodeData.product.stock.toString()
              );
              const price =
                invoiceType === "purchase" || invoiceType === "purchase_return"
                  ? barcodeData.product.purchase_price
                  : barcodeData.product.price;

              setValue(
                `items.${existingIndex}.amount`,
                (
                  barcodeData.product.stock * Number.parseFloat(price || 0)
                ).toString()
              );
              return;
            }
          }

          setValue(`items.${existingIndex}.quantity`, newQty.toString());
          const price =
            invoiceType === "purchase" || invoiceType === "purchase_return"
              ? barcodeData.product.purchase_price
              : barcodeData.product.price;

          setValue(
            `items.${existingIndex}.amount`,
            (newQty * Number.parseFloat(price || 0)).toString()
          );
          setValue(`items.${existingIndex}.stock`, barcodeData.product.stock);
          toast.success(
            `Updated quantity: ${barcodeData.product.name} (${newQty})`
          );
        } else {
          // Add new item
          const price =
            invoiceType === "purchase" || invoiceType === "purchase_return"
              ? barcodeData.product.purchase_price
              : barcodeData.product.price;

          append({
            id: barcodeData.product.id,
            name: barcodeData.product.name,
            quantity: barcodeData.quantity?.toString() || "1",
            rate: price?.toString() || "0",
            amount: (
              Number.parseFloat(price || 0) *
              Number.parseFloat(barcodeData.quantity || 1)
            ).toString(),
            code: barcodeData.product.code,
            stock: barcodeData.product.stock,
          });
          toast.success(`Added: ${barcodeData.product.name}`);
        }
      } else {
        toast.error("Product not found");
      }
    } catch (err) {
      console.error("Error scanning product:", err);
      toast.error("Error scanning product");
    } finally {
      setIsLoadingScannedProduct(false);
      setScannerInput("");
      // Keep focus on scanner input
      setTimeout(() => {
        if (scannerInputRef.current) {
          scannerInputRef.current.focus();
        }
      }, 0);
    }
  };

  // Handle quantity change

  const handleQuantityChange = (index, value) => {
    const quantity = Number.parseFloat(value) || 0;
    const minStock = getValues(`items.${index}.stock`);

    // Check stock only for sales and purchase return
    if (billType === "sale" || billType === "purchase_return") {
      if (quantity > minStock) {
        toast.error(`Quantity exceeds available stock (${minStock})`);
        setValue(`items.${index}.quantity`, minStock.toString());
        setValue(
          `items.${index}.amount`,
          (
            minStock * Number.parseFloat(getValues(`items.${index}.rate`) || 0)
          ).toString()
        );
        return;
      }
    }

    setValue(`items.${index}.quantity`, value);
    const rate = Number.parseFloat(getValues(`items.${index}.rate`)) || 0;
    const amount = (quantity * rate).toString();
    setValue(`items.${index}.amount`, amount);
    if (calculateBillTotals) {
      calculateBillTotals();
    }
  };

  // Handle rate change
  const handleRateChange = useCallback(
    (index, value) => {
      setValue(`items.${index}.rate`, value);
      const quantity =
        Number.parseFloat(getValues(`items.${index}.quantity`)) || 0;
      const rate = Number.parseFloat(value) || 0;
      const amount = calculateItemAmount(quantity, rate);
      setValue(`items.${index}.amount`, amount);
      if (calculateBillTotals) {
        calculateBillTotals();
      }
    },
    [setValue, getValues, calculateBillTotals]
  );

  // Handle keyboard navigation in product dropdown
  const handleProductKeyDown = (e, index) => {
    if (openDropdownIndex !== index) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedDropdownIndex((prev) => {
          const nextIndex = prev + 1;
          return nextIndex >= products.length ? 0 : nextIndex;
        });
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedDropdownIndex((prev) => {
          const nextIndex = prev - 1;
          return nextIndex < 0 ? products.length - 1 : nextIndex;
        });
        break;
      case "Enter":
        e.preventDefault();
        if (products[selectedDropdownIndex]) {
          handleSelectProduct(products[selectedDropdownIndex], index);
        }
        break;
      case "Escape":
        e.preventDefault();
        setOpenDropdownIndex(null);
        setActiveItemIndex(null);
        break;
    }
  };

  // Focus scanner input on mount and after any changes
  useEffect(() => {
    if (scannerInputRef.current) {
      scannerInputRef.current.focus();
    }
  }, [fields.length]); // Refocus when items change

  return (
    <div className="space-y-2">
      {/* Barcode Scanner */}

      {/* Product Table */}
      <div className="border rounded-md shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-3 border-b bg-slate-50">
          <div className="flex items-center">
            <Package className="h-4 w-4 text-slate-500 mr-2" />
            <h3 className="font-medium text-sm">Bill Items</h3>
          </div>
          <Badge variant="outline" className="text-xs">
            {fields.length} {fields.length === 1 ? "item" : "items"}
          </Badge>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-[5%] py-1">#</TableHead>
                <TableHead className="w-[15%] py-1">Code</TableHead>
                <TableHead className="w-[40%] py-1">Product</TableHead>
                <TableHead className="w-[10%] text-center py-1">Qty</TableHead>
                <TableHead className="w-[15%] text-right py-1">Rate</TableHead>
                <TableHead className="w-[15%] text-right py-1">
                  Amount
                </TableHead>
                <TableHead className="w-[5%] py-1"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.map((field, index) => (
                <TableRow
                  key={field.id}
                  className={cn(
                    "border-b",
                    getValues(`items.${index}.id`) && "bg-slate-50/50"
                  )}
                >
                  <TableCell className="font-medium py-1">
                    {index + 1}
                  </TableCell>
                  <TableCell className="py-1">
                    <Input
                      placeholder="Code"
                      className={cn(
                        "h-8",
                        errors.items?.[index]?.code && "border-red-500"
                      )}
                      autoComplete="off"
                      {...register(`items.${index}.code`)}
                      onChange={(e) =>
                        setValue(`items.${index}.code`, e.target.value)
                      }
                    />
                    {errors.items?.[index]?.code && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.items[index].code.message}
                      </p>
                    )}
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
                        <PopoverContent className="w-[400px] p-0" align="start">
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
                                {products.map((product, dropdownIndex) => (
                                  <CommandItem
                                    key={product.id}
                                    value={`${product.name} ${product.code || ""
                                      }`}
                                    onSelect={() =>
                                      handleSelectProduct(product, index)
                                    }
                                    className={cn(
                                      selectedDropdownIndex === dropdownIndex &&
                                      "bg-accent"
                                    )}
                                  >
                                    <div className="flex items-center justify-between w-full">
                                      <div className="flex items-center">
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            getValues(`items.${index}.id`) ===
                                              product.id
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        {/* <Package className="h-3 w-3 mr-2 text-muted-foreground" /> */}
                                        <div className="flex flex-col">
                                          <span className="font-medium">
                                            {product.name}
                                          </span>
                                          <span className="text-xs text-muted-foreground">
                                            {product.code || "No code"}
                                          </span>
                                        </div>
                                      </div>
                                      <span className="text-sm font-medium">
                                        ₹
                                        {invoiceType === "purchase" ||
                                          invoiceType === "purchase_return"
                                          ? product.purchase_price
                                          : product.price}
                                      </span>
                                    </div>
                                    <div className="flex justify-between mt-1 text-xs text-slate-500">
                                      <div className="flex gap-2">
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
                                        <Badge variant="secondary" className="text-xs">
                                          {product.booked || 0} booked
                                        </Badge>
                                      </div>
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>

                      {errors.items?.[index]?.name && (
                        <p className="text-xs text-red-500 mt-1">
                          {errors.items[index].name.message}
                        </p>
                      )}
                      <input type="hidden" {...register(`items.${index}.id`)} />
                      <input
                        type="hidden"
                        {...register(`items.${index}.name`)}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-center py-1">
                    <Input
                      id={`quantity-${index}`}
                      type="number"
                      onChange={(e) => {
                        handleQuantityChange(index, e.target.value);
                      }}
                      min="1"
                      {...register(`items.${index}.quantity`, {
                        onChange: (e) =>
                          handleQuantityChange(index, e.target.value),
                      })}
                      className="h-8 text-center"
                    />
                  </TableCell>
                  <TableCell className="text-right py-1">
                    <Input
                      id={`rate-${index}`}
                      type="number"
                      {...register(`items.${index}.rate`, {
                        onChange: (e) =>
                          handleRateChange(index, e.target.value),
                      })}
                      className="h-8 text-right"
                    />
                  </TableCell>
                  <TableCell className="text-right py-1">
                    <Input
                      type="text"
                      {...register(`items.${index}.amount`)}
                      className="h-8 text-right bg-slate-50 font-medium"
                      readOnly
                    />
                  </TableCell>
                  <TableCell className="py-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        remove(index);
                        if (calculateBillTotals) {
                          calculateBillTotals();
                        }
                      }}
                      className="h-9 w-9 text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Add Item Button */}
        <div className="p-3 border-t bg-slate-50 flex items-center justify-between gap-2">
          <div className="w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (disabled) {
                  toast.error("Please select client first");
                  return;
                }
                append({
                  id: "",
                  code: "",
                  name: "",
                  quantity: "1",
                  rate: "0",
                  amount: "0",
                });
                setTimeout(() => {
                  const newIndex = fields.length;
                  if (productInputRefs.current[newIndex]) {
                    productInputRefs.current[newIndex].focus();
                  }
                }, 50);
              }}
              className={cn(
                "w-full flex items-center justify-center gap-1 border-blue-200 text-primary hover:bg-blue-50 hover:text-primary",
                disabled && "opacity-50 cursor-not-allowed"
              )}
              disabled={disabled}
            >
              <Plus className="h-4 w-4" /> Add Product
            </Button>
          </div>
          <div className="relative w-full">
            <Barcode className="absolute left-3 top-2.5 h-5 w-5 " />
            <Input
              placeholder={
                disabled
                  ? "Please select client first..."
                  : "Scan product barcode or enter code here..."
              }
              className={cn(
                "pl-10 border-blue-200 focus:border-blue-400 focus:ring-blue-400",
                disabled && "bg-slate-100 cursor-not-allowed"
              )}
              value={scannerInput}
              autoComplete="off"
              onChange={(e) => setScannerInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (!disabled) {
                    e.preventDefault(); // Prevent form submission
                    handleScannerSubmit();
                  } else {
                    toast.error("Please select client first");
                  }
                }
              }}
              ref={scannerInputRef}
              disabled={disabled}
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
  );
}
