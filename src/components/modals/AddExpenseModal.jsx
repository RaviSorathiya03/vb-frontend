"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import toast from "react-hot-toast"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, CreditCard, IndianRupee, FileText, ArrowUpCircle, AlertCircle } from "lucide-react"
import { listBankAccount, addTransactionsDirectAccount } from "@/services/api"
import { useParams } from "react-router-dom"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DatePicker } from "@/components/ui/date-picker"

// Updated schema to match backend validation
const creditSchema = z.object({
  amount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Must be a valid amount with up to 2 decimal places")
    .transform((val) => Number.parseFloat(val)),
  description: z.string().max(255).optional().default(""),
  account_id: z.string().uuid("Please select a valid account").optional(),
  date: z.date({ required_error: "Date is required" }).min(new Date("2000-01-01"), "Date must be after 2000-01-01"),
})

export default function CreditMoneyModal({ accountId, open: externalOpen, onOpenChange }) {
  const { storeId } = useParams()
  const queryClient = useQueryClient()


  // Only fetch bank accounts if no accountId is provided
  const { data: bankAccounts = [], isLoading: isLoadingAccounts } = useQuery({
    queryKey: ["bankAccounts", storeId],
    queryFn: () => listBankAccount(storeId),
    select: (data) => {
      // Handle different response structures
      if (Array.isArray(data)) return data
      if (data?.data && Array.isArray(data.data)) return data.data
      if (data?.accounts && Array.isArray(data.accounts)) return data.accounts
      return []
    },
    enabled: !!storeId && externalOpen,
  })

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
      description: "",
      account_id: accountId || "",
      date: new Date(),
    },
  })

  // Create mutation for adding transaction
  const mutation = useMutation({
    mutationFn: (data) => {
      return addTransactionsDirectAccount(data.account_id, {
        amount: data.amount,
        description: data.description,
        type: "debit",
        category:"expense",
        date: data.date
      })
    },
    onSuccess: () => {
      toast.success("Amount credited successfully")
      if (onOpenChange) onOpenChange(false)
      reset()
      queryClient.invalidateQueries({ queryKey: ["bankAccounts", storeId] })
      queryClient.invalidateQueries({ queryKey: ["expenses", storeId] })
    },
    onError: (error) => {
      console.log("Error:", error)
      toast.error(`Failed to credit amount: ${error.message || "Unknown error"}`)
    },
  })

  const onSubmit = (data) => {
    mutation.mutate({
      ...data,
      date: data.date.toISOString().split('T')[0],
    })
  }

  const handleCancel = () => {
    reset()
    if (onOpenChange) onOpenChange(false)
  }

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>

  return (
    <Dialog open={externalOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <ArrowUpCircle className="h-5 w-5 mr-2 text-red-600" />
            Add Expense
          </DialogTitle>
          <DialogDescription>Add funds to the selected account.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
          <div className="space-y-2">
            <Label htmlFor="account_id" className="flex items-center">
              Select Account
              <RequiredIndicator />
            </Label>
            {isLoadingAccounts ? (
              <div className="flex items-center gap-2 h-10 px-3 border rounded-md">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading accounts...</span>
              </div>
            ) : bankAccounts.length === 0 ? (
              <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-800">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>No accounts available. Please add an account first.</AlertDescription>
              </Alert>
            ) : (
              <div className="relative">
                <CreditCard className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none " />
                <Select onValueChange={(value) => setValue("account_id", value)}>
                  <SelectTrigger className="pl-10">
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    {bankAccounts.map((account) => (
                      <SelectItem key={account.account_id || account.id} value={account.account_id || account.id}>
                        {account.name || account.bank} - {account.account_number || "No account number"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {errors.account_id && <p className="text-sm text-red-500 font-medium">{errors.account_id.message}</p>}
          </div>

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
                type="number"
                placeholder="0.00"
                disabled={mutation.isPending || (isLoadingAccounts || bankAccounts.length === 0)}
              />
            </div>
            {errors.amount && <p className="text-sm text-red-500 font-medium">{errors.amount.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="description"
                {...register("description")}
                className="pl-10"
                placeholder="Deposit, Transfer, etc."
                disabled={mutation.isPending || (isLoadingAccounts || bankAccounts.length === 0)}
              />
            </div>
            {errors.description && <p className="text-sm text-red-500 font-medium">{errors.description.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date" className="flex items-center">
              Payment Date
              <RequiredIndicator />
            </Label>
            <DatePicker
              date={watch("date")}
              setDate={(date) => setValue("date", date)}
            />
            {errors.date && <p className="text-sm text-red-500 font-medium">{errors.date.message}</p>}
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
              className="flex-1 bg-red-600 hover:bg-red-700"
              disabled={mutation.isPending || (isLoadingAccounts || bankAccounts.length === 0)}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Add Expense"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
