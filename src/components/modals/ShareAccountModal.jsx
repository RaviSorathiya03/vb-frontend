"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getAccountById, listBankAccount } from "@/services/api"
import { useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"

export default function ShareAccountModal({ 
  open, 
  onOpenChange,
  selectedAccount,
  setSelectedAccount,
  accountData,
  setAccountData
}) {
  const { storeId } = useParams()

  // Fetch bank accounts using React Query
  const { data: bankAccounts = [], isLoading: isLoadingAccounts } = useQuery({
    queryKey: ["bankAccounts", storeId],
    queryFn: () => listBankAccount(storeId),
    enabled: open && !!storeId,
  })

  // Fetch selected account details using React Query
  const { data: selectedAccountData, isLoading: isLoadingAccount } = useQuery({
    queryKey: ["account", selectedAccount],
    queryFn: () => getAccountById(selectedAccount),
    enabled: !!selectedAccount,
  })

  const handleAccountSelect = (accountId) => {
    setSelectedAccount(accountId)
  }

  const handleOpenChange = (newOpen) => {
    if (!newOpen) {
      // Clear selection when modal is closed
      setSelectedAccount("")
    }
    onOpenChange(newOpen)
  }

  const handleShare = () => {
    if (!selectedAccountData) return

    const message = `Account Details:\n
Account Holder Name: ${selectedAccountData.holder_name}
Account Number: ${selectedAccountData.account_number}
Bank: ${selectedAccountData.bank || 'Not provided'}
Branch: ${selectedAccountData.branch || 'Not provided'}
UPI ID: ${selectedAccountData.upi_id || 'Not provided'}
IFSC Code: ${selectedAccountData.ifsc_code || 'Not provided'}`

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Account Details</DialogTitle>
          <DialogDescription>
            Select an account to share its details via WhatsApp
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-4">
          <Select
            value={selectedAccount}
            onValueChange={handleAccountSelect}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {bankAccounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isLoadingAccounts ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="ml-2">Loading accounts...</span>
            </div>
          ) : isLoadingAccount ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="ml-2">Loading account details...</span>
            </div>
          ) : selectedAccountData ? (
            <div className="space-y-2">
              <h3 className="font-medium">Account Details:</h3>
              <div className="grid gap-2">
                <div className="flex justify-between">
                  <span>Account Holder:</span>
                  <span>{selectedAccountData.holder_name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Account Number:</span>
                  <span>{selectedAccountData.account_number}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bank:</span>
                  <span>{selectedAccountData.bank || 'Not provided'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Branch:</span>
                  <span>{selectedAccountData.branch || 'Not provided'}</span>
                </div>
                <div className="flex justify-between">
                  <span>UPI ID:</span>
                  <span>{selectedAccountData.upi_id || 'Not provided'}</span>
                </div>
                <div className="flex justify-between">
                  <span>IFSC Code:</span>
                  <span>{selectedAccountData.ifsc_code || 'Not provided'}</span>
                </div>
              </div>
              <Button 
                className="w-full mt-4" 
                onClick={handleShare}
                disabled={!selectedAccountData}
              >
                Share on WhatsApp
              </Button>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
} 