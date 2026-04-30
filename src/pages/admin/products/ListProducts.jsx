"use client";

import { useState, useEffect, useRef } from "react";
import {
  Search,
  Loader2,
  AlertCircle,
  Plus,
  Filter,
  Grid3X3,
  List,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { productList, productCategoryList } from "@/services/api";
import AddProductModal from "@/components/modals/AddProductModal";
import ProductCard from "@/components/products/ProductCard";
import { useDebounce } from "@/hooks/useDebounce";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { cn } from "@/lib/utils";
import { NoPermission } from "@/components/ui/no-permission";
import { useHasPermission } from "@/context/PermissionsContext";
import { ComboBox } from "@/components/ui/combobox";

export default function ProductsList({admin=false}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const isModalOpen = searchParams.get("openModal") === "true";
  const setIsModalOpen = (open) => {
    setSearchParams({ openModal: open });
  };
  const { storeId } = useParams();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || ""
  );
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"
  const hasCreatePermission = useHasPermission(storeId, "product.create");
  const hasReadPermission = useHasPermission(storeId, "product.read");

  // Use keyboard navigation
  const { selectedIndex } = useKeyboardNavigation({
    selector: ".product-card",
    onNavigate: (element) => {
      const productId = element.dataset.productId;
      if (productId) {
        navigate(`${productId}?category=${selectedCategory}`);
      }
    },
    enabled: true,
  });

  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder*="Search products"]',
    shortcut: "/",
    enabled: true,
  });

  // Add keyboard shortcut for opening add product modal
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+a",
        action: () => {
          setSelectedProduct(null);
          setIsModalOpen(true);
        },
      },
      {
        key: "meta+a",
        action: () => {
          setSelectedProduct(null);
          setIsModalOpen(true);
        },
      },
    ],
    enabled: true,
  });

  // Debounce search term to prevent excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const navigate = useNavigate();

  // Number of items to fetch per request
  const LIMIT = 100;

  // Create a ref for the load more trigger element
  const loadMoreRef = useRef(null);

  // Fetch categories for the dropdown
  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: productCategoryList,
  });

  // Set up infinite query with category filter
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
    queryKey: ["products", "infinite", debouncedSearchTerm, selectedCategory],
    queryFn: ({ pageParam = 0 }) => {
      // Pass parameters directly as an object
     
      const params={};
      if(!admin){
        params.store_id=storeId;
        params.in_stock=true;
        
      }
      return productList({
        search: debouncedSearchTerm,
        offset: pageParam,
        limit: LIMIT,
        category_id: selectedCategory || null,
        is_raw_product: false,
        ...params
      });
    },
    getNextPageParam: (lastPage, allPages) => {
      console.log("getNextPageParam called with:", {
        lastPage,
        allPagesLength: allPages.length,
      });

      // Handle different response formats
      const products = Array.isArray(lastPage)
        ? lastPage
        : lastPage?.data || lastPage?.products || [];

      // If we received fewer items than requested, there are no more pages
      if (!Array.isArray(products) || products.length < LIMIT) {
        console.log("No more pages to fetch");
        return undefined;
      }

      // Otherwise, return the next offset
      const nextOffset = allPages.length * LIMIT;
      console.log("Next offset will be:", nextOffset);
      return nextOffset;
    },
    initialPageParam: 0,
  });

  // Reset pagination when filters change
  useEffect(() => {
    if (data) {
      refetch();
    }
  }, [selectedCategory]);

  // Set up intersection observer for infinite scrolling
  useEffect(() => {
    if (!loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // If the load more element is visible and we're not already fetching
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          console.log("Load more element is visible, fetching next page");
          fetchNextPage();
        }
      },
      { threshold: 0.1, rootMargin: "100px" }
    );

    // Start observing the load more element
    observer.observe(loadMoreRef.current);
    console.log("Intersection observer set up");

    // Clean up
    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
        console.log("Intersection observer cleaned up");
      }
    };
  }, [loadMoreRef.current, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Flatten the pages data
  const products =
    data?.pages.flatMap((page) => {
      // Handle different response formats
      if (Array.isArray(page)) {
        return page;
      } else if (page.data && Array.isArray(page.data)) {
        return page.data;
      } else if (page.products && Array.isArray(page.products)) {
        return page.products;
      }
      return [];
    }) || [];

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    searchParams.delete("category");
    setSearchParams(searchParams);
  };

  const handleProductClick = (product) => {
    navigate(`${product.id}?category=${selectedCategory}`);
  };

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Product Access Restricted"
        message="You don't have permission to view this product. Please contact your administrator if you believe this is an error."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold">Products</h2>
        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center border rounded-md">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="rounded-r-none"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="rounded-l-none"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          {hasCreatePermission && (
            <Button onClick={handleAddProduct}>
              <Plus className="h-4 w-4 mr-2" />
              <span>
                <u>A</u>dd Product
              </span>
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products... (Press / or space to search)"
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Category filter */}
        <div className="w-full sm:w-64">
          {isLoadingCategories ? (
            <div className="flex items-center space-x-2 h-10 px-3 border rounded-md">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Loading categories...
              </span>
            </div>
          ) : (
            <ComboBox
              options={[
                { value: "", label: "All Categories" },
                ...categories.map((category) => ({
                  value: category.id.toString(),
                  label: category.name,
                })),
              ]}
              value={selectedCategory}
              onValueChange={handleCategoryChange}
              placeholder="Filter by category"
              searchPlaceholder="Search categories..."
              emptyText="No categories found."
            />
          )}
        </div>

        {/* Clear filters button */}
        <Button
          variant="outline"
          onClick={handleClearFilters}
          className="whitespace-nowrap border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
          disabled={!searchTerm && !selectedCategory}
        >
          Clear Filters
        </Button>
      </div>

      {isLoading && !isFetchingNextPage ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading products...</span>
        </div>
      ) : isError ? (
        <div className="p-4 border border-destructive/50 bg-destructive/10 rounded-md text-destructive">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span>
              Error loading products: {error?.message || "Unknown error"}
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Products Grid/List */}
          <div
            className={cn(
              "grid gap-3",
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-6"
                : "grid-cols-1"
            )}
          >
            {products.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                  {debouncedSearchTerm || selectedCategory
                    ? "No products match your search criteria"
                    : "No products found"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {hasCreatePermission
                    ? "Get started by adding your first product"
                    : "Contact your administrator to add products"}
                </p>
              </div>
            ) : (
              products.map((product, index) => (
                <div
                  key={product.id}
                  className={cn(
                    "product-card",
                    selectedIndex === index && "ring-2 ring-primary"
                  )}
                  data-product-id={product.id}
                >
                  <ProductCard
                    product={product}
                    onEdit={hasCreatePermission ? handleEditProduct : null}
                    isSelected={selectedIndex === index}
                    onClick={() => handleProductClick(product)}
                  />
                </div>
              ))
            )}
          </div>

          {/* Load more trigger element */}
          <div ref={loadMoreRef} className="w-full py-4 flex justify-center">
            {isFetchingNextPage ? (
              <div className="flex items-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
                <span>Loading more products...</span>
              </div>
            ) : hasNextPage ? (
              <span className="text-sm text-muted-foreground">
                Scroll to load more
              </span>
            ) : products.length > 0 ? (
              <span className="text-sm text-muted-foreground">
                No more products to load
              </span>
            ) : null}
          </div>
        </div>
      )}

      {/* Product Modal for Add/Edit */}
      <AddProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={() => refetch()}
      />
    </div>
  );
}
