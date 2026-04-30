"use client";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Store, Package, Tag, MapPin } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useHasPermission } from "@/context/PermissionsContext";
import DisplayPhotosOfProduct from "@/components/products/DisplayPhotosOfProduct";

export default function InventoryDetailsTab({
  inventoryItem,
  isLoading,
  storeId,
  stockCount = false,
}) {
  const thisStoreTotalStock = inventoryItem?.inventories?.filter((e) => {
    return e?.store?.id === storeId;
  })[0];
  console.log(thisStoreTotalStock);
  const hasReadPurchasePricePermission = useHasPermission(
    storeId,
    "purchasePrice.read"
  );
  return (
    <div className="rounded-lg border p-2 bg-white shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <h3 className="text-base font-semibold text-gray-900">
          Product Information
        </h3>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left: Product Info + Store Inventory */}
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            {/* Product Info Card */}
            <div className="rounded-md border bg-white shadow-sm p-4">
              <div className="grid grid-cols-1 gap-2">
                {/* Product Name */}
                <div>
                  <span className="text-xs text-gray-600">Product Name : </span>
                  <span className="font-semibold text-gray-900">
                    {inventoryItem?.name}
                  </span>
                </div>
                {/* Product Code */}
                <div>
                  <span className="text-xs text-gray-600">Product Code : </span>
                  <span className="font-semibold text-gray-900">
                    {inventoryItem?.code || "N/A"}
                  </span>
                </div>
                {/* Category */}
                <div>
                  <span className="text-xs text-gray-600">Category : </span>
                  <span className="font-semibold text-gray-900">
                    {inventoryItem?.category?.name || "Uncategorized"}
                  </span>
                </div>
                {/* Price */}
                <div>
                  <span className="text-xs text-gray-600">
                    Selling Price :{" "}
                  </span>
                  <span className="font-semibold text-gray-900">
                    ₹{inventoryItem?.price || 0}
                  </span>
                </div>
                {/* Purchase Price */}
                {hasReadPurchasePricePermission && (
                  <div>
                    <span className="text-xs text-gray-600">
                      Purchase Price :{" "}
                    </span>
                    <span className="font-semibold text-gray-900">
                      ₹{inventoryItem?.purchase_price || 0}
                    </span>
                  </div>
                )}
                {/* Description */}
                {inventoryItem?.description && (
                  <div>
                    <span className="text-xs text-gray-600">
                      Description :{" "}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {inventoryItem.description}
                    </span>
                  </div>
                )}
              </div>
            </div>
            {!stockCount ? (
              <div className="rounded-md border bg-white shadow-sm p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Store className="h-4 w-4 text-gray-600" />
                  <h4 className="text-sm font-semibold text-gray-900">
                    Store Inventory
                  </h4>
                </div>
                {inventoryItem?.inventories?.length > 0 ? (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="py-2 px-2 text-xs font-semibold text-gray-700">
                            Store
                          </TableHead>
                          <TableHead className="py-2 px-2 text-xs font-semibold text-gray-700">
                            Current Stock
                          </TableHead>
                          <TableHead className="py-2 px-2 text-xs font-semibold text-gray-700">
                            Booked Stock
                          </TableHead>
                          <TableHead className="py-2 px-2 text-xs font-semibold text-gray-700">
                            Min Stock
                          </TableHead>
                          <TableHead className="py-2 px-2 text-xs font-semibold text-gray-700">
                            Location
                          </TableHead>
                          <TableHead className="py-2 px-2 text-xs font-semibold text-gray-700">
                            Status
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {inventoryItem.inventories.map((inventory, index) => (
                          <TableRow key={index} className="hover:bg-gray-50">
                            <TableCell className="py-2 px-2 text-xs font-medium text-gray-900">
                              {inventory.store?.name || `Store ${index + 1}`}
                            </TableCell>
                            <TableCell className="py-2 px-2 text-xs">
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-medium">
                                {inventory.stock || 0} units
                              </span>
                            </TableCell>
                            <TableCell className="py-2 px-2 text-xs">
                              <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-full font-medium">
                                {inventory.booked || 0} units
                              </span>
                            </TableCell>
                            <TableCell className="py-2 px-2 text-xs">
                              <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full font-medium">
                                {inventory.min_stock || 5} units
                              </span>
                            </TableCell>
                            <TableCell className="py-2 px-2 text-xs text-gray-600">
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-gray-400" />
                                {inventory.location || "Not set"}
                              </div>
                            </TableCell>
                            <TableCell className="py-2 px-2">
                              {getStockStatusBadge(
                                inventory.stock,
                                inventory.min_stock
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    <Store className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <span className="text-sm text-gray-600 font-medium">
                      No inventory data available
                    </span>
                    <span className="text-xs text-gray-500 mt-1">
                      Add inventory to see store details
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-md border-2 border-blue-200 bg-blue-50 shadow-sm p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Package className="h-4 w-4 text-blue-600" />
                  <h4 className="text-sm font-semibold text-blue-900">
                    Stock Count
                  </h4>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-blue-700 font-medium">Stock:</span>
                    <span className="font-bold text-lg text-blue-900">
                      {thisStoreTotalStock?.stock || 0} units
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-amber-700 font-medium">Booked:</span>
                    <span className="font-bold text-lg text-amber-900">
                      {thisStoreTotalStock?.booked || 0} units
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Store className="h-3 w-3 text-blue-600" />
                    <span className="text-xs text-blue-700">
                      {thisStoreTotalStock?.store?.name || "Not set"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3 w-3 text-blue-600" />
                    <span className="text-xs text-blue-700">
                      {thisStoreTotalStock?.location || "Not set"}
                    </span>
                  </div>
                  <div className="pt-2">
                    {getStockStatusBadge(thisStoreTotalStock?.stock, thisStoreTotalStock?.min_stock)}
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Right: Product Photos */}
          {inventoryItem?.images?.length > 0 && (
            <div className="w-full lg:w-[340px] xl:w-[400px]">
              <DisplayPhotosOfProduct product={inventoryItem} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Helper function to get the appropriate stock status badge
function getStockStatusBadge(stock, minStock) {
  if (!stock || stock === 0) {
    return (
      <Badge className="text-xs py-1 px-2 bg-red-100 text-red-700 border border-red-200">
        Out of Stock
      </Badge>
    );
  } else if (stock <= (minStock || 5)) {
    return (
      <Badge className="text-xs py-1 px-2 bg-amber-100 text-amber-700 border border-amber-200">
        Low Stock
      </Badge>
    );
  } else {
    return (
      <Badge className="text-xs py-1 px-2 bg-green-100 text-green-700 border border-green-200">
        In Stock
      </Badge>
    );
  }
}
