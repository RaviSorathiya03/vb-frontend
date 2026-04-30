"use client";

import { useState, useEffect } from "react";
import {
  Search,
  AlertTriangle,
  Plus,
  Minus,
  Loader2,
  Filter,
  ScanLine,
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
import AdjustInventoryModal from "@/components/modals/AdjustInventoryModal";
import { useNavigate, useParams } from "react-router-dom";
import { ProductStockList, productCategoryList, getBarcodeById } from "@/services/api";
import { useInfiniteQuery, useQuery, useMutation } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/useDebounce";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import { Badge } from "@/components/ui/badge";
import { ComboBox } from "@/components/ui/combobox";
import { toast } from "react-hot-toast";

export default function InventoryPage() {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState(null);
  const [adjustMode, setAdjustMode] = useState("add"); // 'add' or 'deduct'
  const [categoryId, setCategoryId] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [barcodeInput, setBarcodeInput] = useState("");
  const hasReadPermission = useHasPermission(storeId, "inventory.read");
  const hasUpdatePermission = useHasPermission(storeId, "inventory.update");

  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder*="Search inventory"]',
    shortcut: "/",
    enabled: true,
  });

  // Debounce search
  //  term to prevent excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Fetch categories for the filter dropdown
  const { data: categories = [], isLoading: isCategoriesLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: productCategoryList,
  });

  console.log("Categories:", typeFilter);
  // Use infinite query for inventory with pagination
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: [
      "stores",
      storeId,
      "inventory",
      debouncedSearchTerm,
      categoryId,
      typeFilter,
    ],
    queryFn: ({ pageParam = 0 }) =>
      ProductStockList(storeId, {
        search: debouncedSearchTerm,
        category_id: categoryId || undefined,
        offset: pageParam,
        limit: 100,
        is_raw_product: typeFilter === "all" ? null : typeFilter === "true",
      }),
    getNextPageParam: (lastPage, allPages) => {
      // If we received fewer items than requested, there are no more pages
      const items = Array.isArray(lastPage)
        ? lastPage
        : lastPage?.data || lastPage?.items || [];
      if (!Array.isArray(items) || items.length < 20) {
        return undefined;
      }
      // Otherwise, return the next offset
      return allPages.length * 100;
    },
    enabled: hasReadPermission,
  });

  // Setup intersection observer for infinite scrolling
  const [loadMoreRef, setLoadMoreRef] = useState(null);

  useEffect(() => {
    if (!loadMoreRef) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // If the load more element is visible and we're not already fetching
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1, rootMargin: "100px" }
    );

    // Start observing the load more element
    observer.observe(loadMoreRef);

    // Clean up
    return () => {
      if (loadMoreRef) {
        observer.unobserve(loadMoreRef);
      }
    };
  }, [loadMoreRef, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Flatten the pages data
  const inventory =
    data?.pages.flatMap((page) => {
      // Handle different response formats
      if (Array.isArray(page)) {
        return page;
      } else if (page.data && Array.isArray(page.data)) {
        return page.data;
      } else if (page.items && Array.isArray(page.items)) {
        return page.items;
      }
      return [];
    }) || [];

  // Filter inventory based on search term (client-side filtering as backup)
  const filteredInventory = inventory || [];

  const handleAdjustInventory = (item, mode, e) => {
    // Prevent row click navigation when clicking on action buttons
    e.stopPropagation();
    setSelectedInventory(item);
    setAdjustMode(mode);
    setIsAdjustModalOpen(true);
  };

  // Handle category filter change
  const handleCategoryChange = (value) => {
    setCategoryId(value);
  };

  const handleTypeFilterChange = (value) => {
    setTypeFilter(value);
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearchTerm("");
    setCategoryId("");
  };

  const { selectedIndex } = useKeyboardNavigation({
    selector: ".inventory-row",
    onNavigate: (element) => {
      const inventoryId = element.dataset.inventoryId;
      if (inventoryId) {
        navigate(`/stores/${storeId}/inventory/${inventoryId}`);
      }
    },
    enabled: true,
  });

  // Barcode scan mutation
  const barcodeMutation = useMutation({
    mutationFn: (barcodeId) => getBarcodeById(storeId, barcodeId.padStart(6, "0")),
    onSuccess: (data) => {
      const productId = data?.product?.id || data?.product_id;
      if (productId) {
        navigate(`/stores/${storeId}/inventory/stock-count/${productId}`);
        setBarcodeInput(""); // Clear input after successful navigation
      } else {
        toast.error("Product ID not found in barcode response");
      }
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || error?.message || "Failed to fetch barcode");
      setBarcodeInput(""); // Clear input on error
    },
  });

  // Handle barcode input Enter key
  const handleBarcodeKeyPress = (e) => {
    if (e.key === "Enter" && barcodeInput.trim()) {
      e.preventDefault();
      barcodeMutation.mutate(barcodeInput.trim());
    }
  };

  // Check if any filters are active
  const hasActiveFilters = debouncedSearchTerm || categoryId;

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Inventory Access Restricted"
        message="You don't have permission to view this inventory. Please contact your administrator if you believe this is an error."
      />
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold ml-10 md:ml-0">Inventory</h1>
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <div className="relative w-full md:w-64">
            <ScanLine className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Stock Count"
              className="pl-8"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              onKeyDown={handleBarcodeKeyPress}
              disabled={barcodeMutation.isPending}
            />
            {barcodeMutation.isPending && (
              <Loader2 className="absolute right-2.5 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>
        </div>
      </div>

      {/* Barcode Scanner Input */}


      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search inventory... (Press / or space to search)"
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="w-full md:w-64">
          <Select value={typeFilter} onValueChange={handleTypeFilterChange}>
            <SelectTrigger className="w-full">
              <div className="flex items-center">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by category" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Product</SelectItem>
              <SelectItem value="true">Row Product</SelectItem>
              <SelectItem value="false">Finished Product</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category Filter */}
        <div className="w-full md:w-64">
          <ComboBox
            options={[
              { value: "", label: "All Categories" },
              ...categories.map((category) => ({
                value: category.id.toString(),
                label: category.name,
              })),
            ]}
            value={categoryId}
            onValueChange={handleCategoryChange}
            placeholder="Filter by category"
            searchPlaceholder="Search categories..."
            emptyText="No categories found."
            disabled={isCategoriesLoading}
          />
        </div>

        {/* Clear Filters Button - Only show when filters are active */}
        <Button
          variant="outline"
          onClick={handleClearFilters}
          className="border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
          disabled={!hasActiveFilters}
        >
          Clear Filters
        </Button>
      </div>

      {isLoading && !isFetchingNextPage ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading inventory...</span>
        </div>
      ) : isError ? (
        <div className="p-4 border border-destructive/50 bg-destructive/10 rounded-md text-destructive">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            <span>
              Error loading inventory: {error?.message || "Unknown error"}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Total Stock</TableHead>
                <TableHead>Total Booked</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>In Stock</TableHead>
                <TableHead>Booked</TableHead>
                {hasUpdatePermission && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.length > 0 ? (
                filteredInventory.map((item, index) => (
                  <TableRow
                    key={item.id}
                    onClick={() =>
                      navigate(`/stores/${storeId}/inventory/${item.id}`)
                    }
                    className={`cursor-pointer inventory-row hover:bg-muted hover:bg-blue-200 hover:border-blue-200 ${selectedIndex === index ? "bg-slate-100" : ""
                      }`}
                    data-inventory-id={item.id}
                  >
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.code}</TableCell>
                    <TableCell>{item.category?.name}</TableCell>
                    <TableCell>{item.location}</TableCell>
                    <TableCell>{item.total_stock}</TableCell>
                    <TableCell>{item.total_booked || 0}</TableCell>
                    {item.is_raw_product ? (
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className="bg-red-50 text-red-700"
                        >
                          Raw
                        </Badge>{" "}
                      </TableCell>
                    ) : (
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className="bg-blue-50 text-primary"
                        >
                          Finished
                        </Badge>{" "}
                      </TableCell>
                    )}
                    <TableCell
                      className={
                        item.stock < item.min_stock ? "text-red-500" : ""
                      }
                    >
                      {item.stock || 0}
                    </TableCell>
                    <TableCell className="text-amber-600 font-medium">
                      {item.booked || 0}
                    </TableCell>
                    {hasUpdatePermission && (
                      <TableCell>
                        <div className="flex gap-2">
                          <div
                            variant="ghost"
                            size="icon"
                            className="border-1 border-primary p-1 rounded-md"
                            onClick={(e) =>
                              handleAdjustInventory(item, "add", e)
                            }
                          >
                            <Plus className="h-4 w-4" />
                          </div>
                          <div
                            variant="ghost"
                            size="icon"
                            className="border-1 border-primary p-1 rounded-md"
                            onClick={(e) =>
                              handleAdjustInventory(item, "deduct", e)
                            }
                          >
                            <Minus className="h-4 w-4" />
                          </div>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-6 text-muted-foreground"
                  >
                    {hasActiveFilters
                      ? "No inventory items match your filters"
                      : "No inventory items found"}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {/* Load more trigger element */}
          <div ref={setLoadMoreRef} className="w-full py-4 flex justify-center">
            {isFetchingNextPage ? (
              <div className="flex items-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
                <span>Loading more items...</span>
              </div>
            ) : hasNextPage ? (
              <span className="text-sm text-muted-foreground">
                Scroll to load more
              </span>
            ) : filteredInventory.length > 0 ? (
              <span className="text-sm text-muted-foreground">
                No more items to load
              </span>
            ) : null}
          </div>
        </div>
      )}

      {/* Adjust Inventory Modal */}
      <AdjustInventoryModal
        isOpen={isAdjustModalOpen}
        onOpenChange={setIsAdjustModalOpen}
        inventoryItem={selectedInventory}
        mode={adjustMode}
      />
    </div>
  );
}
