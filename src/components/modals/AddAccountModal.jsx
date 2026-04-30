"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { createBankAccount, updateBankAccount } from "@/services/api";
import { useParams } from "react-router-dom";
import {
  Loader2,
  CreditCard,
  User,
  Building,
  MapPin,
  Hash,
  Wallet,
  CreditCardIcon,
  Plus,
} from "lucide-react";

// Updated schema to match backend validation
const accountSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(255),
  account_number: z.string().max(50).optional(),
  ifsc_code: z.string().max(50).optional(),
  bank: z.string().max(255).optional(),
  branch: z.string().max(255).optional(),
  upi_id: z.string().max(255).optional(),
  holder_name: z.string().max(255).optional(),
  type: z.enum(["saving", "current"]).optional(),
  opening_balance: z.coerce.number().default(0).optional(),
});

export default function AddAccountModal({
  accountId,
  openModal,
  onOpenChange,
  account,
}) {
  const { storeId } = useParams();
  const [open, setOpen] = useState(openModal || false);
  const queryClient = useQueryClient();
  const isEditMode = !!account;

  // Sync with external open state
  useEffect(() => {
    setOpen(openModal);
  }, [openModal]);

  // Handle controlled/uncontrolled state
  const handleOpenChange = (newOpen) => {
    setOpen(newOpen);
    if (onOpenChange) onOpenChange(newOpen);
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: account?.name || "",
      account_number: account?.account_number || "",
      ifsc_code: account?.ifsc_code || "",
      bank: account?.bank || "",
      branch: account?.branch || "",
      upi_id: account?.upi_id || "",
      holder_name: account?.holder_name || "",
      type: account?.type || "saving",
      opening_balance: account?.opening_balance || 0,
    },
  });

  // Reset form when account changes
  useEffect(() => {
    if (isEditMode && account) {
      reset({
        name: account.name || "",
        account_number: account.account_number || "",
        ifsc_code: account.ifsc_code || "",
        bank: account.bank || "",
        branch: account.branch || "",
        upi_id: account.upi_id || "",
        holder_name: account.holder_name || "",
        type: account.type || "saving",
        opening_balance: account.opening_balance || 0,
      });
    } else {
      reset({
        name: "",
        account_number: "",
        ifsc_code: "",
        bank: "",
        branch: "",
        upi_id: "",
        holder_name: "",
        type: "saving",
        opening_balance: 0,
      });
    }
  }, [account, isEditMode, reset]);

  // Create mutation for adding bank account
  const createMutation = useMutation({
    mutationFn: (data) => createBankAccount(storeId, data),
    onSuccess: () => {
      toast.success("Account added successfully");
      handleOpenChange(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["bankAccounts", storeId] });
    },
    onError: (error) => {
      toast.error(`Failed to add account: ${error.message || "Unknown error"}`);
    },
  });

  // Update mutation for editing bank account
  const updateMutation = useMutation({
    mutationFn: (data) => updateBankAccount(accountId, data),
    onSuccess: () => {
      toast.success("Account updated successfully");
      queryClient.invalidateQueries({
        queryKey: ["account", storeId, accountId],
      });
      handleOpenChange(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["bankAccounts", storeId] });
    },
    onError: (error) => {
      toast.error(
        `Failed to update account: ${error.message || "Unknown error"}`
      );
    },
  });

  const onSubmit = (data) => {
    if (isEditMode) {
      // delete data.opening_balance;
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleCancel = () => {
    reset();
    handleOpenChange(false);
  };

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isEditMode && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="h-4 w-4" />
            <span>
              <u>A</u>dd Account
            </span>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center">
            <CreditCard className="h-5 w-5 mr-2 text-primary" />
            {isEditMode ? (
              <span>Edit Account</span>
            ) : (
              <span>
                {" "}
                <u>A</u>dd Bank Account
              </span>
            )}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update your bank account details below."
              : "Enter your bank account details below to add it to your system."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center">
              Account Name
              <RequiredIndicator />
            </Label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="name"
                {...register("name")}
                className="pl-10"
                placeholder="Enter account name"
                disabled={createMutation.isPending || updateMutation.isPending}
              />
            </div>
            {errors.name && (
              <p className="text-sm text-red-500 font-medium">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="holder_name">Account Holder Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="holder_name"
                {...register("holder_name")}
                className="pl-10"
                placeholder="Enter account holder name"
                disabled={createMutation.isPending || updateMutation.isPending}
              />
            </div>
            {errors.holder_name && (
              <p className="text-sm text-red-500 font-medium">
                {errors.holder_name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="account_number">Account Number</Label>
            <div className="relative">
              <Hash className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="account_number"
                {...register("account_number")}
                className="pl-10"
                placeholder="Enter account number"
                disabled={createMutation.isPending || updateMutation.isPending}
              />
            </div>
            {errors.account_number && (
              <p className="text-sm text-red-500 font-medium">
                {errors.account_number.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Account Type</Label>
            <Select
              onValueChange={(value) => setValue("type", value)}
              defaultValue={watch("type")}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              <SelectTrigger className="pl-10 relative">
                <Wallet className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <SelectValue placeholder="Select account type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="saving">Savings</SelectItem>
                <SelectItem value="current">Current</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-sm text-red-500 font-medium">
                {errors.type.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label htmlFor="bank">Bank Name</Label>
              <div className="relative">
                <Building className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="bank"
                  {...register("bank")}
                  className="pl-10"
                  placeholder="Enter bank name"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                />
              </div>
              {errors.bank && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.bank.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="branch">Branch Name</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="branch"
                  {...register("branch")}
                  className="pl-10"
                  placeholder="Enter branch name"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                />
              </div>
              {errors.branch && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.branch.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label htmlFor="ifsc_code">IFSC Code</Label>
              <div className="relative">
                <Hash className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="ifsc_code"
                  {...register("ifsc_code")}
                  className="pl-10"
                  placeholder="Enter IFSC code"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                />
              </div>
              {errors.ifsc_code && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.ifsc_code.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="upi_id">UPI ID</Label>
              <div className="relative">
                <Hash className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="upi_id"
                  {...register("upi_id")}
                  className="pl-10"
                  placeholder="Enter UPI ID"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                />
              </div>
              {errors.upi_id && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.upi_id.message}
                </p>
              )}
            </div>
          </div>
          {/* {!isEditMode && ( */}
          <div className="space-y-2">
            <Label htmlFor="opening_balance">Opening Balance</Label>
            <div className="relative">
              <Wallet className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="opening_balance"
                type="number"
                {...register("opening_balance")}
                className="pl-10"
                placeholder="Enter opening balance (default: 0)"
                disabled={createMutation.isPending || updateMutation.isPending}
              />
            </div>
            {errors.opening_balance && (
              <p className="text-sm text-red-500 font-medium">
                {errors.opening_balance.message}
              </p>
            )}
          </div>
          {/* )} */}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="flex-1"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditMode ? "Updating..." : "Adding..."}
                </>
              ) : isEditMode ? (
                "Update Account"
              ) : (
                "Add Account"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
