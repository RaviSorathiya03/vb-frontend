import { jsPDF } from "jspdf"
import "jspdf-autotable"

export const generateBillPDF = (billData) => {
  const doc = new jsPDF()

  // Add header
  doc.setFontSize(20)
  doc.text("HARDWARE NAME", 105, 15, { align: "center" })
  doc.setFontSize(10)
  doc.text("NR. MORBI JAKATNAKA, MORBI ROAD, RAJKOT", 105, 22, { align: "center" })

  // Add invoice type
  doc.setFontSize(10)
  doc.text("Debit Memo", 20, 30)
  doc.text("TAX INVOICE", 105, 30, { align: "center" })
  doc.text("ORIGINAL", 190, 30, { align: "right" })

  // Add line
  doc.line(20, 32, 190, 32)

  // Add client details
  doc.setFontSize(10)
  doc.text(`To: ${billData.clientName}`, 20, 40)
  doc.text(`GSTIN No: ${billData.clientGst || "27AYEPJ8173D2ZC"}`, 20, 45)

  // Add invoice details
  doc.text(`Invoice No.: ${billData.billNo}`, 150, 40)
  doc.text(`Date: ${new Date(billData.date).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}`, 150, 45)

  // Add items table
  const tableColumn = ["Sr.", "PRODUCT NAME", "UNIT", "QTY", "PRICE", "GST", "AMOUNT"]
  const tableRows = billData.items.map((item, index) => [
    index + 1,
    item.name,
    item.unit || "PIECE",
    item.quantity,
    `₹${item.rate}`,
    `${item.gst || 0}%`,
    `₹${item.amount}`,
  ])

  doc.autoTable({
    startY: 55,
    head: [tableColumn],
    body: tableRows,
    theme: "grid",
    headStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 10 }, // Sr.
      1: { cellWidth: 50 }, // PRODUCT NAME
      2: { cellWidth: 20 }, // UNIT
      3: { cellWidth: 15, halign: "right" }, // QTY
      4: { cellWidth: 25, halign: "right" }, // PRICE
      5: { cellWidth: 20, halign: "right" }, // GST
      6: { cellWidth: 30, halign: "right" }, // AMOUNT
    },
  })

  // Add totals
  const finalY = doc.lastAutoTable.finalY + 10

  doc.text("Page Total:", 150, finalY)
  doc.text(`₹${billData.subtotal}`, 190, finalY, { align: "right" })

  doc.text("Sub Total:", 150, finalY + 7)
  doc.text(`₹${billData.subtotal}`, 190, finalY + 7, { align: "right" })

  doc.text("Tax Amount:", 150, finalY + 14)
  doc.text(`₹${billData.gstAmount}`, 190, finalY + 14, { align: "right" })

  // Add line
  doc.line(150, finalY + 16, 190, finalY + 16)

  doc.setFont(undefined, "bold")
  doc.text("Grand Total:", 150, finalY + 22)
  doc.text(`₹${billData.amount}`, 190, finalY + 22, { align: "right" })
  doc.setFont(undefined, "normal")

  // Add footer
  doc.text("For Vibhuti Hardware", 150, finalY + 40)
  doc.text("(Authorised Signatory)", 150, finalY + 50)

  doc.text("Page no.: 1/1", 105, 280, { align: "center" })

  return doc
}

export const generateLedgerPDF = (clientData, transactions) => {
  const doc = new jsPDF()

  // Add header
  doc.setFontSize(20)
  doc.text("Client Ledger", 105, 15, { align: "center" })

  // Add client details
  doc.setFontSize(12)
  doc.text(`Client: ${clientData.name}`, 20, 30)
  doc.text(`Company: ${clientData.company}`, 20, 40)
  doc.text(`Period: ${new Date().toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}`, 20, 50)

  // Add transactions table
  const tableColumn = ["Date", "Description", "Debit", "Credit", "Balance"]
  const tableRows = transactions.map((trans) => [
    new Date(trans.date).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            }),
    trans.description,
    trans.debit || "-",
    trans.credit || "-",
    trans.balance,
  ])

  doc.autoTable({
    startY: 70,
    head: [tableColumn],
    body: tableRows,
  })

  return doc
}

