"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2, CreditCard } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { saveBill, ProductStockList } from "@/services/api";
import ClientSelection from "@/components/billing/ClientSelection";
import BillAdjustments from "@/components/billing/BillAdjustments";
import BillSummary from "@/components/billing/BillSummary";
import billSchema from "@/utils/validationSchema/billingValidationSchema";
import { useDebounce } from "@/hooks/useDebounce";
import { useBillDraft } from "@/hooks/useBillDraft";
import ProductTable from "@/components/billing/ProductTable";
import BillTimeCreditMoney from "@/components/modals/BillTimeCreditMoney";

export default function BillGenerator({ invoiceType }) {
  const { storeId } = useParams();
  const [selectedClient, setSelectedClient] = useState(null);
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const scannerInputRef = useRef(null);
  const productDropdownRef = useRef(null);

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

  const watchedItems = watch("items");
  const watchedCashDiscount = watch("cash_discount") || "0";
  const watchedTaxAdjustment = watch("discount") || "0";

  // Product search query
  const { data: products = [], isLoading: isLoadingProducts } = useQuery({
    queryKey: ["products", storeId, "search", debouncedProductSearch],
    queryFn: () =>
      ProductStockList(storeId, { search: debouncedProductSearch, limit: 20 }),
    enabled: !!storeId && debouncedProductSearch.length > 1,
  });

  // All products query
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
      queryClient.invalidateQueries({
        queryKey: ["clientTransactions", storeId],
      });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["inventories"] });
      clearDraft();
    },
    onError: (error) => {
      toast.error(`Failed to save bill: ${error.message || "Unknown error"}`);
    },
  });

  // Close dropdown when clicking outside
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

  // Focus scanner input on mount
  useEffect(() => {
    if (scannerInputRef.current) {
      scannerInputRef.current.focus();
    }
  }, []);

  const calculateTotal = () => {
    // total quantity
    const totalQuantity = watchedItems.reduce((sum, item) => {
      return sum + (Number.parseFloat(item.quantity) || 0);
    }, 0);

    // Calculate subtotal from items
    const subtotal = watchedItems.reduce((sum, item) => {
      return sum + (Number.parseFloat(item.amount) || 0);
    }, 0);

    // Get client discount if available
    const clientDiscount = selectedClient?.discount
      ? (subtotal * selectedClient.discount) / 100
      : 0;

    // Get discount percentage and calculate amount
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
      subtotal - discountAmount + additionalChargesTotal - cashDiscount;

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
      // Validate required fields
      if (!selectedClient?.id) {
        toast.error("Please select a client");
        return;
      }

      if (!data.items || data.items.length === 0) {
        toast.error("Please add at least one product");
        return;
      }

      // Validate each item
      const invalidItems = data.items.filter(
        (item) => !item.id || !item.quantity || !item.rate
      );
      if (invalidItems.length > 0) {
        toast.error("Please fill in all product details");
        return;
      }

      const { additionalCharges, cashDiscount } = calculateTotal();
      const remarks = getValues("remark") || "";
      const date = getValues("date");
      const discount = getValues("discount") || 0;

      const billData = {
        party_id: selectedClient.id,
        type: data.type,
        products: data.items.map(({ rate, amount, name, code, ...item }) => ({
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

      // Uncomment the mutation call
      saveBillMutation.mutate(billData);
    } catch (error) {
      console.error("Bill generation error:", error);
      toast.error("Failed to generate bill");
    }
  };

  // Add validation for items array
  useEffect(() => {
    const items = getValues("items") || [];
    if (items.length > 0) {
      const hasInvalidItems = items.some(
        (item) => !item.id || !item.quantity || !item.rate
      );
      if (hasInvalidItems) {
        setValue(
          "items",
          items.filter((item) => item.id && item.quantity && item.rate)
        );
      }
    }
  }, [getValues, setValue]);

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
        {/* Client Selection Component */}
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

        {/* Product Table */}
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
                disabled={!selectedClient?.id}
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

          {/* Right side - Totals */}
          <div className="col-span-12 md:col-span-5">
            <BillSummary
              subtotal={subtotal}
              discount={discount}
              additional_charges={additionalCharges}
              cash_discount={cashDiscount}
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

          {/* Credit Money Button - Only show for sale type */}
          {invoiceType === "sale" && selectedClient?.id && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreditModalOpen(true)}
              className="border-green-500 text-green-600 hover:bg-green-50"
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Credit Money
            </Button>
          )}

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
      {invoiceType === "sale" && selectedClient?.id && (
        <BillTimeCreditMoney
          clientId={selectedClient.id}
          clientName={selectedClient.name}
          open={isCreditModalOpen}
          onOpenChange={setIsCreditModalOpen}
          onSuccess={() => {
            // Refresh client data after successful credit
            queryClient.invalidateQueries({
              queryKey: ["store", storeId, "client", selectedClient.id],
            });
            queryClient.invalidateQueries({
              queryKey: ["clientTransactions", storeId, selectedClient.id],
            });
          }}
          amount={total > 0 ? total : 0}
        />
      )}
    </div>
  );
}
