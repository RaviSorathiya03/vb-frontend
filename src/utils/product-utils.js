// Utility functions for product-related operations

/**
 * Process products data from API response with different formats
 * @param {Object|Array} data - The API response data
 * @returns {Array} - Normalized array of products
 */
export const getProductsFromResponse = (data) => {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (data.products && Array.isArray(data.products)) return data.products
  if (data.data && Array.isArray(data.data)) return data.data

  if (typeof data === "object") {
    for (const key in data) {
      if (Array.isArray(data[key])) {
        return data[key]
      }
    }
  }

  return []
}

/**
 * Calculate bill totals based on items, discount, and discount type
 * @param {Array} items - Array of bill items
 * @param {number|string} discount - Discount amount or percentage
 * @param {string} discountType - Type of discount (percentage or fixed)
 * @param {Function} setValue - Function to set form values
 * @returns {Object} - Calculated totals
 */
export const calculateBillTotals = (items, discount, discountType, setValue) => {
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
  if (setValue) {
    setValue("subtotal", subtotal.toFixed(2))
    setValue("discountAmount", discountAmount.toFixed(2))
    setValue("total", total.toFixed(2))
  }

  return { subtotal, discountAmount, total }
}

/**
 * Calculate amount for a single item based on quantity and rate
 * @param {number} quantity - Item quantity
 * @param {number} rate - Item rate/price
 * @returns {string} - Calculated amount as string with 2 decimal places
 */
export const calculateItemAmount = (quantity, rate) => {
  const parsedQuantity = Number.parseFloat(quantity) || 0
  const parsedRate = Number.parseFloat(rate) || 0
  return (parsedQuantity * parsedRate).toFixed(2)
}

/**
 * Check if a product is out of stock based on quantity and available stock
 * @param {string} productId - Product ID
 * @param {number} quantity - Requested quantity
 * @param {Array} allProducts - Array of all products with stock information
 * @returns {boolean} - True if product is out of stock
 */
export const isProductOutOfStock = (productId, quantity, allProducts) => {
  console.log("productId", productId)
  if (!productId) return false

  const selectedProduct = allProducts.filter((p) => p.id == productId)

  console.log("selectedProduct", selectedProduct)

  console.log("selectedProduct", quantity > (selectedProduct.stock || 0))


  return quantity > (selectedProduct.stock || 0)
}

/**
 * Add a product to the bill items
 * @param {Object} product - Product to add
 * @param {number} index - Index where to add the product
 * @param {Array} items - Current items array
 * @param {Function} getValues - Function to get form values
 * @param {Function} setValue - Function to set form values
 * @param {Function} checkStockAvailability - Function to check stock availability
 * @param {Function} calculateBillTotals - Function to calculate bill totals
 * @returns {Object} - Result object with success status and message
 */
export const addProductToBill = (product, index, items, getValues, setValue, allProducts) => {
  // Check if this product already exists in the items array
  const existingItemIndex = items.findIndex((item) => item.id === product.id)
  const result = { success: true, message: "", existingItemIndex: -1, outOfStock: false }

  if (existingItemIndex !== -1 && existingItemIndex !== index) {
    // Product already exists, update quantity instead of adding a new row
    const currentQty = Number.parseFloat(getValues(`items.${existingItemIndex}.quantity`)) || 0
    const newQty = currentQty + 1 // Increment quantity by 1

    // Check if adding one more would exceed stock
    if (isProductOutOfStock(product.id, newQty, allProducts)) {
      result.outOfStock = true
      result.message = "Adding more would exceed available stock"
    }

    // Update the quantity
    setValue(`items.${existingItemIndex}.quantity`, newQty.toString())

    // Recalculate amount
    const rate = Number.parseFloat(getValues(`items.${existingItemIndex}.rate`)) || 0
    setValue(`items.${existingItemIndex}.amount`, (newQty * rate).toFixed(2))

    // Clear the current row if it's empty (no ID set yet)
    if (!getValues(`items.${index}.id`)) {
      setValue(`items.${index}.name`, "")
      setValue(`items.${index}.code`, "")
    }

    result.existingItemIndex = existingItemIndex
    return result
  }

  // If product doesn't exist or we're updating the same item
  setValue(`items.${index}.id`, product.id)
  setValue(`items.${index}.name`, product.name)
  setValue(`items.${index}.code`, product.code || "")
  setValue(`items.${index}.rate`, product.price?.toString() || "0")

  // Calculate amount
  const quantity = Number.parseFloat(getValues(`items.${index}.quantity`)) || 1
  const rate = Number.parseFloat(product.price) || 0
  setValue(`items.${index}.amount`, (quantity * rate).toFixed(2))

  // Check if quantity would exceed stock
  if (isProductOutOfStock(product.id, quantity, allProducts)) {
    result.outOfStock = true
    result.message = "Quantity exceeds available stock"
  }

  return result
}

/**
 * Process a scanned barcode to add product
 * @param {string} code - Barcode or product code
 * @param {Array} allProducts - All available products
 * @param {Array} items - Current items array
 * @param {Function} getValues - Function to get form values
 * @param {Function} setValue - Function to set form values
 * @param {Function} append - Function to append new item
 * @param {number} fieldsLength - Current number of fields
 * @returns {Object} - Result object with success status and message
 */
export const processScannedBarcode = (code, allProducts, items, getValues, setValue, append, fieldsLength) => {
  if (!code || code.trim() === "") {
    return { success: false, message: "Invalid barcode", product: null }
  }

  // Find product by code in already loaded products
  const product = allProducts.find((p) => p.code && p.code.toLowerCase() === code.toLowerCase())

  if (!product) {
    return { success: false, message: "No product found with this code", product: null }
  }

  // Check if product already exists in the items array
  const existingItemIndex = items.findIndex((item) => item.id === product.id)
  const result = { success: true, message: "", product, existingItemIndex: -1, outOfStock: false }

  if (existingItemIndex !== -1) {
    // Product already exists, increment quantity by 1
    const currentQty = Number.parseFloat(getValues(`items.${existingItemIndex}.quantity`)) || 0
    const newQty = currentQty + 1

    // Check if adding one more would exceed stock
    if (isProductOutOfStock(product.id, newQty, allProducts)) {
      result.outOfStock = true
      result.message = "Adding more would exceed available stock"
    }

    // Update the quantity
    setValue(`items.${existingItemIndex}.quantity`, newQty.toString())

    // Recalculate amount
    const rate = Number.parseFloat(getValues(`items.${existingItemIndex}.rate`)) || 0
    setValue(`items.${existingItemIndex}.amount`, (newQty * rate).toFixed(2))

    result.existingItemIndex = existingItemIndex
  } else {
    // Product doesn't exist, prepare to add new row
    const newIndex = fieldsLength

    // Add new item
    append({
      id: product.id,
      code: product.code || "",
      name: product.name,
      quantity: "1",
      rate: product.price?.toString() || "0",
      amount: product.price?.toString() || "0",
    })

    // Check if quantity would exceed stock
    if (isProductOutOfStock(product.id, 1, allProducts)) {
      result.outOfStock = true
      result.message = "Product is out of stock"
    }

    result.newIndex = newIndex
  }

  return result
}
