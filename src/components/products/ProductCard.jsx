"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Package, IndianRupee } from "lucide-react";
import { cn } from "@/lib/utils";
import { serverDetails } from "@/config";

export default function ProductCard({
  product,
  onEdit,
  isSelected = false,
  onClick,
}) {
  const [imageError, setImageError] = useState(false);
  const url = product?.images?.[0]?.image
    ? serverDetails.imageUrl + "files/" + product?.images[0]?.image
    : null;
  console.log(url);

  const stock = product.total_stock || product.stock_quantity || 0;
  const getStockColor = (stock) => {
    if (stock <= 0) return "text-red-500";
    if (stock < 10) return "text-orange-500";
    return "text-green-500";
  };

  return (
    <div
      className={cn(
        "bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group border border-gray-100 hover:border-gray-200",
        isSelected && "ring-2 ring-primary shadow-md"
      )}
      onClick={onClick}
    >
      <div className="p-2">
        {/* Image */}
        <div className="relative w-full aspect-square rounded-md overflow-hidden bg-gray-50 mb-2">
          {url && !imageError ? (
            <img
              src={url || "/placeholder.svg"}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full">
              <Package className="h-5 w-5 text-gray-400" />
            </div>
          )}

          {/* Status dot */}
          <div
            className={cn(
              "absolute top-1 right-1 w-2 h-2 rounded-full",
              getStockColor(stock)
            )}
          />

          {/* Edit button */}
          {onEdit && (
            <Button
              size="sm"
              variant="secondary"
              className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(product);
              }}
            >
              <Edit className="h-2.5 w-2.5" />
            </Button>
          )}
        </div>

        {/* Content */}
        <div className="space-y-1">
          {/* Name */}
          <h3 className="font-medium line-clamp-2 leading-tight text-gray-900 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>

          {/* Code and Price */}
          <div className="flex items-center justify-between">
            <span className="text-[15px] text-gray-500 font-mono">
              {product.code}
            </span>
            <div className="flex items-center text-sm font-semibold text-gray-900">
              <IndianRupee className="h-2.5 w-2.5 mr-0.5" />
              {product.price}
            </div>
          </div>

          {/* Category and Stock */}
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-gray-500 truncate">
              {product.category?.name || "Uncategorized"}
            </span>
            <div className="flex flex-col items-end">
              <span className={cn("font-medium text-[12px]", getStockColor(stock))}>
                {stock} <span className="text-[8px] text-gray-400">stock</span>
              </span>
              <span className="font-medium text-[12px] text-amber-600">
                {product.total_booked || 0} <span className="text-[8px] text-gray-400">booked</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
