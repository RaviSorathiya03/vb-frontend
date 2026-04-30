"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Barcode, X } from "lucide-react"
import { extractProductIdFromBarcode } from "@/utils/barcodeUtils"

export default function BarcodeScanner({ onProductScanned }) {
  const [barcode, setBarcode] = useState("")
  const [isScanning, setIsScanning] = useState(false)
  const [scanError, setScanError] = useState("")
  const inputRef = useRef(null)

  // Focus the input when scanning is enabled
  useEffect(() => {
    if (isScanning && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isScanning])

  const handleScan = () => {
    if (!barcode) {
      setScanError("Please enter a barcode")
      return
    }

    setScanError("")
    const productId = extractProductIdFromBarcode(barcode)

    if (!productId) {
      setScanError("Invalid barcode format")
      return
    }

    // Call the parent component's handler with the product ID
    onProductScanned(productId)

    // Clear the input for the next scan
    setBarcode("")
  }

  const handleKeyDown = (e) => {
    // Submit on Enter key
    if (e.key === "Enter") {
      e.preventDefault()
      handleScan()
    }
  }

  const toggleScanning = () => {
    setIsScanning(!isScanning)
    setScanError("")
    setBarcode("")

    // Focus the input when enabling scanning
    if (!isScanning && inputRef.current) {
      setTimeout(() => {
        inputRef.current.focus()
      }, 100)
    }
  }

  return (
    <Card className={isScanning ? "border-primary" : ""}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Barcode Scanner</CardTitle>
      </CardHeader>
      <CardContent>
        {isScanning ? (
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                type="text"
                placeholder="Scan or enter barcode..."
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1"
                autoFocus
              />
              <Button variant="outline" size="icon" onClick={() => setBarcode("")}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {scanError && <p className="text-destructive text-sm">{scanError}</p>}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Click the button below to start scanning product barcodes.</p>
        )}
      </CardContent>
      <CardFooter>
        <Button variant={isScanning ? "secondary" : "default"} className="w-full" onClick={toggleScanning}>
          <Barcode className="mr-2 h-4 w-4" />
          {isScanning ? "Cancel Scanning" : "Start Scanning"}
        </Button>
      </CardFooter>
    </Card>
  )
}

