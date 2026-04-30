import JsBarcode from "jsbarcode"

export const generateBarcode = (value) => {
  const canvas = document.createElement("canvas")
  JsBarcode(canvas, value, {
    format: "CODE128",
    width: 2,
    height: 100,
    displayValue: true,
  })
  return canvas.toDataURL("image/png")
}

export const generateProductBarcode = (product) => {
  // Generate a unique barcode value (you might want to use a different format)
  const barcodeValue = `P${product.id.toString().padStart(8, "0")}`
  return generateBarcode(barcodeValue)
}

export const scanBarcode = async (file) => {
  try {
    // You'll need to implement or use a barcode scanning library here
    // This is a placeholder for the scanning logic
    const formData = new FormData()
    formData.append("image", file)

    const response = await fetch("/api/barcode/scan", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Failed to scan barcode")
    }

    return await response.json()
  } catch (error) {
    console.error("Barcode scan error:", error)
    throw error
  }
}

