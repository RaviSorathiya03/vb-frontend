import React, { useState, useRef, useEffect, forwardRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { productList, ProductStockList } from "@/services/api";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const SelectProduct = forwardRef(
  (
    {
      defaultValue,
      onChange,
      showPriceName,
      onProductSelect,
      removeProductId,
      storeId,
      placeholder = "Search products...",
      className,
      disabled = false,
      invoiceType = "sale",
    },
    ref
  ) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [selectedProduct, setSelectedProduct] = useState();
    const inputRef = useRef(null);
    const dropdownRef = useRef(null);
    const debouncedSearch = useDebounce(searchTerm, 300);
    const navigate = useNavigate();
    const { data: products = [], isLoading } = useQuery({
      queryKey: ["products", "search", debouncedSearch],
      queryFn: () => productList({ search: debouncedSearch, limit: 20 }),
      enabled: debouncedSearch.length > 1,
    });

    const filteredProducts = removeProductId ? products.filter((product) => product.id !== removeProductId) : products;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, filteredProducts.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredProducts[selectedIndex]) {
          handleSelectProduct(filteredProducts[selectedIndex]);
        }
      } else if (e.key === "Escape") {
        setShowDropdown(false);
      } else if (e.key === "Tab") {
        setShowDropdown(false);
      }
    };

    const handleSelectProduct = useCallback(
      (product) => {
        setSelectedProduct(product);
        onProductSelect?.(product);
        setShowDropdown(false);
        setSearchTerm(product.name);
      },
      [onProductSelect]
    );

    useEffect(() => {
      if (defaultValue) {
        handleSelectProduct(defaultValue);
      }
    }, [defaultValue]);

    useEffect(() => {
      function handleClickOutside(event) {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
          setShowDropdown(false);
        }
      }
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
      <div className={`relative ${className} `}>
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              value={searchTerm}
              placeholder={placeholder}
              className={"pl-10 border-blue-200"}
              ref={ref || inputRef}
              disabled={disabled}
              autoComplete="off"
              onFocus={() => {
                setShowDropdown(true);
                setSelectedIndex(0);
              }}
              onChange={(e) => {
                onChange?.(e.target.value);
                setSearchTerm(e.target.value);
                setShowDropdown(true);
              }}
              onKeyDown={handleKeyDown}
            />
          </div>
          {selectedProduct && (
            <div className="flex-shrink-0" onClick={() => navigate(`/stores/${storeId}/products/${selectedProduct.id}`)}>
              <Badge variant="outline" className="whitespace-nowrap cursor-pointer">
                {selectedProduct.code}
              </Badge>
            </div>
          )}
        </div>

        {showDropdown && (
          <div
            ref={dropdownRef}
            className="absolute z-[999999]  rounded-md shadow-lg border h-[250px] border-slate-200 overflow-auto w-full bg-white">
            {isLoading ? (
              <div className="flex items-center justify-center p-3">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span className="text-sm">Searching products...</span>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-3 text-center text-slate-500">
                {debouncedSearch ? "No products found" : "Type to search products"}
              </div>
            ) : (
              <ul className="py-1 h-full w-full">
                {filteredProducts.map((product, index) => (
                  <li
                    key={product.id}
                    className={cn(
                      "px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-slate-100 transition-colors",
                      selectedIndex === index && "bg-blue-50"
                    )}
                    onClick={() => handleSelectProduct(product)}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Package className="h-4 w-4 text-slate-400 mr-2" />
                        <span className="font-medium">{product.name}</span>
                      </div>
                      <span className="text-sm font-medium">
                        ₹{showPriceName === "purchase_price" ? product.purchase_price : product.price}
                      </span>
                    </div>
                    <div className="flex justify-between mt-1 text-xs text-slate-500">
                      <span className="cursor-pointer">{product.code || "No code"}</span>
                      <Badge variant={product.stock > 0 ? "outline" : "destructive"} className="text-xs">
                        {product.stock || 0} in stock
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  }
);

SelectProduct.displayName = "SelectProduct";

export default SelectProduct;
