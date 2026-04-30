import { saveAs } from "file-saver";
import { pdf } from "@react-pdf/renderer";
import InvoicePDFTemplate from "../components/invoice/invoice-pdf-a4-template";
import InvoiceA5PDFTemplate from "../components/invoice/invoice-pdf-a5-template";
import StockTransferItemsPDFTemplate from "../components/stock-transfer/StockTransferItemsPDFTemplate";

// Function to generate PDF using ReactPDF
export const generatePDF = async (invoiceData, size) => {
  try {
    // Create the PDF document
    let pdfDocument;
    if (size === "A4") {
      pdfDocument = <InvoicePDFTemplate data={invoiceData} />;
    } else if (size === "A5") {
      pdfDocument = <InvoiceA5PDFTemplate data={invoiceData} />;
    }
    // Generate PDF blob
    console.log(pdfDocument);
    const blob = await pdf(pdfDocument).toBlob();
    return blob;
  } catch (error) {
    console.error("Error generating PDF:", error);
    throw error;
  }
};

// Function to download the PDF
export const downloadPDF = async (invoiceData, fileName, size) => {
  try {
    const pdfBlob = await generatePDF(invoiceData, size);
    saveAs(pdfBlob, fileName);
  } catch (error) {
    console.error("Error downloading PDF:", error);
    throw error;
  }
};

// Function to open PDF in a new window for printing
export const printPDF = async (invoiceData, fileName, size) => {
  try {
    const pdfBlob = await generatePDF(invoiceData, size);

    // Create a URL for the blob
    const url = URL.createObjectURL(pdfBlob);

    // Open in a new window
    const newWindow = window.open(url, "_blank");

    if (!newWindow) {
      throw new Error("Could not open print window. Please check your popup blocker settings.");
    }

    // Clean up the URL when the window is closed
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  } catch (error) {
    console.error("Error printing PDF:", error);
    throw error;
  }
};

// --- Stock Transfer PDF helpers ---
export const generateStockTransferPDF = async (data, options = { showPrices: true }) => {
  try {
    const pdfDocument = (
      <StockTransferItemsPDFTemplate data={data} showPrices={options.showPrices} />
    );
    const blob = await pdf(pdfDocument).toBlob();
    return blob;
  } catch (error) {
    console.error("Error generating Stock Transfer PDF:", error);
    throw error;
  }
};

export const downloadStockTransferPDF = async (data, fileName, options) => {
  const blob = await generateStockTransferPDF(data, options);
  saveAs(blob, fileName);
};

export const printStockTransferPDF = async (data, options) => {
  const blob = await generateStockTransferPDF(data, options);
  const url = URL.createObjectURL(blob);
  const newWindow = window.open(url, "_blank");
  if (!newWindow) {
    throw new Error("Could not open print window. Please check your popup blocker settings.");
  }
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
