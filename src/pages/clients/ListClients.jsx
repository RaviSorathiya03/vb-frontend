"use client";

import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Search,
  Loader2,
  Plus,
  AlertCircle,
  Phone,
  MapPin,
  Percent,
  Wallet,
  Download,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useInfiniteQuery } from "@tanstack/react-query";
import { clientList, getPartyCsvList } from "@/services/api";
import ClientModal from "@/components/modals/AddClientModal";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import { useDebounce } from "@/hooks/useDebounce";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { Card, CardContent } from "@/components/ui/card";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import toast from "react-hot-toast";

export default function ClientsPage({ type = "customer" }) {
  const navigate = useNavigate();
  const { storeId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get("searchClient") || "";
  const [searchTerm, setSearchTerm] = useState(initialSearch || "");
  const [priorityFilter, setPriorityFilter] = useState("all"); // New state for priority filter
  const isModalOpen = searchParams.get("openModal") === "true";
  const [isDownloading, setIsDownloading] = useState(false);
  const LIMIT = 50;

  const setIsModalOpen = (open) => {
    setSearchParams({ openModal: open });
  };
  const [selectedClient, setSelectedClient] = useState(null);

  // Debounce search term to prevent excessive API calls
  const debouncedSearchTerm = useDebounce(
    searchTerm || searchParams.get("searchClient") || "",
    500
  );

  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder*="Search Clients"]',
    shortcut: "/",
    enabled: true,
  });

  // // Use keyboard navigation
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
  const hasCreatePermission = useHasPermission(storeId, "party.create");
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
      priorityFilter, // Add priorityFilter to queryKey
    ],
    queryFn: ({ pageParam = 0 }) =>
      clientList(storeId, {
        search: debouncedSearchTerm,
        offset: pageParam,
        limit: LIMIT,
        type: type,
        priority_type: priorityFilter === "all" ? undefined : priorityFilter, // Pass priority_type to API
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
    enabled: hasReadPermission,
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

  // Calculate total balance
  const totalBalance = clients.reduce((sum, client) => {
    return sum + (client.balance || 0);
  }, 0);
  const handleViewClient = (clientId) => {
    if (type === "customer") {
      navigate(
        `/stores/${storeId}/clients/${clientId}?searchClient=${searchTerm}`
      );
    } else if (type === "supplier") {
      navigate(
        `/stores/${storeId}/parties/${clientId}?searchClient=${searchTerm}`
      );
    } else {
      navigate(
        `/stores/${storeId}/storesList/${clientId}?searchClient=${searchTerm}`
      );
    }
  };

  const handleAddClient = () => {
    setSelectedClient(null);
    setIsModalOpen(true);
  };

  // Function to download CSV
  const handleDownloadCSV = async () => {
    try {
      setIsDownloading(true);
      console.log("download csv");
      const response = await getPartyCsvList(storeId, {
        party_type: type,
      });

      // Check if response has data
      if (!response) {
        throw new Error("No CSV data received from server");
      }

      // Create a blob from the CSV data
      const blob = new Blob([response], { type: "text/csv" });

      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      // Set filename based on type
      const filename =
        type === "customer"
          ? `customers-${new Date().toLocaleDateString("en-GB")}.csv`
          : `parties-${new Date().toLocaleDateString("en-GB")}.csv`;
      link.download = filename;

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      console.log("CSV downloaded successfully");
    } catch (error) {
      console.error("Error downloading CSV:", error);
      toast.error("Failed to download CSV");
    } finally {
      setIsDownloading(false);
    }
  };

  // Add keyboard shortcut for opening Add Client modal
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+a",
        action: handleAddClient,
        requirePermission: true,
        hasPermission: hasCreatePermission,
      },
      {
        key: "meta+a",
        action: handleAddClient,
        requirePermission: true,
        hasPermission: hasCreatePermission,
      },
    ],
    enabled: true,
  });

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
            ? "Stores"
            : type === "customer"
              ? "Customers"
              : "Parties"}
        </h1>

        {hasCreatePermission && type !== "store" && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              disabled={isDownloading}
              onClick={handleDownloadCSV}
            >
              {isDownloading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-green-500" />
              ) : (
                <Download className="mr-2 h-4 w-4 text-green-500" />
              )}
              <span>{isDownloading ? "Downloading..." : "Download CSV"}</span>
            </Button>
            <Button onClick={handleAddClient} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />{" "}
              {type === "customer" ? (
                <span>
                  <u>A</u>dd Customer
                </span>
              ) : (
                <span>
                  <u>A</u>dd Party
                </span>
              )}
            </Button>
          </div>
        )}
        {type === "store" && (
          <Button className="w-full sm:w-auto" onClick={() => {
            navigate(`/stores/${storeId}/collections`);
          }}>
            <Plus className="mr-2 h-4 w-4" />{" "}
            <span>Collections</span>
          </Button>
        )}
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

        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="a">A - High</SelectItem>
            <SelectItem value="b">B - Medium</SelectItem>
            <SelectItem value="c">C - Low</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          onClick={() => {
            setSearchTerm("");
            setPriorityFilter("all");
            // remove the searchClient from params
            searchParams.delete("searchClient");
            setSearchParams(searchParams);
          }}
          className="mx-auto border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
          disabled={!searchTerm && priorityFilter === "all"}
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
                  <TableHead>Phone Number</TableHead>
                  <TableHead>Address</TableHead>
                  {/* <TableHead>Discount</TableHead> */}
                  <TableHead>Priority</TableHead>
                  <TableHead>Due Status</TableHead>
                  <TableHead>Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.length > 0 ? (
                  clients.map((client, index) => (
                    <TableRow
                      key={client.id}
                      className={`client-row cursor-pointer hover:bg-blue-200 hover:border-blue-200 ${selectedIndex === index ? "bg-slate-100" : ""
                        }`}
                      onClick={() => handleViewClient(client.id)}
                      data-client-id={client.id}
                    >
                      <TableCell className="font-medium">
                        {client.name}
                      </TableCell>
                      <TableCell>{client.phone_number || "-"}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {client.address || "-"}
                      </TableCell>
                      {/* <TableCell>{client.discount ? `${client.discount}%` : "0%"}</TableCell> */}
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${client.priority_type === "a"
                            ? "bg-red-100 text-red-700"
                            : client.priority_type === "b"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                            }`}
                        >
                          {client.priority_type?.toUpperCase() || "A"}
                        </span>
                      </TableCell>
                      <TableCell className={`${(client.pending_amount || 0) > 0 ? "text-red-500 font-medium" : "text-green-500 font-medium"}`}>
                        {(client.pending_amount || 0) > 0 ? (
                          <>
                            <span className="flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              Overdue
                            </span>
                          </>
                        ) : (
                          "Clear"
                        )}
                      </TableCell>
                      <TableCell
                        className={`${(client.balance || 0) <= 0
                          ? "text-red-500"
                          : "text-green-500"
                          }`}
                      >
                        {/* want to formate in indian rupees ₹ */}₹
                        {client.balance.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={hasUpdatePermission ? 6 : 5}
                      className="text-center py-6 text-muted-foreground"
                    >
                      {debouncedSearchTerm
                        ? "No clients match your search"
                        : "No clients found"}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
              {clients.length > 0 && (
                <TableBody>
                  <TableRow className="bg-muted/50 font-semibold">
                    <TableCell colSpan={4} className="text-right font-bold">
                      Total Balance:
                    </TableCell>
                    <TableCell
                      className={`font-bold ${totalBalance <= 0 ? "text-red-500" : "text-green-500"
                        }`}
                    >
                      ₹
                      {totalBalance.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                  </TableRow>
                </TableBody>
              )}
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
                        <div className="space-y-1 mt-2">
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Phone className="h-4 w-4 mr-2" />
                            {client.phone_number || "-"}
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4 mr-2" />
                            <span className="line-clamp-1">
                              {client.address || "-"}
                            </span>
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Percent className="h-4 w-4 mr-2" />
                            {client.discount ? `${client.discount}%` : "0%"}
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Star className="h-4 w-4 mr-2" />
                            Priority: <span
                              className={`ml-1 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-semibold ${client.priority_type === "a"
                                ? "bg-red-100 text-red-700"
                                : client.priority_type === "b"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-green-100 text-green-700"
                                }`}
                            >
                              {client.priority_type?.toUpperCase() || "A"}
                            </span>
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <AlertCircle className={`h-4 w-4 mr-2 ${(client.pending_amount || 0) > 0 ? "text-red-500" : "text-green-500"}`} />
                            Due Status: <span className={`ml-1 font-medium ${(client.pending_amount || 0) > 0 ? "text-red-500" : "text-green-500"}`}>
                              {(client.pending_amount || 0) > 0 ? "Overdue" : "Clear"}
                            </span>
                          </div>
                          <div className="flex items-center text-sm">
                            <Wallet className="h-4 w-4 mr-2" />
                            <span
                              className={`${
                                // want to formate in indian rupees ₹
                                (client.balance || 0) <= 0
                                  ? "text-red-500"
                                  : "text-green-500"
                                }`}
                            >
                              {/* want to formate in indian rupees ₹ */}₹
                              {client.balance.toLocaleString("en-IN", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                        </div>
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
            {clients.length > 0 && (
              <Card className="bg-muted/50 border-2">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Wallet className="h-5 w-5 mr-2" />
                      <span className="font-bold text-lg">Total Balance:</span>
                    </div>
                    <span
                      className={`font-bold text-lg ${totalBalance <= 0 ? "text-red-500" : "text-green-500"
                        }`}
                    >
                      ₹
                      {totalBalance.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </CardContent>
              </Card>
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

      {/* Client Modal for Add/Edit */}
      <ClientModal
        client={selectedClient}
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={() => refetch()}
        type={type}
      />
    </div>
  );
}
