import React, { useState, useRef, useEffect, forwardRef, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Loader2, Search, Package } from "lucide-react"
import { cn } from "@/lib/utils"
import { useDebounce } from "@/hooks/useDebounce"
import { useProductSchemasList } from "@/hooks/use-product-schema"
import { useParams } from "react-router-dom"

const SelectProductSchema = forwardRef(({ 
  defaultValue,
  onChange, 
  onProductSelect, 
  removeProductId,
  placeholder = "Search products...",
  className,
  disabled = false,
}, ref) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [selectedProduct, setSelectedProduct] = useState()
  const inputRef = useRef(null)
  const dropdownRef = useRef(null)
  const debouncedSearch = useDebounce(searchTerm, 300)
  const {storeId} = useParams()

  const { data: schemas = [], isLoading } = useProductSchemasList({
    search: debouncedSearch,
    limit: 50 , 
    storeId: storeId
  })

  const allSchemas = schemas?.pages ? schemas.pages.flatMap((page) => page.data || []) : []; 

  const filteredSchemas = removeProductId ? allSchemas.filter(schema => schema.id !== removeProductId) : allSchemas

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelectedIndex(prev => Math.min(prev + 1, filteredSchemas.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelectedIndex(prev => Math.max(prev - 1, 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (filteredSchemas[selectedIndex]) {
        handleSelectProduct(filteredSchemas[selectedIndex])
      }
    } else if (e.key === "Escape") {
      setShowDropdown(false)
    } else if (e.key === "Tab") {
      setShowDropdown(false)
    }
  }

  const handleSelectProduct = useCallback((product) => {
    setSelectedProduct(product)
    onProductSelect?.(product)
    setShowDropdown(false)
    setSearchTerm(product.product.name)
  }, [onProductSelect])

  useEffect(() => { 
    if (defaultValue) {
      handleSelectProduct(defaultValue)
    }
  }, [defaultValue])

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])
  
  return (
    <div className={`relative ${className} `}>
      <div className="relative">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
        <Input
          value={searchTerm}
          placeholder={placeholder}
          className={'pl-10 border-blue-200'}
          ref={ref || inputRef}
          disabled={disabled}
          autoComplete="off"
          onFocus={() => {
            setShowDropdown(true)
            setSelectedIndex(0)
          }}
          onChange={(e) => {
            onChange?.(e.target.value)
            setSearchTerm(e.target.value)
            setShowDropdown(true)
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-[999999]  rounded-md shadow-lg border h-[250px] border-slate-200 overflow-auto w-full bg-white" 
        >
          {isLoading ? (
            <div className="flex items-center justify-center p-3">
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              <span className="text-sm">Searching products Schema...</span>
            </div>
          ) : filteredSchemas.length === 0 ? (
            <div className="p-3 text-center text-slate-500">
              {debouncedSearch ? "No products found" : "Type to search products"}
            </div>
          ) : (
            <ul className="py-1 h-full w-full">
              {filteredSchemas?.map((schema, index) => (
                <li
                  key={schema.id}
                  className={cn(
                    "px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-slate-100 transition-colors",
                    selectedIndex === index && "bg-blue-50",
                  )}
                  onClick={() => handleSelectProduct(schema)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-start">
                      <Package className="h-4 w-4 text-slate-400 mr-2" />
                      <div className="flex flex-col gap-1 text-sm ">
                      <span className="font-medium">{schema?.product?.name}</span>
                      <span className="text-sm ">Qty: {schema?.total_quantity}</span>
                      </div>
                    </div>
                    <div className="flex flex-col justify-end items-end gap-1 text-sm ">
                    <span className="text-sm font-medium">₹{schema?.sub_total}</span>
                    <span className="text-sm font-medium">Items: {schema?.total_items}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
})

SelectProductSchema.displayName = "SelectProductSchema"

export default SelectProductSchema
