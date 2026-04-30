"use client"

import { useState, useRef, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { ProductStockList } from "@/services/api"
import { useDebounce } from "@/hooks/useDebounce"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useFieldArray } from "react-hook-form"
import { Loader2, X, Plus, AlertCircle } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { createPortal } from "react-dom"

export default function ProductTable({ register, control, errors, storeId, getValues, setValue, watch }) {
  const [productSearchTerm, setProductSearchTerm] = useState("")
  const [showProductDropdown, setShowProductDropdown] = useState(false)
  const [activeItemIndex, setActiveItemIndex] = useState(null)
  const [activeSearchField, setActiveSearchField] = useState(null) // 'code' or 'name'
  const [outOfStockItems, setOutOfStockItems] = useState({})
  const [barcodeBuffer, setBarcodeBuffer] = useState("")
  const productDropdownRef = useRef(null)
  const productInputRefs = useRef({})
  const productCodeInputRefs = useRef({})
  const addItemButtonRef = useRef(null)
  const [pendingFocusIndex, setPendingFocusIndex] = useState(null)
  const [selectedDropdownIndex, setSelectedDropdownIndex] = useState(0)

  // Watch items for calculations
  const items = watch("items") || []
  const discount = watch("discount") || 0
  const discountType = watch("discountType") || "percentage" // percentage or fixed

  // Use field array to manage dynamic items
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  })

  // Debounce the search terms
  const debouncedProductSearch = useDebounce(productSearchTerm, 500)

  // Fetch all products initially and when search terms change
  const { data: productsData, isLoading: isLoadingProducts } = useQuery({
    queryKey: ["products", storeId, "search", debouncedProductSearch],
    queryFn: () =>
      ProductStockList(storeId, {
        search: debouncedProductSearch,
        limit: 50, // Increased limit to show more options
      }),
    // Always enabled to fetch all products
    enabled: !!storeId,
  })

  // Fetch all products on initial load
  const { data: allProductsData, isLoading: isLoadingAllProducts } = useQuery({
    queryKey: ["products", storeId, "all"],
    queryFn: () => ProductStockList(storeId, { limit: 100 }),
    enabled: !!storeId,
  })

  // Handle clicks outside the dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (productDropdownRef.current && !productDropdownRef.current.contains(event.target)) {
        setShowProductDropdown(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [productDropdownRef])

  // Calculate bill totals
  const calculateBillTotals = () => {
    // Calculate subtotal
    const subtotal = items.reduce((sum, item) => {
      const amount = Number.parseFloat(item.amount) || 0
      return sum + amount
    }, 0)

    // Calculate discount amount
    let discountAmount = 0
    if (discountType === "percentage") {
      discountAmount = (subtotal * Number.parseFloat(discount)) / 100
    } else {
      discountAmount = Number.parseFloat(discount) || 0
    }

    // Calculate total after discount
    const total = subtotal - discountAmount

    // Update form values
    setValue("subtotal", subtotal.toFixed(2))
    setValue("discountAmount", discountAmount.toFixed(2))
    setValue("total", total.toFixed(2))

    return { subtotal, discountAmount, total }
  }

  // Add a new item row
  const addItem = () => {
    // Add the new item
    append({ id: "", code: "", name: "", quantity: "1", rate: "0", amount: "0" })

    // Set the pending focus index to the new item's index
    setPendingFocusIndex(fields.length)
  }

  // Add this useEffect to handle focusing when pendingFocusIndex changes
  useEffect(() => {
    if (pendingFocusIndex !== null) {
      // Use requestAnimationFrame to wait for the DOM to be updated
      requestAnimationFrame(() => {
        // Try multiple methods to focus the field
        const focusField = () => {
          // Try desktop view name input
          const nameInput = document.querySelector(`input[name="items.${pendingFocusIndex}.name"]`)
          if (nameInput) {
            nameInput.focus()
            setPendingFocusIndex(null)
            return true
          }

          // Try desktop view code input
          const codeInput = document.querySelector(`input[name="items.${pendingFocusIndex}.code"]`)
          if (codeInput) {
            codeInput.focus()
            setPendingFocusIndex(null)
            return true
          }

          return false
        }

        // Try to focus immediately
        if (!focusField()) {
          // If that fails, try again after a delay
          setTimeout(() => {
            if (!focusField()) {
              // If that still fails, try one more time with a longer delay
              setTimeout(focusField, 300)
            }
          }, 100)
        }
      })
    }
  }, [pendingFocusIndex, fields.length])

  // Remove an item row
  const removeItem = (index) => {
    remove(index)
    // Recalculate totals after removing an item
    setTimeout(() => calculateBillTotals(), 0)
  }

  // Calculate amount when quantity or rate changes
  const calculateItemAmount = (index) => {
    const quantity = Number.parseFloat(getValues(`items.${index}.quantity`)) || 0
    const rate = Number.parseFloat(getValues(`items.${index}.rate`)) || 0
    const amount = (quantity * rate).toFixed(2)
    setValue(`items.${index}.amount`, amount)

    // Recalculate bill totals
    setTimeout(() => calculateBillTotals(), 0)
  }

  // Add this function to handle product code search
  const handleProductCodeSearch = (index, code) => {
    if (!code || code.trim() === "") return

    const matchingProduct = getProductsFromResponse(allProductsData).find(
      (p) => p.code && p.code.toLowerCase() === code.toLowerCase(),
    )

    if (matchingProduct) {
      handleSelectProduct(matchingProduct, index)
    }
  }

  const checkStockAvailability = (index) => {
    const productId = getValues(`items.${index}.id`)
    const quantity = Number.parseFloat(getValues(`items.${index}.quantity`)) || 0

    if (productId) {
      const selectedProduct = getProductsFromResponse(allProductsData).find((p) => p.id === productId)

      // Log for debugging
      console.log("Stock check:", {
        productId,
        productName: selectedProduct?.name,
        requestedQuantity: quantity,
        availableStock: selectedProduct?.total_stock || 0,
        isOutOfStock: selectedProduct && quantity > (selectedProduct.total_stock || 0),
      })

      if (selectedProduct && quantity > (selectedProduct.total_stock || 0)) {
        setOutOfStockItems((prev) => ({ ...prev, [productId]: true }))
      } else {
        setOutOfStockItems((prev) => {
          const newState = { ...prev }
          delete newState[productId]
          return newState
        })
      }
    }
  }

  // Handle product selection
  const handleSelectProduct = (product, index) => {
    // Check if product is out of stock
    if (product.total_stock === 0) {
      console.warn("Product is out of stock");
      // You could show a toast notification here
      return;
    }

    // Check if this product already exists in the items array
    const existingItemIndex = items.findIndex((item) => item.id === product.id);

    if (existingItemIndex !== -1 && existingItemIndex !== index) {
      // Product already exists, update quantity instead of adding a new row
      const currentQty = Number.parseFloat(getValues(`items.${existingItemIndex}.quantity`)) || 0;
      const newQty = currentQty + 1; // Increment quantity by 1

      // Check if we have enough stock
      if (product.total_stock !== undefined && newQty > product.total_stock) {
        console.warn("Not enough stock available");
        // You could show a toast notification here
        return;
      }

      // Update the quantity
      setValue(`items.${existingItemIndex}.quantity`, newQty.toString());

      // Recalculate amount
      const rate = Number.parseFloat(getValues(`items.${existingItemIndex}.rate`)) || 0;
      setValue(`items.${existingItemIndex}.amount`, (newQty * rate).toFixed(2));

      // Check stock availability - ensure this runs after quantity is updated
      setTimeout(() => checkStockAvailability(existingItemIndex), 0);

      // Recalculate bill totals
      setTimeout(() => calculateBillTotals(), 0);

      // Clear the current row if it's empty (no ID set yet)
      if (!getValues(`items.${index}.id`)) {
        setValue(`items.${index}.name`, "");
        setValue(`items.${index}.code`, "");
      }

      // Close dropdown and reset search
      setProductSearchTerm("");
      setShowProductDropdown(false);
      setActiveItemIndex(null);
      setActiveSearchField(null);

      // Focus on the quantity field of the existing item
      setTimeout(() => {
        const quantityInput = document.getElementById(`quantity-${existingItemIndex}`);
        if (quantityInput) {
          quantityInput.focus();
          quantityInput.select();
        }
      }, 100);

      return;
    }

    // If product doesn't exist or we're updating the same item, proceed as normal
    setValue(`items.${index}.id`, product.id);
    setValue(`items.${index}.name`, product.name);
    setValue(`items.${index}.code`, product.code || "");
    setValue(`items.${index}.rate`, product.price?.toString() || "0");
    setProductSearchTerm("");
    setShowProductDropdown(false);
    setActiveItemIndex(null);
    setActiveSearchField(null);

    // Calculate amount
    const quantity = Number.parseFloat(getValues(`items.${index}.quantity`)) || 1;
    const rate = Number.parseFloat(product.price) || 0;
    setValue(`items.${index}.amount`, (quantity * rate).toFixed(2));

    // Check stock availability - ensure this runs after all values are set
    setTimeout(() => checkStockAvailability(index), 0);

    // Recalculate bill totals
    setTimeout(() => calculateBillTotals(), 0);

    // Focus on the quantity field after selecting a product
    setTimeout(() => {
      const quantityInput = document.getElementById(`quantity-${index}`);
      if (quantityInput) {
        quantityInput.focus();
        quantityInput.select();
      }
    }, 100);
  };

  // Update the handleProductKeyDown function to handle up/down arrow keys
  const handleProductKeyDown = (e, index) => {
    if (showProductDropdown && displayProducts && displayProducts.length > 0) {
      // Handle arrow keys for dropdown navigation
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedDropdownIndex((prevIndex) => (prevIndex < displayProducts.length - 1 ? prevIndex + 1 : prevIndex))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedDropdownIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : 0))
      } else if (e.key === "Enter") {
        e.preventDefault()
        handleSelectProduct(displayProducts[selectedDropdownIndex], index)
      }
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (index === fields.length - 1) {
        // If this is the last item, add a new one
        addItem()
      }
    }
  }

  // Process products data from API response
  const getProductsFromResponse = (data) => {
    if (!data) return []

    // Handle array response
    if (Array.isArray(data)) return data

    // Handle object response with products property
    if (data.products && Array.isArray(data.products)) return data.products

    // Handle object response with data property
    if (data.data && Array.isArray(data.data)) return data.data

    // Handle other object structures
    if (typeof data === "object") {
      // Try to find an array property
      for (const key in data) {
        if (Array.isArray(data[key])) {
          return data[key]
        }
      }
    }

    return []
  }

  // Get products based on search or all products
  const products = getProductsFromResponse(productsData)
  const allProducts = getProductsFromResponse(allProductsData)

  // Determine which products to display
  const displayProducts = debouncedProductSearch ? products : allProducts

  // Safely render product properties
  const renderProductProperty = (value) => {
    if (value === null || value === undefined) return ""
    if (typeof value === "object") return JSON.stringify(value)
    return value.toString()
  }

  // Calculate initial bill totals on component mount
  useEffect(() => {
    calculateBillTotals()
  }, [])

  // Add a useEffect hook to handle portal cleanup
  useEffect(() => {
    // Cleanup function to ensure dropdown is closed when component unmounts
    return () => {
      setShowProductDropdown(false)
    }
  }, [])

  // Add this new function after the other API-related functions
  const fetchProductByCode = async (code) => {
    console.log("Fetching product by code:", code);
    if (!code || code.trim() === "") return null;

    try {
      // Get token from localStorage or your auth management system
      const token = localStorage.getItem('token') || '';
      
      // First try exact code match
      const response = await fetch(`http://localhost:3007/api/stores/${storeId}/inventories?code=${encodeURIComponent(code)}&limit=1`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        credentials: 'include'
      });

      console.log("API Response status:", response.status);
      const data = await response.json();
      console.log("API Response data:", data);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const products = data.data || data.products || data;

      // If we found an exact match, return the first product
      if (Array.isArray(products) && products.length > 0) {
        return products[0];
      }

      // If no exact match, try a broader search
      const searchResponse = await fetch(`http://localhost:3007/api/stores/${storeId}/inventories?search=${encodeURIComponent(code)}&limit=50`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        credentials: 'include'
      });

      console.log("Search API Response status:", searchResponse.status);
      const searchData = await searchResponse.json();
      console.log("Search API Response data:", searchData);

      if (!searchResponse.ok) {
        throw new Error(`HTTP error! status: ${searchResponse.status}`);
      }

      const searchProducts = searchData.data || searchData.products || searchData;

      // Return the first matching product if any
      return Array.isArray(searchProducts) && searchProducts.length > 0 ? searchProducts[0] : null;

    } catch (error) {
      console.error("Error fetching product by code:", error);
      return null;
    }
  };

  // Replace the processScannedBarcode function with this updated version
  const processScannedBarcode = async (code) => {
    if (!code || code.trim() === "") return;

    try {
      console.log("Processing barcode:", code);
      // Fetch product directly from API by code
      const product = await fetchProductByCode(code);
      console.log("Fetched product:", product);

      if (!product) {
        console.warn("No product found with code:", code);
        return;
      }

      // Check if product is out of stock
      if (product.total_stock === 0) {
        console.warn("Product is out of stock");
        return;
      }

      // If no items exist, add the first item
      if (fields.length === 0) {
        append({
          id: product.id,
          code: product.code || "",
          name: product.name,
          quantity: "1",
          rate: product.price?.toString() || "0",
          amount: product.price?.toString() || "0",
        });

        // Check stock availability after the item is added
        setTimeout(() => checkStockAvailability(0), 100);

        // Recalculate bill totals
        setTimeout(() => calculateBillTotals(), 100);
        return;
      }

      // Check if product already exists in the items array
      const existingItemIndex = items.findIndex((item) => item.id === product.id);

      if (existingItemIndex !== -1) {
        // Product already exists, increment quantity by 1
        const currentQty = Number.parseFloat(getValues(`items.${existingItemIndex}.quantity`)) || 0;
        const newQty = currentQty + 1;

        // Check if we have enough stock before updating
        if (product.total_stock !== undefined && newQty > product.total_stock) {
          console.warn("Not enough stock available");
          return;
        }

        // Update the quantity
        setValue(`items.${existingItemIndex}.quantity`, newQty.toString());

        // Recalculate amount
        const rate = Number.parseFloat(getValues(`items.${existingItemIndex}.rate`)) || 0;
        setValue(`items.${existingItemIndex}.amount`, (newQty * rate).toFixed(2));

        // Check stock availability
        setTimeout(() => checkStockAvailability(existingItemIndex), 0);

        // Recalculate bill totals
        setTimeout(() => calculateBillTotals(), 0);
      } else {
        // Add new item
        append({
          id: product.id,
          code: product.code || "",
          name: product.name,
          quantity: "1",
          rate: product.price?.toString() || "0",
          amount: product.price?.toString() || "0",
        });

        // Check stock availability after the item is added
        setTimeout(() => checkStockAvailability(fields.length), 100);

        // Recalculate bill totals
        setTimeout(() => calculateBillTotals(), 100);
      }

      // Play a success sound if available
      const audio = new Audio("/sounds/beep.mp3");
      audio.play().catch(() => {
        // Ignore audio play errors
      });

    } catch (error) {
      console.error("Error processing barcode:", error);
    }
  };

  // Update the barcode scanner useEffect with improved logic
  useEffect(() => {
    let scanTimeout;
    let lastKeyTime = 0;
    const SCAN_TIMEOUT = 50; // Time between keystrokes to be considered part of the same scan

    const handleKeyDown = async (e) => {
      console.log("Key pressed:", e.key); // Debug log for key press
      
      // Ignore if we're in an input field
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        return;
      }

      const currentTime = new Date().getTime();

      // If it's a printable character
      if (e.key.length === 1) {
        // If it's been too long since the last keystroke, start a new buffer
        if (currentTime - lastKeyTime > SCAN_TIMEOUT) {
          setBarcodeBuffer(e.key);
        } else {
          // Add to existing buffer
          setBarcodeBuffer(prev => {
            const newBuffer = prev + e.key;
            console.log("Updating buffer:", newBuffer); // Debug log for buffer update
            return newBuffer;
          });
        }
        lastKeyTime = currentTime;

        // Clear any existing timeout
        if (scanTimeout) {
          clearTimeout(scanTimeout);
        }

        // Set a timeout to process the barcode
        scanTimeout = setTimeout(async () => {
          const currentBuffer = barcodeBuffer + e.key;
          console.log("Processing barcode (timeout):", currentBuffer);
          await processScannedBarcode(currentBuffer);
          setBarcodeBuffer("");
        }, SCAN_TIMEOUT);
      }
      // If Enter key is pressed
      else if (e.key === "Enter") {
        e.preventDefault();
        console.log("Enter pressed, current buffer:", barcodeBuffer);
        if (barcodeBuffer) {
          console.log("Processing barcode (Enter):", barcodeBuffer);
          await processScannedBarcode(barcodeBuffer);
          setBarcodeBuffer("");
        }
      }
    };

    // Add event listener for barcode scanning
    document.addEventListener("keydown", handleKeyDown);

    // Cleanup function
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (scanTimeout) {
        clearTimeout(scanTimeout);
      }
    };
  }, [barcodeBuffer, storeId]);

  // Update the onFocus handler to reset the selected dropdown index
  const handleInputFocus = (index) => {
    setActiveItemIndex(index)
    setActiveSearchField("name")
    const currentValue = getValues(`items.${index}.name`)
    setProductSearchTerm(currentValue)
    setShowProductDropdown(true)
    setSelectedDropdownIndex(0) // Reset selected index when opening dropdown
  }

  return (
    <div className="space-y-2">
      <div className=" border border-slate-200 overflow-hidden">
        {/* Remove the FileText icon and "Bill Items" text from the header */}
        <div className="flex items-center justify-between p-2 border-b border-slate-100 bg-slate-50">
          <div className="text-xs text-muted-foreground">
            {fields.length} {fields.length === 1 ? "item" : "items"}
          </div>
        </div>

        {/* Stock warning message */}
        {Object.keys(outOfStockItems).length > 0 && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-2 flex items-center text-sm">
            <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
            <div>Stock warning: Some items exceed available stock.</div>
          </div>
        )}

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-6 py-1 text-xs">#</TableHead>
                <TableHead className="w-[20%] py-1 text-xs">Code</TableHead>
                <TableHead className="w-[35%] py-1 text-xs">Item</TableHead>
                <TableHead className="w-[10%] text-center py-1 text-xs">Qty</TableHead>
                <TableHead className="w-[15%] text-right py-1 text-xs">Rate</TableHead>
                <TableHead className="w-[15%] text-right py-1 text-xs">Amount</TableHead>
                <TableHead className="w-[5%] py-1 text-xs"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.map((field, index) => (
                <TableRow
                  key={field.id}
                  className={cn("border-b", outOfStockItems[getValues(`items.${index}.id`)] && "bg-red-50")}
                >
                  <TableCell className="text-sm py-1.5">{index + 1}</TableCell>
                  <TableCell className="py-1.5">
                    {/* Update the product code input onChange handler */}
                    <Input
                      placeholder="Code"
                      className="h-8 text-sm"
                      {...register(`items.${index}.code`)}
                      ref={(el) => (productCodeInputRefs.current[index] = el)}
                      value={getValues(`items.${index}.code`)}
                      onChange={(e) => {
                        const code = e.target.value
                        setValue(`items.${index}.code`, code)
                        handleProductCodeSearch(index, code)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          const code = getValues(`items.${index}.code`)
                          handleProductCodeSearch(index, code)
                          productInputRefs.current[index]?.focus()
                        }
                      }}
                    />
                  </TableCell>
                  <TableCell className="py-1.5 relative">
                    <div className="relative">
                      <Input
                        {...register(`items.${index}.name`)}
                        placeholder="Search product..."
                        className={cn("h-8 text-sm", errors.items?.[index]?.name && "border-red-500")}
                        ref={(el) => (productInputRefs.current[index] = el)}
                        value={getValues(`items.${index}.name`)}
                        onFocus={() => handleInputFocus(index)}
                        onChange={(e) => {
                          setValue(`items.${index}.name`, e.target.value)
                          setProductSearchTerm(e.target.value)
                          setShowProductDropdown(true)
                          setActiveItemIndex(index)
                          setActiveSearchField("name")
                          setSelectedDropdownIndex(0) // Reset selected index when typing
                        }}
                        onKeyDown={(e) => handleProductKeyDown(e, index)}
                      />
                      <input type="hidden" {...register(`items.${index}.id`)} />

                      {activeItemIndex === index &&
                        activeSearchField === "name" &&
                        showProductDropdown &&
                        createPortal(
                          <div
                            ref={productDropdownRef}
                            className="fixed  rounded-md shadow-lg border border-slate-200 overflow-auto"
                            style={{
                              width: productInputRefs.current[index]?.getBoundingClientRect().width || 300,
                              top:
                                (productInputRefs.current[index]?.getBoundingClientRect().bottom || 0) +
                                window.scrollY +
                                2,
                              left:
                                (productInputRefs.current[index]?.getBoundingClientRect().left || 0) + window.scrollX,
                              zIndex: 99999,
                              maxHeight: "200px",
                            }}
                          >
                            {isLoadingProducts || isLoadingAllProducts ? (
                              <div className="flex items-center justify-center p-1.5">
                                <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                <span className="text-xs">Loading...</span>
                              </div>
                            ) : displayProducts && displayProducts.length === 0 ? (
                              <div className="p-1.5 text-center text-gray-500 text-xs">No products found</div>
                            ) : (
                              <ul className="py-0.5">
                                {displayProducts &&
                                  displayProducts.map((product, dropdownIndex) => (
                                    <li
                                      key={product.id}
                                      className={cn(
                                        "px-2 py-1 hover:bg-blue-50 cursor-pointer text-xs border-b border-slate-100 transition-colors",
                                        selectedDropdownIndex === dropdownIndex && "bg-blue-50",
                                      )}
                                      onClick={() => handleSelectProduct(product, index)}
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="font-medium truncate">
                                          {renderProductProperty(product.name)}
                                        </span>
                                        <span className="ml-1">₹{renderProductProperty(product.price)}</span>
                                      </div>
                                      <div className="flex justify-between mt-0.5 text-xs text-slate-500">
                                        <span>{product.code || "No code"}</span>
                                        <span className={product.total_stock > 0 ? "text-green-600" : "text-red-600"}>
                                          {renderProductProperty(product.total_stock) || 0} in stock
                                        </span>
                                      </div>
                                    </li>
                                  ))}
                              </ul>
                            )}
                          </div>,
                          document.body,
                        )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center py-1.5">
                    <Input
                      id={`quantity-${index}`}
                      type="number"
                       
                      {...register(`items.${index}.quantity`, {
                        valueAsNumber: true,
                        onChange: (e) => {
                          const value = e.target.value
                          setValue(`items.${index}.quantity`, value)
                          calculateItemAmount(index)
                          checkStockAvailability(index)
                        },
                      })}
                      className="h-8 text-center text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          const rateInput = document.getElementById(`rate-${index}`)
                          if (rateInput) rateInput.focus()
                        }
                      }}
                    />
                    {outOfStockItems[getValues(`items.${index}.id`)] && (
                      <div className="text-xs text-red-600 font-medium mt-1 bg-red-50 p-1 rounded border border-red-200">
                        Out of stock!
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right py-1.5">
                    <Input
                      id={`rate-${index}`}
                      type="number"
                       
                      
                      {...register(`items.${index}.rate`, {
                        valueAsNumber: true,
                        onChange: (e) => {
                          const value = e.target.value
                          setValue(`items.${index}.rate`, value)
                          calculateItemAmount(index)
                        },
                      })}
                      className="h-8 text-right text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          if (index === fields.length - 1) {
                            addItem()
                          } else {
                            productCodeInputRefs.current[index + 1]?.focus()
                          }
                        }
                      }}
                    />
                  </TableCell>
                  <TableCell className="text-right py-1.5">
                    <Input
                      type="text"
                      {...register(`items.${index}.amount`)}
                      className="h-8 text-right bg-slate-50 text-sm font-medium"
                      readOnly
                    />
                  </TableCell>
                  <TableCell className="text-center py-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(index)}
                      disabled={fields.length === 1}
                      className="h-7 w-7 p-0 text-slate-400 hover:text-red-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className={cn(
                "p-3 border-t border-slate-100 space-y-2 transition-colors",
                outOfStockItems[getValues(`items.${index}.id`)] ? "bg-red-50" : "hover:bg-slate-50",
              )}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <div className="h-5 w-5 rounded-full bg-blue-100 text-primary flex items-center justify-center text-xs font-medium mr-2">
                    {index + 1}
                  </div>
                  <h4 className="text-sm font-medium">{getValues(`items.${index}.name`) || "New Item"}</h4>
                </div>
                {fields.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(index)}
                    className="h-7 w-7 text-slate-400 hover:text-red-500"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-xs font-medium text-slate-600 mb-1">Code</div>
                    <Input
                      placeholder="Code"
                      className="h-8 text-sm"
                      {...register(`items.${index}.code`)}
                      ref={(el) => (productCodeInputRefs.current[index] = el)}
                      onChange={(e) => {
                        setValue(`items.${index}.code`, e.target.value)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          productInputRefs.current[index]?.focus()
                        }
                      }}
                    />
                  </div>

                  <div>
                    <div className="text-xs font-medium text-slate-600 mb-1">Item</div>
                    <div className="relative">
                      <Input
                        {...register(`items.${index}.name`)}
                        placeholder="Search product..."
                        className="h-8 text-sm"
                        ref={(el) => (productInputRefs.current[index] = el)}
                        onFocus={() => handleInputFocus(index)}
                        onChange={(e) => {
                          setValue(`items.${index}.name`, e.target.value)
                          setProductSearchTerm(e.target.value)
                          setShowProductDropdown(true)
                          setActiveItemIndex(index)
                          setActiveSearchField("name")
                          setSelectedDropdownIndex(0) // Reset selected index when typing
                        }}
                        onKeyDown={(e) => handleProductKeyDown(e, index)}
                      />
                      <input type="hidden" {...register(`items.${index}.id`)} />
                      {activeItemIndex === index &&
                        activeSearchField === "name" &&
                        showProductDropdown &&
                        createPortal(
                          <div
                            ref={productDropdownRef}
                            className="fixed  rounded-md shadow-lg border border-slate-200 overflow-auto"
                            style={{
                              width: productInputRefs.current[index]?.getBoundingClientRect().width || 300,
                              top:
                                (productInputRefs.current[index]?.getBoundingClientRect().bottom || 0) +
                                window.scrollY +
                                2,
                              left:
                                (productInputRefs.current[index]?.getBoundingClientRect().left || 0) + window.scrollX,
                              zIndex: 99999,
                              maxHeight: "200px",
                            }}
                          >
                            {isLoadingProducts || isLoadingAllProducts ? (
                              <div className="flex items-center justify-center p-1.5">
                                <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                <span className="text-xs">Loading...</span>
                              </div>
                            ) : displayProducts && displayProducts.length === 0 ? (
                              <div className="p-1.5 text-center text-gray-500 text-xs">No products found</div>
                            ) : (
                              <ul className="py-0.5">
                                {displayProducts &&
                                  displayProducts.map((product, dropdownIndex) => (
                                    <li
                                      key={product.id}
                                      className={cn(
                                        "px-2 py-1 hover:bg-blue-50 cursor-pointer text-xs border-b border-slate-100 transition-colors",
                                        selectedDropdownIndex === dropdownIndex && "bg-blue-50",
                                      )}
                                      onClick={() => handleSelectProduct(product, index)}
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="font-medium truncate">
                                          {renderProductProperty(product.name)}
                                        </span>
                                        <span className="ml-1">₹{renderProductProperty(product.price)}</span>
                                      </div>
                                      <div className="flex justify-between mt-0.5 text-xs text-slate-500">
                                        <span>{product.code || "No code"}</span>
                                        <span className={product.total_stock > 0 ? "text-green-600" : "text-red-600"}>
                                          {renderProductProperty(product.total_stock) || 0} in stock
                                        </span>
                                      </div>
                                    </li>
                                  ))}
                              </ul>
                            )}
                          </div>,
                          document.body,
                        )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <div className="text-xs font-medium text-slate-600 mb-1">Qty</div>
                    <Input
                      id={`quantity-mobile-${index}`}
                      type="number"
                       
                      {...register(`items.${index}.quantity`, {
                        valueAsNumber: true,
                        onChange: (e) => {
                          const value = e.target.value
                          setValue(`items.${index}.quantity`, value)
                          calculateItemAmount(index)
                          checkStockAvailability(index)
                        },
                      })}
                      className="h-8 text-center text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          const rateInput = document.getElementById(`rate-mobile-${index}`)
                          if (rateInput) rateInput.focus()
                        }
                      }}
                    />
                    {outOfStockItems[getValues(`items.${index}.id`)] && (
                      <div className="text-xs text-red-600 font-medium mt-1 bg-red-50 p-1 rounded border border-red-200">
                        Out of stock!
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-600 mb-1">Rate (₹)</div>
                    <Input
                      id={`rate-mobile-${index}`}
                      type="number"
                       
                      
                      {...register(`items.${index}.rate`, {
                        valueAsNumber: true,
                        onChange: (e) => {
                          const value = e.target.value
                          setValue(`items.${index}.rate`, value)
                          calculateItemAmount(index)
                        },
                      })}
                      className="h-8 text-center text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          if (index === fields.length - 1) {
                            addItem()
                          } else {
                            productCodeInputRefs.current[index + 1]?.focus()
                          }
                        }
                      }}
                    />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-600 mb-1">Amount (₹)</div>
                    <Input
                      type="text"
                      {...register(`items.${index}.amount`)}
                      className="h-8 text-right bg-slate-50 text-sm font-medium"
                      readOnly
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Item Button */}
        <div className="p-2 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            ref={addItemButtonRef}
            onClick={addItem}
            className="w-full gap-1 border-blue-200 text-primary hover:bg-blue-50 hover:text-primary font-medium h-7 text-xs"
          >
            <Plus className="h-3 w-3" /> Add Item
          </Button>
        </div>
      </div>
    </div>
  )
}
