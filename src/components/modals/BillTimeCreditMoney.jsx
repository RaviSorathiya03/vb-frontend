"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  ArrowDownCircle,
  IndianRupee,
  FileText,
  AlertCircle,
} from "lucide-react";
import { listBankAccount, addTransactionsDirectAccount } from "@/services/api";
import { useParams } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DatePicker } from "../ui/date-picker";
import { useEffect } from "react";

const creditSchema = z.object({
  amount: z
    .string()
    .regex(
      /^\d+(\.\d{1,2})?$/,
      "Please enter a valid amount , and must be greater than 0"
    )
    .transform((val) => Number.parseFloat(val))
    .refine((val) => val > 0, "Amount must be greater than 0"),
  description: z.string().max(1000).optional().default(""),
  store_account_id: z
    .string({ required_error: "Please select an account" })
    .uuid("Please select a valid account"),
  date: z.date().default(new Date()),
});

export default function ClientCreditModal({
  clientId,
  clientName,
  open = false,
  onOpenChange,
  onSuccess,
  amount = 0,
}) {
  const { storeId } = useParams();
  const queryClient = useQueryClient();

  // Fetch bank accounts
  const { data: bankAccounts = [], isLoading: isLoadingAccounts } = useQuery({
    queryKey: ["bankAccounts", storeId],
    queryFn: () => listBankAccount(storeId),
    select: (data) => {
      // Handle different response structures
      if (Array.isArray(data)) return data;
      if (data?.data && Array.isArray(data.data)) return data.data;
      if (data?.accounts && Array.isArray(data.accounts)) return data.accounts;
      return [];
    },
    enabled: !!storeId && open,
  });

  // Find cash account
  const cashAccount = bankAccounts.find(
    (account) =>
      account.name?.toLowerCase().includes("cash") ||
      account.bank?.toLowerCase().includes("cash")
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(creditSchema),
    defaultValues: {
      description: "cash payment from cash counter",
      date: new Date(),
      amount: amount.toString(),
      store_account_id: cashAccount?.account_id || cashAccount?.id || "",
    },
  });

  // Set default values when modal opens or cash account is found
  useEffect(() => {
    if (open && cashAccount) {
      setValue("store_account_id", cashAccount.account_id || cashAccount.id);
    }
    if (open && amount > 0) {
      setValue("amount", amount.toString());
    }
  }, [open, cashAccount, amount, setValue]);

  // Reset form when modal opens to ensure fresh state
  useEffect(() => {
    if (open) {
      reset({
        description: "cash payment from cash counter",
        date: new Date(),
        amount: amount.toString(),
        store_account_id: cashAccount?.account_id || cashAccount?.id || "",
      });
    }
  }, [open, cashAccount, amount, reset]);

  const date = watch("date");

  // Create mutation for adding client transaction
  const mutation = useMutation({
    mutationFn: (data) =>
      addTransactionsDirectAccount(data.store_account_id, {
        amount: data.amount,
        description: data.description,
        type: "credit",
        associated_party_id: clientId,
        category: "party_payment",
        date: data.date,
      }),
    onSuccess: () => {
      toast.success("Amount credited successfully");
      onOpenChange(false);
      reset();
      queryClient.invalidateQueries({
        queryKey: ["store", storeId, "client", clientId],
      });
      queryClient.invalidateQueries({
        queryKey: ["clientTransactions", storeId, clientId],
      });
      queryClient.invalidateQueries({ queryKey: ["bankAccounts", storeId] });
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      console.log("Error:", error);
      toast.error(
        `Failed to credit amount: ${error.message || "Unknown error"}`
      );
    },
  });

  const onSubmit = (data) => {
    const transactionData = {
      type: "credit",
      amount: data.amount,
      description: data.description,
      store_account_id: data.store_account_id,
      date: data.date,
    };

    // Call mutation
    mutation.mutate(transactionData);
  };

  const handleCancel = () => {
    reset();
    onOpenChange(false);
  };

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>;

  // Check if there are no bank accounts available
  const noAccountsAvailable = !isLoadingAccounts && bankAccounts.length === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <ArrowDownCircle className="h-5 w-5 mr-2 text-green-600" />
            Credit Money to Client Account
          </DialogTitle>
          <DialogDescription>
            Add funds to the client's account.
          </DialogDescription>
        </DialogHeader>

        {noAccountsAvailable ? (
          <Alert
            variant="destructive"
            className="bg-red-50 border-red-200 text-red-800"
          >
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No bank accounts available. Please add a bank account before
              crediting money.
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
            <div className="space-y-2">
              <Label htmlFor="amount" className="flex items-center">
                Amount
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="amount"
                  {...register("amount")}
                  className="pl-10"
                  placeholder="0.00"
                />
              </div>
              {errors.amount && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.amount.message}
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
                  placeholder="Payment received, Advance, etc."
                  className="pl-10"
                />
              </div>
              {errors.description && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="store_account_id" className="flex items-center">
                Select Account
                <RequiredIndicator />
              </Label>
              {isLoadingAccounts ? (
                <div className="flex items-center gap-2 h-10 px-3 border rounded-md">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">
                    Loading accounts...
                  </span>
                </div>
              ) : (
                <Select
                  value={
                    watch("store_account_id") ||
                    cashAccount?.account_id ||
                    cashAccount?.id ||
                    ""
                  }
                  onValueChange={(value) => setValue("store_account_id", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    {bankAccounts.map((account) => (
                      <SelectItem
                        key={account.account_id || account.id}
                        value={account.account_id || account.id}
                      >
                        {account.name || account.bank} -{" "}
                        {account.account_number || "No account number"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {errors.store_account_id && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.store_account_id.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="date" className="flex items-center">
                Payment Date
                <RequiredIndicator />
              </Label>
              <DatePicker
                date={date}
                setDate={(date) => setValue("date", date)}
              />
              {errors.date && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.date.message}
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1"
                disabled={mutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-green-600 hover:bg-green-700"
                disabled={
                  mutation.isPending ||
                  isLoadingAccounts ||
                  bankAccounts.length === 0
                }
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Credit Amount"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
