"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CreditCard,
  Loader2,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Building2,
  Plus,
  IndianRupee,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import AddAccountModal from "@/components/modals/AddAccountModal";
import CreditMoneyModal from "@/components/modals/CreditMoneyModal";
import DebitMoneyModal from "@/components/modals/DebitMoneyModal";
import { listBankAccount } from "@/services/api";
import {
  useParams,
  useNavigate,
  Link,
  useSearchParams,
} from "react-router-dom";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useState } from "react";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";

export default function AccountsPage() {
  // Get storeId from React Router params
  const { storeId } = useParams();
  const navigate = useNavigate();
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [isDebitModalOpen, setIsDebitModalOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const isModalOpen = searchParams.get("openModal") === "true";
  const setIsModalOpen = (open) => {
    setSearchParams({ openModal: open });
  };

  const hasCreatePermission = useHasPermission(storeId, "store.account");
  // Add keyboard shortcuts for credit and debit modals
  useKeyboardShortcut({
    shortcuts: [
      { key: "ctrl+c", action: () => setIsCreditModalOpen(true) },
      { key: "meta+c", action: () => setIsCreditModalOpen(true) },
      { key: "ctrl+d", action: () => setIsDebitModalOpen(true) },
      { key: "meta+d", action: () => setIsDebitModalOpen(true) },
      { key: "ctrl+a", action: () => setIsModalOpen(true) },
      { key: "meta+a", action: () => setIsModalOpen(true) },
      {
        key: "ctrl+i",
        action: () => navigate(`/stores/${storeId}/accounts/all-transactions`),
      },
      {
        key: "meta+i",
        action: () => navigate(`/stores/${storeId}/accounts/all-transactions`),
      },
    ],
    enabled: true,
  });

  const {
    data: bankAccounts = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["bankAccounts", storeId],
    queryFn: () => listBankAccount(storeId),
    select: (data) => {
      // Handle different response structures
      if (Array.isArray(data)) return data;
      if (data?.data && Array.isArray(data.data)) return data.data;
      if (data?.accounts && Array.isArray(data.accounts)) return data.accounts;
      return [];
    },
    enabled: !!storeId && hasCreatePermission,
  });

  // Navigate to account details page
  const handleAccountClick = (accountId) => {
    navigate(`${accountId}`);
  };

  if (!hasCreatePermission) {
    return (
      <NoPermission
        title="Account Access Restricted"
        message="You don't have permission to view this account. Please contact your administrator if you believe this is an error."
      />
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold ml-10 md:ml-0">Accounts</h1>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => navigate(`day-book`)}>
            <IndianRupee className="h-4 w-4" />
            <span>Day Book</span>
          </Button>
          <CreditMoneyModal
            openModal={isCreditModalOpen}
            onOpenChange={setIsCreditModalOpen}
          />
          <DebitMoneyModal
            openModal={isDebitModalOpen}
            onOpenChange={setIsDebitModalOpen}
          />
          <AddAccountModal
            openModal={isModalOpen}
            onOpenChange={setIsModalOpen}
          />
          <Link to={`/stores/${storeId}/accounts/all-transactions`}>
            <Button>
              <ArrowRight className="h-4 w-4" />
              <span>
                All Transact
                <span className="tracking-wide">
                  <u>i</u>
                </span>
                ons
              </span>
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : isError ? (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Error loading accounts: {error.message}
            <Button
              variant="link"
              onClick={() => refetch()}
              className="p-0 h-auto ml-2"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : bankAccounts.length === 0 ? (
        <div className="text-center py-12 border rounded-md bg-muted/20">
          <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <h3 className="text-lg font-medium mb-2">No accounts found</h3>
          <p className="text-muted-foreground mb-4">
            Add your first bank account to get started
          </p>
          <AddAccountModal />
        </div>
      ) : (
        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {bankAccounts.map((account) => (
            <Card
              key={account.account_id || account.id}
              className="group overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-white to-gray-50/50 hover:from-blue-50/30 hover:to-indigo-50/30"
              onClick={() =>
                handleAccountClick(account.account_id || account.id)
              }
            >
              <CardHeader className="bg-gradient-to-r  border-b p-2">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="text-base font-semibold text-gray-800 group-hover:text-blue-700 transition-colors">
                      {account.name}
                    </CardTitle>
                  </div>
                  <div className="flex items-center justify-center">
                    <Badge
                      variant="outline"
                      className={`text-xs font-medium border-0 ${
                        account.type === "saving"
                          ? "bg-gradient-to-r from-green-100 to-emerald-100 text-green-700"
                          : "bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700"
                      }`}
                    >
                      {account.type === "saving" ? "Savings" : "Current"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-2">
                {/* Balance Display */}
                <div className="mb-2">
                  <div className="flex items-center gap-2 mb-1">
                    {account.balance > 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Current Balance
                    </span>
                  </div>
                  <div
                    className={`text-xl font-bold ${
                      account.balance <= 0
                        ? "text-red-600 bg-red-50"
                        : "text-green-600 bg-green-50"
                    } px-2 py-1 rounded-lg inline-block`}
                  >
                    {account.balance.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                </div>

                {/* Account Details */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center p-1 rounded bg-gray-50 group-hover:bg-blue-50/50 transition-colors">
                    <span className="text-gray-600 font-medium">
                      Account Number:
                    </span>
                    <span className="font-mono font-semibold text-gray-800 bg-white px-2 py-1 rounded text-[10px]">
                      {account.account_number || "—"}
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-1 rounded bg-gray-50 group-hover:bg-blue-50/50 transition-colors">
                    <div className="flex items-center gap-1">
                      <Building2 className="h-3 w-3 text-gray-500" />
                      <span className="text-gray-600 font-medium">Bank:</span>
                    </div>
                    <span className="font-semibold text-gray-800">
                      {account.bank || "—"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
