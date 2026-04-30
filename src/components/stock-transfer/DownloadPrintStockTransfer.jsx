"use client";
import { Button } from "@/components/ui/button";
import { FileDown, Printer } from "lucide-react";
import { downloadStockTransferPDF, printStockTransferPDF } from "@/utils/pdf-utils";

// Props:
// - stockTransfer: object with sale_transaction or purchase_transaction shape like in StockTransferById
// - header: { transferNo, date, fromStore, toStore, totalAmount }
// - showPrices: boolean
export default function DownloadPrintStockTransfer({ header, products, showPrices = true }) {
  const handleDownload = async () => {
    const fileName = `${header?.transferNo || "Stock-Transfer"}.pdf`;
    await downloadStockTransferPDF(
      {
        transferNo: header?.transferNo,
        date: header?.date,
        fromStore: header?.fromStore,
        toStore: header?.toStore,
        totalAmount: header?.totalAmount,
        products: products || [],
      },
      fileName,
      { showPrices }
    );
  };

  const handlePrint = async () => {
    await printStockTransferPDF(
      {
        transferNo: header?.transferNo,
        date: header?.date,
        fromStore: header?.fromStore,
        toStore: header?.toStore,
        totalAmount: header?.totalAmount,
        products: products || [],
      },
      { showPrices }
    );
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" className="h-8" onClick={handleDownload}>
        <FileDown className="h-3.5 w-3.5 mr-1" />
        <span>Download</span>
      </Button>
      <Button variant="outline" size="sm" className="h-8" onClick={handlePrint}>
        <Printer className="h-3.5 w-3.5 mr-1" />
        <span>Print</span>
      </Button>
    </div>
  );
}

