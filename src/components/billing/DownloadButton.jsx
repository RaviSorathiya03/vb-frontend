"use client"
import { Button } from "@/components/ui/button"
import { FileDown } from "lucide-react"
import { downloadBillAsHTML } from "@/utils/htmlToPdf"

export default function DownloadButton({ bill }) {
  const handleDownload = () => {
    downloadBillAsHTML(bill)
  }

  return (
    <Button onClick={handleDownload}>
      <FileDown className="mr-2 h-4 w-4" />
      Download Bill
    </Button>
  )
}

