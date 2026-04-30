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
import { useGetClientByIdAndWhatsappDetails } from "@/hooks/use-get-client-by-id-and-whatsapp-detials";

// Function to convert number to Gujarati words
const convertToGujaratiWords = (num) => {
  if (!num || num === 0) return "શૂન્ય રૂપિયા";
  
  const numStr = num.toString();
  const parts = numStr.split(".");
  const integerPart = parseInt(parts[0], 10);
  const decimalPart = parts[1] ? parseInt(parts[1].padEnd(2, "0").substring(0, 2), 10) : 0;

  const ones = ["", "એક", "બે", "ત્રણ", "ચાર", "પાંચ", "છ", "સાત", "આઠ", "નવ"];
  const tens = ["", "", "વીસ", "ત્રીસ", "ચાલીસ", "પચાસ", "સાઠ", "સિત્તેર", "એંસી", "નેવું"];
  const teens = ["દસ", "અગિયાર", "બાર", "તેર", "ચૌદ", "પંદર", "સોળ", "સત્તર", "અઢાર", "ઓગણીસ"];
  const hundreds = ["", "સો", "બસો", "ત્રણસો", "ચારસો", "પાંચસો", "છસો", "સાતસો", "આઠસો", "નવસો"];

  const convertThreeDigits = (n) => {
    if (n === 0) return "";
    let result = "";
    
    const hundred = Math.floor(n / 100);
    const remainder = n % 100;
    
    if (hundred > 0) {
      result += hundreds[hundred] + " ";
    }
    
    if (remainder > 0) {
      if (remainder < 10) {
        result += ones[remainder];
      } else if (remainder < 20) {
        result += teens[remainder - 10];
      } else {
        const ten = Math.floor(remainder / 10);
        const one = remainder % 10;
        result += tens[ten];
        if (one > 0) {
          result += " " + ones[one];
        }
      }
    }
    
    return result.trim();
  };

  let result = "";
  
  // Handle crores
  if (integerPart >= 10000000) {
    const crores = Math.floor(integerPart / 10000000);
    result += convertThreeDigits(crores) + " કરોડ ";
  }
  
  // Handle lakhs
  const remainingAfterCrores = integerPart % 10000000;
  if (remainingAfterCrores >= 100000) {
    const lakhs = Math.floor(remainingAfterCrores / 100000);
    result += convertThreeDigits(lakhs) + " લાખ ";
  }
  
  // Handle thousands
  const remainingAfterLakhs = integerPart % 100000;
  if (remainingAfterLakhs >= 1000) {
    const thousands = Math.floor(remainingAfterLakhs / 1000);
    result += convertThreeDigits(thousands) + " હજાર ";
  }
  
  // Handle hundreds, tens, ones
  const remaining = integerPart % 1000;
  if (remaining > 0) {
    result += convertThreeDigits(remaining);
  }
  
  result = result.trim() || "શૂન્ય";
  result += " રૂપિયા";
  
  // Handle paise
  if (decimalPart > 0) {
    if (decimalPart < 10) {
      result += " અને " + ones[decimalPart] + " પૈસા";
    } else if (decimalPart < 20) {
      result += " અને " + teens[decimalPart - 10] + " પૈસા";
    } else {
      const ten = Math.floor(decimalPart / 10);
      const one = decimalPart % 10;
      result += " અને " + tens[ten];
      if (one > 0) {
        result += " " + ones[one];
      }
      result += " પૈસા";
    }
  }
  
  return result;
};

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
  open = false,
  onOpenChange,
  onSuccess,
  employeeId,
  clientName="",
}) {
  const { storeId } = useParams();
  const queryClient = useQueryClient();

  const { useWhatsappMutation, data: clientData } = useGetClientByIdAndWhatsappDetails(clientId);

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
      date: new Date(),
    },
  });

  const date = watch("date");
  const amountValue = watch("amount");
  
  const getAccountYear = (date) => {
    const billDate = new Date(date);
    const month = billDate.getMonth();
    const year = billDate.getFullYear();
    return month < 3 ? year - 1 : year;
  };

  // Format amount for display in English (Indian format)
  const formatAmountEnglish = (value) => {
    if (!value || value === "") return "";
    const num = parseFloat(value);
    if (isNaN(num)) return "";
    return new Intl.NumberFormat("en-IN").format(num);
  };

  // Get Gujarati words for the amount
  const getGujaratiAmount = (value) => {
    if (!value || value === "") return "";
    const num = parseFloat(value);
    if (isNaN(num) || num === 0) return "";
    return convertToGujaratiWords(num);
  };

  const mutation = useMutation({
    mutationFn: (data) =>
      addTransactionsDirectAccount(data.store_account_id, {
        amount: data.amount,
        description: data.description,
        type: "credit",
        ...(employeeId
          ? { associated_employee_id: employeeId, category: "employee_payment" }
          : { associated_party_id: clientId, category: "party_payment" }),
        date: data.date,
      }),

    onSuccess: (data) => {
      const amount = data.amount;
   
      queryClient.invalidateQueries({
        queryKey: ["store", storeId, "client", clientId],
      });

      queryClient.invalidateQueries({
        queryKey: ["stores", storeId, "clients"],
      });
      queryClient.invalidateQueries({
        queryKey: ["clientTransactions", storeId, clientId],
      });
      queryClient.invalidateQueries({
        queryKey: ["client", clientId],
      });
      queryClient.invalidateQueries({ queryKey: ["bankAccounts", storeId] });
      queryClient.invalidateQueries({
        queryKey: ["employee-transactions"],
      });
      if(clientData.type!=="supplier"){
        useWhatsappMutation.mutate({
          message: `🎉 Thank you! / આભાર!
  
  📋 Transaction Details:
  🔢 Receipt No: AT/${getAccountYear(data.date)}/${data.serial_number}
  ⏰ Date & Time: ${new Date(data.created_at).toLocaleString("en-GB", {
              year: "numeric",
              month: "2-digit", 
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit"
            })}
  
  💰 Amount credited: ₹${amount} to ${clientName}
  💳 Due amount: ₹${clientData?.balance + amount}
  
  English: Thank you for your payment! Your account has been credited with ₹${amount}. Your current balance is ₹${clientData?.balance + amount}.
  
  Gujarati: તમારી ચુકવણી માટે આભાર! તમારા ખાતામાં ₹${amount} જમા કરવામાં આવ્યા છે. તમારું વર્તમાન બેલેન્સ ₹${clientData?.balance + amount} છે.
  
  🙏 We appreciate your business! / આપના વ્યવસાય માટે આભાર!`,
          party_id: clientId,
        });
      }
      
     
      toast.success("Amount credited successfully");
      onOpenChange(false);
      reset();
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
            Credit Money to {clientName ? clientName : "Client"} Account
          </DialogTitle>
          <DialogDescription>
            Add funds to the {clientName ? clientName : "Client"}'s account.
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
                  type="text"
                  inputMode="decimal"
                />
              </div>
              {errors.amount && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.amount.message}
                </p>
              )}
              {amountValue && amountValue !== "" && !errors.amount && (
                <div className="mt-2 p-3 bg-slate-50 rounded-md border border-slate-200 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-medium text-slate-600 min-w-[80px]">
                      English:
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      ₹{formatAmountEnglish(amountValue)}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-medium text-slate-600 min-w-[80px]">
                      Gujarati:
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {getGujaratiAmount(amountValue)}
                    </span>
                  </div>
                </div>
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
