"use client"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Loader2, Package } from "lucide-react"

/**
 * Product dropdown component for selecting products
 */
export default function ProductDropdown({
  isOpen,
  inputRef,
  products,
  isLoading,
  searchTerm,
  selectedIndex,
  onSelect,
  dropdownRef,
}) {
  // Don't render if not open
  if (!isOpen || !inputRef.current) return null

  // Calculate position based on input element
  const inputRect = inputRef.current.getBoundingClientRect()
  const position = {
    width: inputRect.width,
    top: inputRect.bottom + window.scrollY + 2,
    left: inputRect.left + window.scrollX,
  }

  return createPortal(
    <div
      ref={dropdownRef}
      className="fixed  rounded-md shadow-lg border border-slate-200 overflow-auto z-50"
      style={{
        width: position.width,
        top: position.top,
        left: position.left,
        maxHeight: "250px",
      }}
    >
      {isLoading ? (
        <div className="flex items-center justify-center p-3">
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          <span className="text-sm">Searching products...</span>
        </div>
      ) : products.length === 0 ? (
        <div className="p-3 text-center text-slate-500">
          {searchTerm ? "No products found" : "Type to search products"}
        </div>
      ) : (
        <ul className="py-1">
          {products.map((product, index) => (
            <li
              key={product.id}
              className={cn(
                "px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-slate-100 transition-colors",
                selectedIndex === index && "bg-blue-50",
              )}
              onClick={() => onSelect(product)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Package className="h-4 w-4 text-slate-400 mr-2" />
                  <span className="font-medium">{product.name}</span>
                </div>
                <span className="text-sm font-medium">₹{product.price}</span>
              </div>
              <div className="flex justify-between mt-1 text-xs text-slate-500">
                <span>{product.code || "No code"}</span>
                <Badge variant={product.total_stock > 0 ? "outline" : "destructive"} className="text-xs">
                  {product.total_stock || 0} in stock
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>,
    document.body,
  )
}
