"use client";

import { useState, useEffect, useRef } from "react";
import {
  Search,
  Barcode,
  Edit,
  Trash,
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
import { productList } from "@/services/api";
import AddProductModal from "@/components/modals/AddProductModal";
import { useDebounce } from "@/hooks/useDebounce";
import { toast } from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function ProductsList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Debounce search term to prevent excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Number of items to fetch per request
  const LIMIT = 100;

  // Create a ref for the load more trigger element
  const loadMoreRef = useRef(null);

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
    queryKey: ["products", "infinite", debouncedSearchTerm],
    queryFn: ({ pageParam = 0 }) => {
      console.log("Query function called with pageParam:", pageParam);
      // Pass parameters directly as an object
      return productList({
        search: debouncedSearchTerm,
        offset: pageParam,
        limit: LIMIT,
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

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold">Products</h2>
        <Button onClick={handleAddProduct}>
          <Plus className="mr-2 h-4 w-4" /> Add Product
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
        </div>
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
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Barcode</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Purchase Price</TableHead>
                <TableHead className="text-right">Selling Price</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center">
                    {debouncedSearchTerm
                      ? "No products match your search"
                      : "No products found"}
                  </TableCell>
                </TableRow>
              ) : (
                products.map((product) => {
                  const isOutOfStock =
                    (product.stock_quantity || product.stock || 0) <= 0;

                  if (isOutOfStock) {
                    toast.error(`${product.name} is out of stock!`, {
                      id: `stock-warning-${product.id}`,
                      duration: 3000,
                    });
                  }

                  return (
                    <TableRow
                      key={product.id}
                      className={cn(
                        isOutOfStock && "bg-red-50/50 hover:bg-red-50"
                      )}
                    >
                      <TableCell>
                        <Barcode className="h-4 w-4" />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {product.name}
                          {isOutOfStock && (
                            <Badge
                              variant="destructive"
                              className="text-[10px] py-0 px-1"
                            >
                              Out of Stock
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {product.category?.name ||
                          product.type ||
                          "Uncategorized"}
                      </TableCell>
                      <TableCell className="text-right">
                        ₹{product.purchase_price || product.purchasePrice}
                      </TableCell>
                      <TableCell className="text-right">
                        ₹{product.price || product.sellingPrice}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {product.stock_quantity || product.stock || 0}
                          {isOutOfStock && (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditProduct(product)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>

          {/* Load more trigger element - Make sure this is visible */}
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
