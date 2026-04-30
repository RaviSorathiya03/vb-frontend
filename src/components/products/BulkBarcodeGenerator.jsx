"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom" // Import useNavigate
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Printer, Search, ArrowLeft } from "lucide-react"
import { formatBarcodeFromProductId } from "@/utils/barcodeUtils"

// Mock data for demonstration
const mockProducts = [
  { id: "1", name: "Product 1", sellingPrice: 100, stock: 50 },
  { id: "2", name: "Product 2", sellingPrice: 200, stock: 30 },
  { id: "3", name: "Product 3", sellingPrice: 150, stock: 20 },
  { id: "4", name: "Product 4", sellingPrice: 120, stock: 40 },
  { id: "5", name: "Product 5", sellingPrice: 180, stock: 25 },
]

export default function BulkBarcodeGenerator() {
  const navigate = useNavigate() // Initialize useNavigate
  const [products, setProducts] = useState(mockProducts)
  const [selectedProducts, setSelectedProducts] = useState({})
  const [quantities, setQuantities] = useState({})
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredProducts, setFilteredProducts] = useState(products)

  // Rest of the component logic remains the same
  useEffect(() => {
    // Initialize quantities
    const initialQuantities = {}
    products.forEach((product) => {
      initialQuantities[product.id] = 1
    })
    setQuantities(initialQuantities)

    // Filter products based on search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      setFilteredProducts(
        products.filter(
          (product) => product.name.toLowerCase().includes(query) || product.id.toString().includes(query),
        ),
      )
    } else {
      setFilteredProducts(products)
    }
  }, [products, searchQuery])

  const handleSelectAll = (checked) => {
    const newSelected = {}
    filteredProducts.forEach((product) => {
      newSelected[product.id] = checked
    })
    setSelectedProducts(newSelected)
  }

  const handleSelectProduct = (productId, checked) => {
    setSelectedProducts({
      ...selectedProducts,
      [productId]: checked,
    })
  }

  const handleQuantityChange = (productId, value) => {
    setQuantities({
      ...quantities,
      [productId]: Number.parseInt(value) || 1,
    })
  }

  const handlePrint = () => {
    // Get selected products
    const selectedProductIds = Object.keys(selectedProducts).filter((id) => selectedProducts[id])

    if (selectedProductIds.length === 0) {
      alert("Please select at least one product")
      return
    }

    // Create print window
    const printWindow = window.open("", "_blank")

    // Generate HTML content with barcodes
    let printContent = `
      <html>
        <head>
          <title>Print Barcodes</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 10px;
            }
            .barcode-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 10px;
            }
            .barcode-container {
              padding: 10px;
              border: 1px dashed #ccc;
              text-align: center;
              page-break-inside: avoid;
            }
            .barcode-product-name {
              font-size: 12px;
              margin: 5px 0;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .barcode-price {
              font-weight: bold;
              font-size: 14px;
              margin: 5px 0;
            }
            @media print {
              body {
                margin: 0;
                padding: 0;
              }
            }
          </style>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
        </head>
        <body>
          <div class="barcode-grid">
    `

    // Add barcodes for each selected product
    selectedProductIds.forEach((productId) => {
      const product = products.find((p) => p.id === productId)
      const quantity = quantities[productId] || 1
      const barcodeValue = formatBarcodeFromProductId(productId)

      for (let i = 0; i < quantity; i++) {
        printContent += `
          <div class="barcode-container">
            <div class="barcode-product-name">${product.name}</div>
            <svg class="barcode" id="barcode-${productId}-${i}"></svg>
            <div class="barcode-price">₹${product.sellingPrice}</div>
          </div>
        `
      }
    })

    printContent += `
          </div>
          <script>
            window.onload = function() {
    `

    // Add script to generate barcodes
    selectedProductIds.forEach((productId) => {
      const quantity = quantities[productId] || 1
      const barcodeValue = formatBarcodeFromProductId(productId)

      for (let i = 0; i < quantity; i++) {
        printContent += `
          JsBarcode("#barcode-${productId}-${i}", "${barcodeValue}", {
            format: "CODE128",
            lineColor: "#000",
            width: 2,
            height: 50,
            displayValue: true,
            fontSize: 12,
            margin: 10
          });
        `
      }
    })

    printContent += `
              setTimeout(function() {
                window.print();
                window.close();
              }, 500);
            };
          </script>
        </body>
      </html>
    `

    printWindow.document.write(printContent)
    printWindow.document.close()
  }

  // Simple function to navigate back to products page
  const goBackToProducts = () => {
    navigate("/products")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bulk Barcode Generator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search products..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={handlePrint} disabled={Object.values(selectedProducts).every((v) => !v)}>
            <Printer className="mr-2 h-4 w-4" />
            Print Selected
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={filteredProducts.length > 0 && filteredProducts.every((p) => selectedProducts[p.id])}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Quantity</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedProducts[product.id] || false}
                      onCheckedChange={(checked) => handleSelectProduct(product.id, checked)}
                    />
                  </TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>₹{product.sellingPrice}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                       
                      min="1"
                      max="100"
                      value={quantities[product.id] || 1}
                      onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                      className="w-20"
                    />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No products found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="flex justify-between">
        {/* Simple button that uses the navigate function */}
        <Button variant="outline" onClick={goBackToProducts}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
      </CardFooter>
    </Card>
  )
}

