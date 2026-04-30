"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { saveBill, ProductStockList, getBarcodeById } from "@/services/api";
import ClientSelection from "@/components/billing/ClientSelection";
import BillAdjustments from "@/components/billing/BillAdjustments";
import BillSummary from "@/components/billing/BillSummary";
import billSchema from "@/utils/validationSchema/billingValidationSchema";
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
import { useBillDraft } from "@/hooks/useBillDraft";
import ProductTable from "@/components/billing/ProductTable";

export default function BillGeneratorSalesReturnAndPurchase({ invoiceType }) {
  const { storeId } = useParams();
  const [selectedClient, setSelectedClient] = useState(null);
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [activeItemIndex, setActiveItemIndex] = useState(null);
  const [selectedDropdownIndex, setSelectedDropdownIndex] = useState(0);
  const [scannerInput, setScannerInput] = useState("");
  const [isScannedProductLoading, setIsLoadingScannedProduct] = useState(false);
  const scannerInputRef = useRef(null);
  const productDropdownRef = useRef(null);
  const productInputRefs = useRef({});

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const debouncedProductSearch = useDebounce(productSearchTerm, 300);
  const { getDraft, setDraft, clearDraft } = useBillDraft(
    invoiceType || "default"
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
    getValues,
    control,
  } = useForm({
    resolver: zodResolver(billSchema),
    defaultValues: {
      type: "sale",
      items: [],
      cash_discount: "0",
      discount: "0",
      expenses: "0",
      expenseNote: "",
      additional_charges: [],
      remark: "",
      date: new Date(),
    },
  });

  console.log(errors);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = watch("items");
  const watchedCashDiscount = watch("cash_discount") || "0";
  const watchedTaxAdjustment = watch("discount") || "0";

  const { data: products = [], isLoading: isLoadingProducts } = useQuery({
    queryKey: ["products", storeId, "search", debouncedProductSearch],
    queryFn: () =>
      ProductStockList(storeId, { search: debouncedProductSearch, limit: 20 }),
    enabled: !!storeId && debouncedProductSearch.length > 1,
  });

  const { data: allProducts = [] } = useQuery({
    queryKey: ["products", storeId, "all"],
    queryFn: () => ProductStockList(storeId, { limit: 100 }),
    enabled: !!storeId,
  });

  useEffect(() => {
    if (invoiceType) {
      setValue("type", invoiceType);
    }
  }, [invoiceType, setValue]);

  // Load draft on mount
  useEffect(() => {
    const draft = getDraft();
    if (draft) {
      reset({
        ...draft,
        date: draft.date ? new Date(draft.date) : new Date(),
      });
      if (draft.selectedClient) {
        setSelectedClient(draft.selectedClient);
        setValue("clientName", draft.selectedClient.name || "");
        setValue("clientPhone", draft.selectedClient.phone_number || "");
        setValue("discount", draft.selectedClient.discount || "0");
      }
    }
    // eslint-disable-next-line
  }, []);

  // Persist draft on form changes using subscription
  useEffect(() => {
    const subscription = watch((formValues) => {
      setDraft({
        ...formValues,
        selectedClient,
      });
    });
    return () => subscription.unsubscribe();
  }, [watch, setDraft, selectedClient]);

  // Clear draft on successful save

  const saveBillMutation = useMutation({
    mutationFn: (billData) => saveBill(storeId, billData),
    onSuccess: () => {
      toast.success("Bill saved successfully");
      reset({
        type: "sale",
        items: [],
        cash_discount: "0",
        discount: "0",
        expenses: "0",
        expenseNote: "",
        additional_charges: [],
        remark: "",
        date: new Date(),
      });
      setSelectedClient(null);
      navigate(-1);
      queryClient.invalidateQueries({
        predicate: (query) => {
          const queryKey = query.queryKey;
          return (
            queryKey[0] === "bills" &&
            (storeId ? queryKey.includes(storeId) : true)
          );
        },
      });
      clearDraft();
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["inventories"] });
    },
    onError: (error) => {
      toast.error(`Failed to save bill: ${error.message || "Unknown error"}`);
    },
  });



  const calculateItemAmount = (quantity, rate) => {
    return (Number.parseFloat(quantity) * Number.parseFloat(rate)).toFixed(2);
  };

  const findExistingProduct = (id) => {
    return getValues("items").findIndex((field) => {
      return field.id && field.id === id;
    });
  };

  const handleSelectProduct = (product, index) => {
    if (!product?.id || !product?.name) {
      toast.error("Invalid product selected");
      return;
    }

    const existingIndex = findExistingProduct(product.id);
    const price =
      invoiceType === "purchase" || invoiceType === "purchase_return"
        ? product.purchase_price
        : product.price;

    if (existingIndex !== -1 && existingIndex !== index) {
      const currentQty =
        Number.parseFloat(getValues(`items.${existingIndex}.quantity`)) || 0;
      const newQty = currentQty + 1;

      setValue(`items.${existingIndex}.quantity`, newQty.toString());
      setValue(
        `items.${existingIndex}.amount`,
        (newQty * Number.parseFloat(price || 0)).toString()
      );
      remove(index);
      toast.success(`Updated quantity: ${product.name} (${newQty})`);
      return;
    }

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

    setShowProductDropdown(false);
    setActiveItemIndex(null);
    setProductSearchTerm("");
  };

  const handleScannerSubmit = async () => {
    if (!scannerInput.trim()) return;
    setIsLoadingScannedProduct(true);

    try {
      const barcodeData = await getBarcodeById(storeId, scannerInput);
      if (barcodeData?.product) {
        const existingIndex = findExistingProduct(barcodeData.product.id);
        const price =
          invoiceType === "purchase" || invoiceType === "purchase_return"
            ? barcodeData.product.purchase_price
            : barcodeData.product.price;

        if (existingIndex !== -1) {
          const currentQty =
            Number.parseFloat(getValues(`items.${existingIndex}.quantity`)) ||
            0;
          const barcodeQty = Number.parseFloat(barcodeData.quantity) || 1;
          const newQty = currentQty + barcodeQty;

          setValue(`items.${existingIndex}.quantity`, newQty.toString());
          setValue(
            `items.${existingIndex}.amount`,
            (newQty * Number.parseFloat(price || 0)).toString()
          );
          toast.success(
            `Updated quantity: ${barcodeData.product.name} (${newQty})`
          );
        } else {
          const newItem = {
            id: barcodeData.product.id,
            name: barcodeData.product.name,
            quantity: barcodeData.quantity?.toString() || "1",
            rate: price?.toString() || "0",
            amount: (
              Number.parseFloat(price || 0) *
              Number.parseFloat(barcodeData.quantity || 1)
            ).toString(),
            code: barcodeData.product.code,
          };

          const currentItems = getValues("items") || [];
          setValue("items", [...currentItems, newItem]);
          toast.success(`Added: ${barcodeData.product.name}`);
        }
      } else {
        toast.error("Product not found");
      }
    } catch (error) {
      toast.error("Error scanning product");
    } finally {
      setIsLoadingScannedProduct(false);
      setScannerInput("");
      if (scannerInputRef.current) {
        scannerInputRef.current.focus();
      }
    }
  };

  const handleQuantityChange = (index, value) => {
    const quantity = Number.parseFloat(value) || 0;
    setValue(`items.${index}.quantity`, value);
    const rate = Number.parseFloat(getValues(`items.${index}.rate`)) || 0;
    const amount = (quantity * rate).toString();
    setValue(`items.${index}.amount`, amount);
  };

  const handleRateChange = useCallback(
    (index, value) => {
      const quantity =
        Number.parseFloat(getValues(`items.${index}.quantity`)) || 0;
      const rate = Number.parseFloat(value) || 0;
      const amount = calculateItemAmount(quantity, rate);

      setValue(`items.${index}.rate`, value);
      setValue(`items.${index}.amount`, amount);
    },
    [setValue, getValues]
  );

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
      setShowProductDropdown(false);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        productDropdownRef.current &&
        !productDropdownRef.current.contains(event.target)
      ) {
        setShowProductDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (scannerInputRef.current) {
      scannerInputRef.current.focus();
    }
  }, []);

  const calculateTotal = () => {
    const subtotal = watchedItems.reduce((sum, item) => {
      return sum + (Number.parseFloat(item.amount) || 0);
    }, 0);

    const clientDiscount = selectedClient?.discount
      ? (subtotal * selectedClient.discount) / 100
      : 0;

    const discountPercentage = Number.parseFloat(watchedTaxAdjustment) || 0;
    const discountAmount = (subtotal * discountPercentage) / 100;

    const additionalCharges = getValues("additional_charges") || [];
    const additionalChargesTotal = Array.isArray(additionalCharges)
      ? additionalCharges.reduce(
        (sum, charge) => sum + Number.parseFloat(charge?.amount || 0),
        0
      )
      : 0;

    const cashDiscount = Number.parseFloat(watchedCashDiscount) || 0;

    const total =
      subtotal -
      clientDiscount -
      discountAmount +
      additionalChargesTotal -
      cashDiscount;

    const totalQuantity = watchedItems.reduce((sum, item) => {
      return sum + (Number.parseFloat(item.quantity) || 0);
    }, 0);

    return {
      subtotal: subtotal.toFixed(2),
      clientDiscount: clientDiscount.toFixed(2),
      discount: discountAmount.toFixed(2),
      additionalCharges: additionalCharges,
      cashDiscount: cashDiscount.toFixed(2),
      total: total.toFixed(2),
      totalQuantity: totalQuantity,
    };
  };

  const onSubmit = async (data) => {
    try {
      const { additionalCharges, cashDiscount } = calculateTotal();
      const remarks = getValues("remark") || "";
      const date = getValues("date");
      const discount = getValues("discount") || 0;

      const billData = {
        party_id: selectedClient?.id,
        type: data.type,
        products: data.items.map(({ rate, name, code, amount, ...item }) => ({
          ...item,
          discount: 0,
          price: rate,
        })),
        additional_charges: Array.isArray(additionalCharges)
          ? additionalCharges
          : [],
        discount: discount,
        cash_discount: cashDiscount,
        remark: remarks,
        date: date,
        status: data.type === 'sale' ? 'accept' : undefined,
      };
      saveBillMutation.mutate(billData);
    } catch (error) {
      console.error("Bill generation error:", error);
      toast.error("Failed to generate bill");
    }
  };

  const {
    subtotal,
    clientDiscount,
    discount,
    additionalCharges,
    cashDiscount,
    total,
    totalQuantity,
  } = calculateTotal();

  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
        <ClientSelection
          selectedClient={selectedClient}
          setSelectedClient={setSelectedClient}
          register={register}
          setValue={setValue}
          watch={watch}
          errors={errors}
          storeId={storeId}
          invoiceType={invoiceType}
        />

        <div className="space-y-2">
          <div className="border rounded-md shadow-sm overflow-hidden">
            <div className="hidden md:block overflow-x-auto">
              <ProductTable
                register={register}
                control={control}
                errors={errors}
                storeId={storeId}
                getValues={getValues}
                setValue={setValue}
                watch={watch}
                billType={invoiceType}
                invoiceType={invoiceType}
                calculateBillTotals={calculateTotal}
                disabled={!getValues("clientName") || !getValues("clientPhone")}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-12 md:col-span-7 space-y-2">
            <BillAdjustments
              register={register}
              errors={errors}
              setValue={setValue}
              watch={watch}
            />
          </div>

          <div className="col-span-12 md:col-span-5">
            <BillSummary
              subtotal={subtotal}
              discount={discount}
              additional_charges={additionalCharges}
              cash_discount={cashDiscount}
              total={total}
              selectedClient={selectedClient}
              totalQuantity={totalQuantity}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              clearDraft();
              navigate(-1);
            }}
          >
            Clear
          </Button>
          <Button type="submit" disabled={saveBillMutation.isPending}>
            {saveBillMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Bill"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
