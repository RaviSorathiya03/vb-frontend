"use client";

import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ClientOverview from "@/components/clients/ClientOverview";
import ClientTransactions from "@/components/clients/ClientTransactions";
import ClientOrders from "@/components/clients/ClientOrders";
import ManageSecondaryNumbers from "@/components/clients/ManageSecondaryNumbers";
import { clientById, deleteClient, updatePartyAppAllow } from "@/services/api";
import { Switch } from "@/components/ui/switch";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import ClientModal from "@/components/modals/AddClientModal";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ClientDetailsPage({ type = "customer" }) {
  const { clientId, storeId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [clientBills, setClientBills] = useState([]);
  const [activeTab, setActiveTab] = useState(
    initialTab === "orders" ? "orders" : "transactions"
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [accountData, setAccountData] = useState(null);
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [isDebitModalOpen, setIsDebitModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const searchClient = searchParams.get("searchClient");
  const navigate = useNavigate();
  const tabParam = searchParams.get("tab");

  useEffect(() => {
    setActiveTab(tabParam === "orders" ? "orders" : "transactions");
  }, [tabParam]);

  // Check permissions
  const hasUpdatePermission = useHasPermission(storeId, "party.update");
  const hasReadPermission = useHasPermission(storeId, "party.read");
  const hasDeletePermission = useHasPermission(storeId, "party.delete");

  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["store", storeId, "client", clientId],
    queryFn: () => clientById(clientId),
    onSuccess: (data) => {
      const bills = data.bills || [];
      setClientBills(bills);
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to fetch client data");
    },
    enabled: hasReadPermission,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteClient(id),
    onSuccess: () => {
      setIsDeleteDialogOpen(false);
      if (type === "customer") {
        navigate(`/stores/${storeId}/clients`);
      } else if (type === "supplier") {
        navigate(`/stores/${storeId}/parties`);
      }
      queryClient.invalidateQueries({
        queryKey: ["stores", storeId, "clients"],
      });
    },
    onError: (error) => {
      if (error?.code === "foreign_key_violation") {
        toast.error("Client is used in other places");
      } else {
        toast.error(error?.message || "Failed to delete client");
      }
    },
  });

  const appAllowMutation = useMutation({
    mutationFn: (allow) => updatePartyAppAllow(clientId, { app_allow: allow }),
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["store", storeId, "client", clientId] });
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to update app access");
    },
  });

  const handleAppAllowToggle = (checked) => {
    appAllowMutation.mutate(checked);
  };
  const handleBack = () => {
    if (searchParams.get("from") === "collections") {
      navigate(`/stores/${storeId}/collections?searchClient=${searchClient}`);
    }
    else {


      if (type === "customer") {
        if (searchClient !== null && searchClient !== "") {
          navigate(`/stores/${storeId}/clients?searchClient=${searchClient}`);
        } else {
          navigate(`/stores/${storeId}/clients`);
        }
      } else if (type === "supplier") {
        if (searchClient !== null && searchClient !== "") {
          navigate(`/stores/${storeId}/parties?searchClient=${searchClient}`);
        } else {
          navigate(`/stores/${storeId}/parties`);
        }
      } else {
        navigate(-1);
      }
    }
  };

  const handleEditClient = () => {
    setSelectedClient(data);
    setIsModalOpen(true);
  };

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set("tab", nextTab);
    setSearchParams(nextSearchParams, { replace: true });
  };

  // Combine all keyboard shortcuts into a single hook
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "backspace",
        action: handleBack,
      },
      {
        key: "ctrl+e",
        action: handleEditClient,
        requirePermission: true,
        hasPermission: hasUpdatePermission,
      },
      {
        key: "meta+e",
        action: handleEditClient,
        requirePermission: true,
        hasPermission: hasUpdatePermission,
      },
      { key: "ctrl+s", action: () => setIsShareModalOpen(true) },
      { key: "meta+s", action: () => setIsShareModalOpen(true) },
      { key: "ctrl+c", action: () => setIsCreditModalOpen(true) },
      { key: "meta+c", action: () => setIsCreditModalOpen(true) },
      {
        key: "ctrl+d",
        action: () => hasDeletePermission && setIsDeleteDialogOpen(true),
      },
      {
        key: "meta+d",
        action: () => hasDeletePermission && setIsDeleteDialogOpen(true),
      },
    ],
    enabled: true,
  });
  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Client Access Restricted"
        message="You don't have permission to view this client. Please contact your administrator if you believe this is an error."
      />
    );
  }
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Loading...</p>
      </div>
    );
  }
  if (isError) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Error: {error.message}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Client not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between mb-2">
        <div className="flex items-center">
          <Button
            variant="outline"
            size="icon"
            className="mr-4"
            onClick={handleBack}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold ml-10 md:ml-0">{data?.name}</h1>
            <div className="flex items-center gap-2 mt-1 md:ml-0 ml-10">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                App Access:
                {data?.app_allow ? (
                  <span className="text-green-600 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Enabled
                  </span>
                ) : (
                  <span className="text-slate-400 flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3" /> Disabled
                  </span>
                )}
              </span>
              {hasUpdatePermission && (
                <Switch
                  checked={data?.app_allow || false}
                  onCheckedChange={handleAppAllowToggle}
                  disabled={appAllowMutation.isPending}
                  className="scale-75 origin-left"
                />
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {hasUpdatePermission && (
            <ManageSecondaryNumbers client={data} />
          )}
          {hasUpdatePermission && (
            <Button onClick={handleEditClient} className="w-full sm:w-auto">
              <Edit className="mr-2 h-4 w-4" />{" "}
              {type === "customer" ? (
                <span>
                  <u>E</u>dit Customer
                </span>
              ) : (
                <span>
                  <u>E</u>dit Party
                </span>
              )}
            </Button>
          )}
          {hasDeletePermission && (
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(true)}
              disabled={deleteMutation.isLoading}
              className="flex-1 text-red-500 hover:text-red-600 hover:bg-red-50"
            >
              <Trash2 className="mr-2 h-4 w-4" />{" "}
              <span>
                <u>D</u>elete
              </span>
            </Button>
          )}
        </div>
      </div>

      <ClientOverview
        client={data}
        clientBills={clientBills}
        onTabChange={setActiveTab}
        isShareModalOpen={isShareModalOpen}
        setIsShareModalOpen={setIsShareModalOpen}
        selectedAccount={selectedAccount}
        setSelectedAccount={setSelectedAccount}
        accountData={accountData}
        setAccountData={setAccountData}
      />

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <ClientTransactions
            client={data}
            isCreditModalOpen={isCreditModalOpen}
            setIsCreditModalOpen={setIsCreditModalOpen}
            isDebitModalOpen={isDebitModalOpen}
            setIsDebitModalOpen={setIsDebitModalOpen}
            clientName={data?.name}
            clientPhone={data?.phone_number}
          />
        </TabsContent>
        <TabsContent value="orders">
          <ClientOrders clientId={clientId} />
        </TabsContent>
      </Tabs>
      {/* <ClientBills clientBills={clientBills} /> */}

      <ClientModal
        client={selectedClient}
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={() => {
          refetch();
        }}
        type={type}
      />
      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${data.name}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="destructive"
        onConfirm={() => deleteMutation.mutate(clientId)}
        isLoading={deleteMutation.isLoading}
      />
    </div>
  );
}
