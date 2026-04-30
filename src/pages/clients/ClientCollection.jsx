"use client";

import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Search,
  Loader2,
  AlertCircle,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useInfiniteQuery } from "@tanstack/react-query";
import { clientList } from "@/services/api";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import { useDebounce } from "@/hooks/useDebounce";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { Card, CardContent } from "@/components/ui/card";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import ClientCreditModal from "@/components/modals/ClientCreditModal";

import toast from "react-hot-toast";

export default function ClientCollection({ type = "customer" }) {
  const navigate = useNavigate();
  const { storeId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get("searchClient") || "";
  const [searchTerm, setSearchTerm] = useState(initialSearch || "");
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const LIMIT = 50;

  const [selectedClient, setSelectedClient] = useState(null);

  // Debounce search term to prevent excessive API calls
  const debouncedSearchTerm = useDebounce(
    searchTerm || searchParams.get("searchClient") || "",
    500
  );

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/login?redirect=/clients/" + storeId + "/collections")
      return
    }
  }, [navigate, storeId])
  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder*="Search Clients"]',
    shortcut: "/",
    enabled: true,
  });

  // Use keyboard navigation
  const { selectedIndex } = useKeyboardNavigation({
    selector: ".client-row",
    onNavigate: (element) => {
      const clientId = element.dataset.clientId;
      if (clientId) {
        handleViewClient(clientId);
      }
    },
    enabled: true,
  });

  const hasReadPermission = useHasPermission(storeId, "party.read");
  const hasUpdatePermission = useHasPermission(storeId, "party.update");

  // Set up infinite query
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey: [
      "stores",
      storeId,
      "clients",
      type,
      "infinite",
      debouncedSearchTerm,
    ],
    queryFn: ({ pageParam = 0 }) =>
      clientList(storeId, {
        search: debouncedSearchTerm,
        offset: pageParam,
        limit: LIMIT,
        type: type,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const clients = Array.isArray(lastPage)
        ? lastPage
        : lastPage.clients || [];
      if (clients.length < LIMIT) {
        return undefined;
      }
      return allPages.length * LIMIT;
    },
    enabled: hasReadPermission && !!storeId,
  });

  // Set up intersection observer for infinite scrolling
  const [loadMoreRef, isLoadMoreVisible] = useIntersectionObserver({
    threshold: 0.1,
    rootMargin: "100px",
  });

  // Fetch next page when the load more element is visible
  useEffect(() => {
    if (isLoadMoreVisible && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [isLoadMoreVisible, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Flatten the pages data
  const clients =
    data?.pages.flatMap((page) =>
      Array.isArray(page) ? page : page.clients || []
    ) || [];

  const handleViewClient = (clientId) => {
    if (type === "customer") {
      navigate(
        `/stores/${storeId}/clients/${clientId}?searchClient=${searchTerm}&from=collections`
      );
    } else if (type === "supplier") {
      navigate(
        `/stores/${storeId}/parties/${clientId}?searchClient=${searchTerm}&from=collections`
      );
    } else {
      navigate(
        `/stores/${storeId}/storesList/${clientId}?searchClient=${searchTerm}&from=collections`
      );
    }
  };

  const handleCredit = (clientId, clientName) => {
    setSelectedClient({id: clientId, name: clientName});
    setIsCreditModalOpen(true);
  };

 

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Client Access Restricted"
        message="You don't have permission to view client information. Please contact your administrator if you believe this is an error."
      />
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">
          {type === "store"
            ? "Stores Collection"
            : type === "customer"
            ? "Customers Collection"
            : "Parties Collection"}
        </h1>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search Clients... (Press / or space to search)"
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setSearchTerm("");
            // remove the searchClient from params
            searchParams.delete("searchClient");
            setSearchParams(searchParams);
          }}
          className="mx-auto border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
          disabled={!searchTerm}
        >
          Clear Filters
        </Button>
      </div>

      {isLoading && !isFetchingNextPage ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading clients...</span>
        </div>
      ) : isError ? (
        <div className="p-4 border border-destructive/50 bg-destructive/10 rounded-md text-destructive">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span>
              Error loading clients: {error?.message || "Unknown error"}
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Desktop Table View */}
          <div className="hidden md:block rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.length > 0 ? (
                  clients.map((client, index) => (
                    <TableRow
                      key={client.id}
                      className={`client-row cursor-pointer ${
                        selectedIndex === index ? "bg-slate-100" : ""
                      }`}
                      onClick={() => handleViewClient(client.id)}
                      data-client-id={client.id}
                    >
                      <TableCell className="font-medium">
                        {client.name}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCredit(client.id, client.name);
                            }}
                          >
                            <Plus className="h-3.5 w-3.5 mr-1" />
                            Credit
                          </Button>
                          
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-center py-6 text-muted-foreground"
                    >
                      {debouncedSearchTerm
                        ? "No clients match your search"
                        : "No clients found"}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-2">
            {clients.length > 0 ? (
              clients.map((client) => (
                <Card
                  key={client.id}
                  className={`client-row cursor-pointer hover:bg-slate-50 transition-colors `}
                  onClick={() => handleViewClient(client.id)}
                  data-client-id={client.id}
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{client.name}</h3>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCredit(client.id, client.name);
                          }}
                        >
                          <Plus className="h-3.5 w-3.5 mr-1" />
                          Credit
                        </Button>
                       
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                {debouncedSearchTerm
                  ? "No clients match your search"
                  : "No clients found"}
              </div>
            )}
          </div>

          {(hasNextPage || isFetchingNextPage) && (
            <div ref={loadMoreRef} className="w-full py-4 flex justify-center">
              {isFetchingNextPage ? (
                <div className="flex items-center">
                  <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
                  <span>Loading more...</span>
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">
                  Scroll to load more
                </span>
              )}
            </div>
          )}
        </div>
      )}
      <ClientCreditModal
        clientId={selectedClient?.id}
        clientName={selectedClient?.name}
        open={isCreditModalOpen}
        onOpenChange={setIsCreditModalOpen}
      />
    </div>
  );
}