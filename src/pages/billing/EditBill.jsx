"use client";

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Loader2, User, X, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";
import { toast } from "react-hot-toast";
import BillAdjustments from "@/components/billing/BillAdjustments";
import BillSummary from "@/components/billing/BillSummary";
import { getBillById, updateBill, clientList } from "@/services/api";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { DatePicker } from "@/components/ui/date-picker";
import { format } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import billSchema from "@/utils/validationSchema/billingValidationSchema";
import ProductTable from "@/components/billing/ProductTable";

export default function EditBill() {
  const { transactionId, storeId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [clientSearchTerm, setClientSearchTerm] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const clientDropdownRef = useRef(null);

  const debouncedClientSearch = useDebounce(clientSearchTerm, 300);

  const { data: bill, isLoading: isLoadingBill } = useQuery({
    queryKey: ["bill", transactionId],
    queryFn: () => getBillById(transactionId),
    enabled: !!transactionId,
  });

  const { data: clients = [], isLoading: isLoadingClients } = useQuery({
    queryKey: ["clients", storeId, "search", debouncedClientSearch],
    queryFn: () =>
      clientList(storeId, { search: debouncedClientSearch, limit: 10 }),
    enabled: !!storeId && debouncedClientSearch.length > 1,
  });

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(billSchema),
    defaultValues: {
      items: [],
      party_id: "",
      clientName: "",
      clientPhone: "",
      type: bill?.type || "sale",
      discount: 0,
      cash_discount: 0,
      tax: 0,
      remark: "",
      additional_charges: [],
    },
  });

  const updateBillMutation = useMutation({
    mutationFn: ({ payload, transactionId }) =>
      updateBill(transactionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries(["bill", transactionId]);
      toast.success("Bill updated successfully");
      navigate(-1);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update bill");
    },
  });

  // Initialize form with bill data
  useEffect(() => {
    if (bill) {
      // Prefill client data
      setValue("party_id", bill.party_id);
      setValue("clientName", bill.party?.name || "");
      setValue("clientPhone", bill.party?.phone_number || "");
      setValue("type", bill.type || "sale");
      setClientSearchTerm(bill.party?.name || "");
      setSelectedClient(bill.party);

      // Set date from bill data or default to today
      setSelectedDate(bill.date ? new Date(bill.date) : new Date());

      // Set other bill details with fallbacks
      setValue("discount", bill.discount || bill.party?.discount || 0);
      setValue("cash_discount", bill.cash_discount || 0);
      setValue("tax", bill.tax || 0);
      setValue("remark", bill.remark || "");

      // Set additional charges with proper format
      const formattedAdditionalCharges = (bill.additional_charges || []).map(
        (charge) => ({
          name: charge.name || "",
          amount: Number(charge.amount) || 0,
        })
      );
      setValue("additional_charges", formattedAdditionalCharges);

      // Set products and handle duplicates
      const items = bill.products.reduce((acc, product) => {
        const existingIndex = acc.findIndex((item) => item.id === product.id);

        if (existingIndex !== -1) {
          // Update existing product quantity
          const existingItem = acc[existingIndex];
          const newQuantity =
            Number(existingItem.quantity) + Number(product.quantity);
          acc[existingIndex] = {
            ...existingItem,
            quantity: newQuantity.toString(),
            rate: product.price.toString(),
            amount: (newQuantity * Number(product.price)).toFixed(2),
            discount: product.discount || 0,
          };
        } else {
          // Add new product
          acc.push({
            id: product.id,
            code: product.code,
            name: product.name,
            quantity: product.quantity.toString(),
            rate: product.price.toString(),
            amount: product.total.toString(),
            discount: product.discount || 0,
          });
        }

        return acc;
      }, []);

      setValue("items", items);
    }
  }, [bill, setValue, navigate]);

  // Handle client selection
  const handleSelectClient = (client) => {
    setSelectedClient(client);
    setValue("party_id", client.id);
    setValue("clientName", client.name);
    setValue("clientPhone", client.phone_number || "");
    setClientSearchTerm(client.name);
    setShowClientDropdown(false);

    // Prefill client details
    setValue("discount", client.discount || 0);
  };

  // Clear selected client
  const clearSelectedClient = () => {
    setSelectedClient(null);
    setValue("party_id", "");
    setValue("clientName", "");
    setValue("clientPhone", "");
    setClientSearchTerm("");
  };

  // Calculate client balance
  const total_balance = selectedClient
    ? 0 -
      (selectedClient.total_sale -
        selectedClient.total_purchase +
        selectedClient.total_sale_return -
        selectedClient.total_purchase_return -
        selectedClient.balance)
    : 0;

  const onSubmit = (data) => {
    // Transform items into products format with all required fields
    const products = data.items.map((item) => ({
      id: item.id,
      price: Number(item.rate),
      quantity: Number(item.quantity),
      discount: Number(item.discount || 0),
      remark: item.remark || "",
    }));

    // Get additional charges from form data
    const additional_charges = data.additional_charges || [];

    const payload = {
      party_id: watch("party_id"),
      products,
      additional_charges: additional_charges.map((charge) => ({
        name: charge.name,
        amount: Number(charge.amount),
      })),
      discount: Number(watch("discount") || 0),
      cash_discount: Number(watch("cash_discount") || 0),
      tax: Number(data.tax || 0),
      remark: data.remark || "",
      date: format(selectedDate, "yyyy-MM-dd"),
    };

    updateBillMutation.mutate({ payload, transactionId });
  };

  const getAccountYear = (date) => {
    const billDate = new Date(date);
    const month = billDate.getMonth(); // 0-11 (0 is January)
    const year = billDate.getFullYear();

    // If month is before April (0-2), use previous year
    return month < 3 ? year - 1 : year;
  };

  const formatBillNumber = (bill) => {
    const accountYear = getAccountYear(bill.date || bill.created_at);
    const serialNumber = bill.serial_number;

    switch (bill.type) {
      case "purchase":
        return `PI/${accountYear}/${serialNumber}`;
      case "purchase_return":
        return `PRI/${accountYear}/${serialNumber}`;
      case "sale":
        return `SI/${accountYear}/${serialNumber}`;
      case "sale_return":
        return `SIR/${accountYear}/${serialNumber}`;
      default:
        return serialNumber;
    }
  };

  // Calculate totals
  const calculateTotals = () => {
    const items = watch("items") || [];
    const subtotal = items.reduce((sum, item) => {
      return sum + (Number(item.amount) || 0);
    }, 0);

    const cashDiscount = Number(watch("cash_discount") || 0);
    const discountPercentage = Number(watch("discount") || 0);
    const discountAmount = (subtotal * discountPercentage) / 100;

    const tax = Number(watch("tax") || 0);
    const additionalCharges = watch("additional_charges") || [];
    const additionalChargesTotal = additionalCharges.reduce((sum, charge) => {
      return sum + (Number(charge.amount) || 0);
    }, 0);

    const total = subtotal - cashDiscount + tax + additionalChargesTotal;

    const totalQuantity = items.reduce((sum, item) => {
      return sum + (Number.parseFloat(item.quantity) || 0);
    }, 0);

    return {
      subtotal,
      cashDiscount,
      tax,
      total,
      discountAmount,
      totalQuantity,
    };
  };

  const { subtotal, discountAmount, tax, total, totalQuantity } =
    calculateTotals();

  if (isLoadingBill) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className=" space-y-2 pb-2">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between mb-4">
        <div className="flex items-center">
          <Button
            variant="outline"
            size="icon"
            className="mr-4"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold ml-10 md:ml-0">
            Bill {formatBillNumber(bill)}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="border-b pb-2 mb-3">
          <div className="grid grid-cols-12 gap-2">
            <div
              className="col-span-12 md:col-span-6 relative"
              ref={clientDropdownRef}
            >
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="clientSearch"
                    placeholder="Search client..."
                    className="pl-8 pr-8"
                    value={clientSearchTerm}
                    onChange={(e) => {
                      setClientSearchTerm(e.target.value);
                      if (e.target.value.length > 1) {
                        setShowClientDropdown(true);
                      } else {
                        setShowClientDropdown(false);
                      }
                    }}
                    onFocus={() => {
                      if (clientSearchTerm.length > 1) {
                        setShowClientDropdown(true);
                      }
                    }}
                  />
                  {selectedClient && (
                    <button
                      type="button"
                      className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground"
                      onClick={clearSelectedClient}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <Input
                  id="clientPhone"
                  placeholder="Phone"
                  value={selectedClient?.phone_number || ""}
                  readOnly
                />
              </div>
              {showClientDropdown && (
                <div className="absolute z-10 mt-1 w-full bg-popover rounded-md shadow-lg border border-border max-h-48 overflow-auto">
                  {isLoadingClients ? (
                    <div className="flex items-center justify-center p-2">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      <span>Searching...</span>
                    </div>
                  ) : clients.length === 0 ? (
                    <div className="p-2 text-center text-muted-foreground">
                      No clients found
                    </div>
                  ) : (
                    <ul className="py-1">
                      {clients.map((client) => {
                        const clientBalance =
                          0 -
                          (client.total_sale -
                            client.total_purchase +
                            client.total_sale_return -
                            client.total_purchase_return -
                            client.balance);
                        return (
                          <li
                            key={client.id}
                            className="px-2 py-2 hover:bg-accent cursor-pointer"
                            onClick={() => handleSelectClient(client)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <User className="h-3 w-3 mr-2 text-muted-foreground" />
                                <span>{client.name}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                  {client.phone_number || "No phone"}
                                </span>
                                <Badge
                                  variant={
                                    clientBalance < 0
                                      ? "destructive"
                                      : "outline"
                                  }
                                  className="text-xs"
                                >
                                  {formatCurrency(clientBalance || 0)}
                                </Badge>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Client Balance and Discount */}
            <div className="col-span-12 md:col-span-4 flex flex-col justify-center">
              {selectedClient ? (
                <div className="space-y-1">
                  <div className="flex items-center">
                    <span className="text-sm mr-2">Balance:</span>
                    <Badge
                      variant={total_balance < 0 ? "destructive" : "outline"}
                    >
                      {formatCurrency(total_balance || 0)}
                    </Badge>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm mr-2">Discount:</span>
                    <Badge variant="secondary">{bill?.discount}%</Badge>
                  </div>
                </div>
              ) : (
                <span className="text-muted-foreground">
                  No client selected
                </span>
              )}
            </div>

            {/* Bill Type and Date */}
            <div className="col-span-12 md:col-span-2 flex flex-col gap-2">
              <div>
                <label className="mb-1 text-sm font-medium text-muted-foreground">
                  Bill Type
                </label>
                <Input type="text" value={bill?.type || "Sale"} readOnly />
              </div>
              <div>
                <label className="mb-1 text-sm font-medium text-muted-foreground">
                  Date
                </label>
                <DatePicker date={selectedDate} setDate={setSelectedDate} />
              </div>
            </div>
          </div>
        </div>

        {/* Product Table */}
        <ProductTable
          register={register}
          control={control}
          errors={errors}
          storeId={storeId}
          getValues={getValues}
          setValue={setValue}
          billType={bill?.type}
          invoiceType={bill?.type}
          calculateBillTotals={calculateTotals}
          disabled={!getValues("clientName") || !getValues("clientPhone")}
        />

        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-12 md:col-span-7 space-y-2">
            {/* Bill Adjustments */}
            <BillAdjustments
              register={register}
              errors={errors}
              setValue={setValue}
              watch={watch}
            />
          </div>

          {/* Right side - Bill Summary */}
          <div className="col-span-12 md:col-span-5">
            <BillSummary
              subtotal={subtotal}
              cash_discount={getValues("cash_discount") || bill?.cash_discount}
              taxAdjustment={tax}
              additional_charges={watch("additional_charges") || []}
              total={total}
              discount={discountAmount}
              selectedClient={selectedClient}
              remark={watch("remark")}
              totalQuantity={totalQuantity}
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={updateBillMutation.isLoading}>
            {updateBillMutation.isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Bill"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
