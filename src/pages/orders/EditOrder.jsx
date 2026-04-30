"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2, ArrowLeft } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getOrderById, updateOrder, createOrder } from "@/services/api";
import BillAdjustments from "@/components/billing/BillAdjustments";
import BillSummary from "@/components/billing/BillSummary";
import billSchema from "@/utils/validationSchema/billingValidationSchema";
import ProductTable from "@/components/billing/ProductTable";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import ClientSelection from "@/components/billing/ClientSelection";

export default function EditOrder() {
  const { storeId, orderId } = useParams();
  const isCreateMode = !orderId;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedClient, setSelectedClient] = useState(null);

  const { data: orderResponse, isLoading: isLoadingOrder } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderById(orderId),
    enabled: !isCreateMode && !!orderId,
  });

  const orderData = orderResponse?.data || orderResponse;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    getValues,
    control,
    reset,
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

  useEffect(() => {
    if (isCreateMode) {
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
      return;
    }

    if (!orderData) return;

    setSelectedClient(orderData.party);
    setValue("party_id", orderData.party_id);
    setValue("clientName", orderData.party?.name || "");
    setValue("clientPhone", orderData.party?.phone_number || "");

    setValue("type", orderData.type || "sale");
    setValue("date", orderData.date ? new Date(orderData.date) : new Date());
    setValue("discount", orderData.discount || orderData.party?.discount || 0);
    setValue("cash_discount", orderData.cash_discount || 0);
    setValue("remark", orderData.remark || "");

    const formattedAdditionalCharges = (orderData.additional_charges || []).map((charge) => ({
      name: charge.name || "",
      amount: Number(charge.amount) || 0,
    }));
    setValue("additional_charges", formattedAdditionalCharges);

    const items = (orderData.products || []).reduce((acc, product) => {
      const quantity = Number(product.quantity || 0);
      const price = Number(product.price || 0);
      const total = quantity * price;

      const existingIndex = acc.findIndex((item) => item.id === product.id);

      if (existingIndex !== -1) {
        const existingItem = acc[existingIndex];
        const newQuantity = Number(existingItem.quantity) + quantity;

        acc[existingIndex] = {
          ...existingItem,
          quantity: newQuantity.toString(),
          rate: price.toString(),
          amount: (newQuantity * price).toFixed(2),
          discount: product.discount || 0,
        };
      } else {
        acc.push({
          id: product.id,
          code: product.code || product.product_code || "",
          name: product.name || product.product_name || "",
          quantity: quantity.toString(),
          rate: price.toString(),
          amount: total.toFixed(2),
          discount: product.discount || 0,
          stock: product.stock || 0,
        });
      }

      return acc;
    }, []);

    setValue("items", items);
  }, [isCreateMode, orderData, reset, setValue]);

  const createOrderMutation = useMutation({
    mutationFn: (payload) => createOrder(storeId, payload),
    onSuccess: (response) => {
      toast.success("Order created successfully");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["inventories"] });

      const createdOrder = response?.data || response;
      if (createdOrder?.id) {
        navigate(`/stores/${storeId}/orders/${createdOrder.id}`);
      } else {
        navigate(`/stores/${storeId}/orders`);
      }
    },
    onError: (error) => {
      toast.error(`Failed to create order: ${error.message || "Unknown error"}`);
    },
  });

  const updateOrderMutation = useMutation({
    mutationFn: ({ payload, id }) => updateOrder(id, payload),
    onSuccess: () => {
      toast.success("Order updated successfully");
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["inventories"] });
      navigate(-1);
    },
    onError: (error) => {
      toast.error(`Failed to update order: ${error.message || "Unknown error"}`);
    },
  });

  const activeMutation = isCreateMode ? createOrderMutation : updateOrderMutation;

  const calculateTotal = () => {
    const totalQuantity = watchedItems.reduce((sum, item) => sum + (Number.parseFloat(item.quantity) || 0), 0);

    const subtotal = watchedItems.reduce((sum, item) => sum + (Number.parseFloat(item.amount) || 0), 0);

    const discountPercentage = Number.parseFloat(watchedTaxAdjustment) || 0;
    const discountAmount = (subtotal * discountPercentage) / 100;

    const additionalCharges = getValues("additional_charges") || [];
    const additionalChargesTotal = Array.isArray(additionalCharges)
      ? additionalCharges.reduce((sum, charge) => sum + Number.parseFloat(charge?.amount || 0), 0)
      : 0;

    const cashDiscount = Number.parseFloat(watchedCashDiscount) || 0;

    const total = subtotal - discountAmount + additionalChargesTotal - cashDiscount;

    return {
      subtotal: subtotal.toFixed(2),
      discount: discountAmount.toFixed(2),
      additionalCharges,
      cashDiscount: cashDiscount.toFixed(2),
      total: total.toFixed(2),
      totalQuantity,
    };
  };

  const isReadOnly = !isCreateMode && (orderData?.status === "delivered" || orderData?.status === "cancelled" || orderData?.sale_bill);

  const onSubmit = async (data) => {
    try {
      if (!selectedClient?.id) {
        toast.error("Please select a client");
        return;
      }

      if (!data.items || data.items.length === 0) {
        toast.error("Please add at least one product");
        return;
      }

      const invalidItems = data.items.filter((item) => !item.id || !item.quantity || !item.rate);
      if (invalidItems.length > 0) {
        toast.error("Please fill in all product details");
        return;
      }

      const { additionalCharges, cashDiscount } = calculateTotal();
      const remarks = getValues("remark") || "";
      const date = getValues("date");
      const discount = getValues("discount") || 0;

      const payload = {
        party_id: selectedClient.id,
        type: "sale",
        products: data.items.map(({ rate, amount, name, code, stock, ...item }) => ({
          ...item,
          id: item.id,
          price: Number(rate),
          quantity: Number(item.quantity),
          discount: Number(item.discount || 0),
          remark: item.remark || "",
        })),
        discount: Number(discount),
        cash_discount: Number(cashDiscount),
        tax: Number(data.tax || 0),
        remark: remarks,
        date: format(date, "yyyy-MM-dd"),
      };

      if (isCreateMode) {
        createOrderMutation.mutate(payload);
      } else {
        updateOrderMutation.mutate({ payload, id: orderId });
      }
    } catch (error) {
      console.error("Order submit error:", error);
      toast.error("Failed to save order");
    }
  };

  const { subtotal, discount, additionalCharges, cashDiscount, totalQuantity } = calculateTotal();

  if (!isCreateMode && isLoadingOrder) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-2 pt-16 md:pt-0">
      <div className="flex items-center gap-4 py-2">
        <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="h-8 w-8">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">{isCreateMode ? "Create Order" : "Edit Order"}</h1>
        </div>
      </div>

      {isReadOnly && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-4">
          <p className="text-sm text-yellow-700">
            This order is {orderData?.status} and cannot be edited.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
        {isCreateMode ? (
          <ClientSelection
            selectedClient={selectedClient}
            setSelectedClient={setSelectedClient}
            register={register}
            setValue={setValue}
            watch={watch}
            errors={errors}
            storeId={storeId}
            invoiceType="sale"
          />
        ) : (
          <div className="border p-4 rounded-md shadow-sm bg-card">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Customer Name</Label>
                <div className="font-medium">{selectedClient?.name || "-"}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Phone Number</Label>
                <div className="font-medium">{selectedClient?.phone_number || "-"}</div>
              </div>
            </div>
          </div>
        )}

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
                billType="sale"
                invoiceType="sale"
                calculateBillTotals={calculateTotal}
                disabled={isReadOnly || !selectedClient?.id}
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
              disabled={isReadOnly}
            />
          </div>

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

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Cancel
          </Button>

          <Button type="submit" disabled={activeMutation.isPending || isReadOnly || !selectedClient?.id}>
            {activeMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isCreateMode ? "Creating..." : "Updating..."}
              </>
            ) : (
              isCreateMode ? "Create Order" : "Update Order"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
