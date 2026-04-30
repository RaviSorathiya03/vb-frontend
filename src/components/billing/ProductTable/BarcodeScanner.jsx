"use client"

import { useEffect, useState } from "react"
import { ShoppingCart } from "lucide-react"

/**
 * Barcode scanner component that listens for barcode input
 */
export default function BarcodeScanner({ onScan }) {
  const [barcodeBuffer, setBarcodeBuffer] = useState("")
  const [lastScanTime, setLastScanTime] = useState(0)

  // Barcode scanner detection
  useEffect(() => {
    const handleKeyDown = async (e) => {
      // Only process if not in an input field
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        return
      }

      const currentTime = new Date().getTime()

      // If Enter key is pressed and we have content in buffer, process as barcode
      if (e.key === "Enter" && barcodeBuffer) {
        e.preventDefault()
        await onScan(barcodeBuffer)
        setBarcodeBuffer("")
        return
      }

      // If it's a rapid keystroke (typical of scanner) or continuing a scan
      if (e.key.length === 1 && (currentTime - lastScanTime < 50 || barcodeBuffer)) {
        // Add character to buffer
        setBarcodeBuffer((prev) => prev + e.key)
        setLastScanTime(currentTime)
      } else if (e.key.length === 1) {
        // Start new buffer
        setBarcodeBuffer(e.key)
        setLastScanTime(currentTime)
      }
    }

    document.addEventListener("keydown", handleKeyDown)

    // Clear buffer if no input for a while
    const clearBufferInterval = setInterval(() => {
      if (barcodeBuffer && new Date().getTime() - lastScanTime > 500) {
        setBarcodeBuffer("")
      }
    }, 500)

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      clearInterval(clearBufferInterval)
    }
  }, [barcodeBuffer, lastScanTime, onScan])

  // Only render if there's something in the buffer
  if (!barcodeBuffer) return null

  return (
    <div className="fixed top-4 right-4 bg-blue-100 border border-blue-300 text-primary px-4 py-2 rounded-md shadow-md z-50 flex items-center">
      <ShoppingCart className="h-4 w-4 mr-2 animate-pulse" />
      <span>Scanning: {barcodeBuffer}</span>
    </div>
  )
}
