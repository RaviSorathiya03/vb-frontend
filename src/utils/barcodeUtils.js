/**
 * Formats a product ID into a standardized barcode format
 * @param {string|number} productId - The product ID to format
 * @returns {string} - Formatted barcode string
 */

  
  /**
   * Extracts a product ID from a barcode
   * @param {string} barcode - The scanned barcode
   * @returns {string|null} - The extracted product ID or null if invalid format
   */
  export const extractProductIdFromBarcode = (barcode) => {
    // Check if barcode has the expected format
    if (!barcode || typeof barcode !== "string") return null
  
    // If using the prefix format from above
    if (barcode.startsWith("RT")) {
      // Remove prefix and leading zeros
      return barcode.substring(2).replace(/^0+/, "")
    }
  
    // If it's just a numeric barcode, return as is
    if (/^\d+$/.test(barcode)) {
      return barcode
    }
  
    return null
  }
  
  
export function formatBarcodeFromProductId(productId) {
  // If it's a product code (1-2 letters + 3-4 numbers, total length 5)
  if (typeof productId === "string" && isValidProductCode(productId)) {
    // For product codes, return as is - they're already in the optimal format
    return productId
  }

  // If it's a UUID (check for standard UUID format with hyphens)
  if (
    typeof productId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId)
  ) {
    // Create a numeric representation (good for some barcode types)
    const numericId = Number.parseInt(productId.replace(/-/g, "").substring(0, 8), 16)
    return numericId.toString().padStart(10, "0")
  }

  // If it's not a UUID or product code, return as is
  return productId.toString()
}

/**
 * Validates if a string matches the product code format:
 * 1-2 letters followed by 3-4 numbers (total length 5)
 */
export function isValidProductCode(code) {
  if (!code || typeof code !== "string") return false

  // Check if code is exactly 5 characters
  if (code.length !== 5) return false

  // Check if first 1-2 characters are letters and the rest are numbers
  const letterPart = code.substring(0, 2)
  const numberPart = code.substring(2)

  // Check if first part contains only letters
  const hasOnlyLetters = /^[A-Za-z]+$/.test(letterPart)

  // Check if second part contains only numbers
  const hasOnlyNumbers = /^[0-9]+$/.test(numberPart)

  return hasOnlyLetters && hasOnlyNumbers && numberPart.length >= 3
}

/**
 * Creates a compact hash from a UUID
 * This produces a shorter string that's still unique enough for most purposes
 */
export function createCompactId(uuid) {
  if (!uuid) return ""

  // Remove hyphens
  const cleanUuid = uuid.replace(/-/g, "")

  // Take parts from different sections of the UUID to maintain uniqueness
  return cleanUuid.substring(0, 6) + cleanUuid.substring(12, 16) + cleanUuid.substring(28, 32)
}

