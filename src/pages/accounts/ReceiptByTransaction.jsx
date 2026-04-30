"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, Printer, Share2, Loader2, Download, Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useParams, useNavigate } from "react-router-dom"
import { getTransactionById, sendWhatsappFile } from "@/services/api"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from "@react-pdf/renderer"
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut"
import { useProfile } from "@/hooks/use-profile"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import toast from "react-hot-toast"
import { formatDateWithTime } from "@/utils/customeDateFormate"

// Black and white PDF styles for landscape A5
const styles = StyleSheet.create({
  page: {
    padding: 12,
    fontFamily: "Helvetica",
    fontSize: 10,
    backgroundColor: "#ffffff",
    color: "#000000",
  },
  header: {
    marginBottom: 10,
    paddingBottom: 4,
    borderBottom: "2pt solid #000000",
  },
  companySection: {
    marginBottom: 4,
  },
  companyName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 4,
    textAlign: "center",
  },
  companyDetails: {
    fontSize: 9,
    color: "#000000",
    lineHeight: 1.3,
    textAlign: "center",
    marginBottom: 4,
  },
  receiptSection: {
    textAlign: "center",
    marginBottom: 6,
  },
  invoiceTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000000",
    textAlign: "center",
  },
  invoiceNumber: {
    fontSize: 11,
    color: "#000000",
    textAlign: "center",
    marginTop: 4,
  },
  billToSection: {
    marginBottom: 10,
    padding: 4,
    border: "1pt solid #000000",
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 6,
  },
  clientInfo: {
    fontSize: 10,
    lineHeight: 1.4,
    color: "#000000",
  },
  transactionDetails: {
    marginBottom: 10,
  },
  detailsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  detailItem: {
    flex: 1,
    marginRight: 6,
  },
  detailLabel: {
    fontSize: 9,
    color: "#000000",
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#000000",
  },
  amountSection: {
    marginTop: 10,
    padding: 4,
    border: "2pt solid #000000",
  },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  amountLabel: {
    fontSize: 11,
    color: "#000000",
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000000",
  },
  description: {
    marginTop: 10,
    padding: 4,
    border: "1pt solid #000000",
  },
  footer: {
    marginTop: 20,
    paddingTop: 4,
    borderTop: "1pt solid #000000",
    textAlign: "center",
    fontSize: 9,
    color: "#000000",
  },
  signature: {
    marginTop: 25,
    textAlign: "right",
    fontSize: 10,
  },
  signatureLine: {
    borderTop: "1pt solid #000000",
    width: 150,
    marginTop: 20,
    marginLeft: "auto",
  },
})

export const ReceiptPDF = ({ pdfData }) => {
  // Format balance to show actual value (positive or negative)
  const formatBalance = (balance) => {
    if (!balance && balance !== 0) return "0"
    return balance >= 0 ? `₹${balance}` : `₹${balance}`
  }

  return (
    <Document>
      <Page size={[420 , 595]} style={styles.page} orientation="landscape">
        {/* Header */}
        <View style={styles.header}>
          {/* Company Section */}
          <View style={styles.companySection}>
            <Text style={styles.companyName}>{pdfData.shop_name || "Your Business"}</Text>
            <Text style={styles.companyDetails}>
              {pdfData.shop_address || "Business Address"}
              {pdfData.shop_phone && `\nPhone: ${pdfData.shop_phone}`}
            </Text>
          </View>

          {/* Receipt Section */}
          <View style={styles.receiptSection}>
            <Text style={styles.invoiceTitle}>TRANSACTION RECEIPT</Text>
            <Text style={styles.invoiceNumber}>{pdfData.transaction_serial_number}</Text>
          </View>
        </View>

        {/* Bill To Section */}
        <View style={styles.billToSection}>
          <Text style={styles.sectionTitle}>Transaction Details</Text>
          <Text style={styles.clientInfo}>
            {pdfData.client_name && `Client: ${pdfData.client_name}\n`}
            {pdfData.client_phone && `Phone: ${pdfData.client_phone}\n`}
            Date: {pdfData.transaction_date ? new Date(pdfData.transaction_date).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            }) : "N/A"}
          </Text>
        </View>

        {/* Transaction Details */}
        <View style={styles.transactionDetails}>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Transaction Type</Text>
              <Text style={styles.detailValue}>{pdfData.transaction_type?.toUpperCase() || "N/A"}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Category</Text>
              <Text style={styles.detailValue}>
                {pdfData.transaction_category?.replace(/_/g, " ").toUpperCase() || "N/A"}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Balance</Text>
              <Text style={styles.detailValue}>{formatBalance(pdfData.balance)}</Text>
            </View>
          </View>
        </View>

        {/* Amount Section */}
        <View style={styles.amountSection}>
          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Transaction Amount:</Text>
            <Text style={styles.totalAmount}>₹{pdfData.transaction_amount || "0"}</Text>
          </View>
        </View>

        {/* Description */}
        {pdfData.transaction_description && (
          <View style={styles.description}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.clientInfo}>{pdfData.transaction_description}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your business!</Text>
          <Text>Generated on {new Date().toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}</Text>
        </View>

        {/* Signature */}
        <View style={styles.signature}>
          <View style={styles.signatureLine}></View>
          <Text>Authorized Signature</Text>
        </View>
      </Page>
    </Document>
  )
}

export default function ReceiptByTransaction() {
  const { storeId, transactionId } = useParams()
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [pdfBlob, setPdfBlob] = useState(null)
  const [copied, setCopied] = useState(false)
  const navigate = useNavigate()

  const { data: shopInfo } = useProfile(storeId)

  const {
    data: transaction,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["transaction", transactionId],
    queryFn: () => getTransactionById(transactionId),
    enabled: !!transactionId,
  })

  const getAccountYear = (date) => {
    const billDate = new Date(date)
    const month = billDate.getMonth()
    const year = billDate.getFullYear()
    return month < 3 ? year - 1 : year
  }

  useKeyboardShortcut({
    shortcuts: [
      {
        key: "backspace",
        action: () => {
          navigate(-1)
        },
      },
    ],
    enabled: true,
  })

  // Format balance to show actual value (positive or negative)
  const formatBalance = (balance) => {
    if (!balance && balance !== 0) return "0"
    return balance >= 0 ? `₹${balance}` : `₹${balance}`
  }

  const pdfData = {
    shop_name: shopInfo?.name,
    shop_address: shopInfo?.address,
    shop_phone: shopInfo?.phone_number,
    shop_logo: shopInfo?.logo,
    client_name: transaction?.associated_party?.name || transaction?.associated_store?.name,
    client_phone: transaction?.associated_party?.phone_number || transaction?.associated_store?.phone_number,
    transaction_date: formatDateWithTime(transaction?.date || transaction?.created_at),
    transaction_type: transaction?.type,
    transaction_category: transaction?.category,
    transaction_amount: transaction?.amount,
    transaction_description: transaction?.description,
    transaction_serial_number: `#AT/${getAccountYear(transaction?.date || transaction?.created_at)}/${transaction?.serial_number}`,
    balance: transaction?.associated_party?.balance || transaction?.associated_store?.balance,
  }

  const handlePrint = () => {
    const printContent = `
      <html>
        <head>
          <title>Transaction Receipt ${pdfData.transaction_serial_number}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            @page { 
              size: A5 landscape; 
              margin: 0.5in; 
            }
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              background: white;
              color: #000000;
            }
            .receipt { 
              width: 100%; 
              background: white;
              border: 2px solid #000000;
              border-radius: 0;
              overflow: hidden;
            }
            .header { 
              background: #ffffff;
              color: #000000; 
              padding: 20px;
              text-align: center;
              border-bottom: 2px solid #000000;
            }
            .company-name { 
              font-size: 24px; 
              font-weight: bold; 
              margin-bottom: 4px;
            }
            .receipt-title { 
              font-size: 16px; 
              font-weight: bold;
              margin-top: 10px;
            }
            .content { padding: 20px; }
            .section { margin-bottom: 20px; }
            .section-title { 
              font-size: 14px; 
              font-weight: bold; 
              color: #000000;
              margin-bottom: 10px;
              padding-bottom: 5px;
              border-bottom: 2px solid #000000;
            }
            .details-grid { 
              display: grid; 
              grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); 
              gap: 15px; 
              margin-bottom: 15px; 
            }
            .detail-item { }
            .detail-label { 
              font-size: 10px; 
              color: #000000; 
              margin-bottom: 3px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .detail-value { 
              font-size: 14px; 
              font-weight: 600; 
              color: #000000;
            }
            .amount-section { 
              background: #ffffff; 
              padding: 15px; 
              border: 2px solid #000000;
            }
            .amount-row { 
              display: flex; 
              justify-content: space-between; 
              align-items: center;
            }
            .amount-label { 
              font-size: 14px; 
              color: #000000;
            }
            .amount-value { 
              font-size: 20px; 
              font-weight: bold; 
              color: #000000;
            }
            .description { 
              background: #ffffff; 
              padding: 15px; 
              border: 1px solid #000000;
            }
            .footer { 
              text-align: center; 
              margin-top: 20px; 
              padding-top: 15px;
              border-top: 1px solid #000000;
              color: #000000;
            }
            @media print {
              body { margin: 0; }
              .receipt { border: none; box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="header">
              <div class="company-name">${pdfData.shop_name || "Your Business"}</div>
              <div style="font-size: 12px; margin-top: 5px;">${pdfData.shop_address || "Business Address"}</div>
              ${pdfData.shop_phone ? `<div style="font-size: 12px;">Phone: ${pdfData.shop_phone}</div>` : ""}
              <div class="receipt-title">TRANSACTION RECEIPT</div>
              <div style="margin-top: 5px; font-size: 12px;">${pdfData.transaction_serial_number}</div>
            </div>
            <div class="content">
              <div class="section">
                <div class="section-title">Transaction Information</div>
                <div class="details-grid">
                  <div class="detail-item">
                    <div class="detail-label">Date</div>
                    <div class="detail-value">${new Date(transaction?.date).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}</div>
                  </div>
                  <div class="detail-item">
                    <div class="detail-label">Type</div>
                    <div class="detail-value">${transaction?.type?.toUpperCase()}</div>
                  </div>
                  <div class="detail-item">
                    <div class="detail-label">Category</div>
                    <div class="detail-value">${transaction?.category?.replace(/_/g, " ").toUpperCase()}</div>
                  </div>
                  <div class="detail-item">
                    <div class="detail-label">Balance</div>
                    <div class="detail-value">${formatBalance(transaction?.associated_party?.balance || transaction?.associated_store?.balance)}</div>
                  </div>
                </div>
              </div>
              
              ${
                transaction?.associated_party
                  ? `
                <div class="section">
                  <div class="section-title">Party Information</div>
                  <div class="details-grid">
                    <div class="detail-item">
                      <div class="detail-label">Name</div>
                      <div class="detail-value">${transaction.associated_party.name}</div>
                    </div>
                    <div class="detail-item">
                      <div class="detail-label">Phone</div>
                      <div class="detail-value">${transaction.associated_party.phone_number}</div>
                    </div>
                  </div>
                </div>
              `
                  : ""
              }
              
              <div class="section">
                <div class="amount-section">
                  <div class="amount-row">
                    <span class="amount-label">Transaction Amount</span>
                    <span class="amount-value">₹${transaction?.amount}</span>
                  </div>
                </div>
              </div>
              
              ${
                transaction?.description
                  ? `
                <div class="section">
                  <div class="section-title">Description</div>
                  <div class="description">
                    ${transaction.description}
                  </div>
                </div>
              `
                  : ""
              }
              
              <div class="footer">
                <p>Thank you for your business!</p>
                <p style="font-size: 10px; margin-top: 5px;">Generated on ${new Date().toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}</p>
                <div style="margin-top: 30px; text-align: right;">
                  <div style="border-top: 1px solid #000000; width: 150px; margin-left: auto; margin-bottom: 5px;"></div>
                  <span style="font-size: 12px;">Authorized Signature</span>
                </div>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              };
            };
          </script>
        </body>
      </html>
    `

    const printWindow = window.open("", "_blank")
    printWindow.document.write(printContent)
    printWindow.document.close()
  }

  const generatePDFBlob = async () => {
    setIsGeneratingPDF(true)
    console.log(pdfData)
    try {
      const { pdf } = await import("@react-pdf/renderer")
      const blob = await pdf(<ReceiptPDF pdfData={pdfData} />).toBlob()
      return blob
    } catch (error) {
      console.error("Error generating PDF:", error)
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleShare = async () => {
    setIsShareModalOpen(true)
    if (!pdfBlob) {
      await generatePDFBlob()
    }
  }

  const handleWhatsAppShare = async () => {
    const pdf = await generatePDFBlob()
    const pdfFile = new File([pdf], `AT/${getAccountYear(transaction?.date || transaction?.created_at)}/${transaction?.serial_number}.pdf`, {
      type: "application/pdf",
    });
    await sendWhatsappFile(transaction?.associated_party?.id || transaction?.associated_store?.id, {file:pdfFile ,file_name:`AT/${getAccountYear(transaction?.date || transaction?.created_at)}/${transaction?.serial_number}.pdf`}).then(() => {
      toast.success("Receipt sent to WhatsApp")
     console.log("success")
    }).catch((error) => {
      toast.error("Failed to send receipt to WhatsApp")
      console.log(error)
    })
    setIsShareModalOpen(false)
  }

  const handleCopyLink = () => {
    const receiptUrl = window.location.href
    navigator.clipboard.writeText(receiptUrl)
    setCopied(true)
   
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-red-500">Error loading transaction: {error.message}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-8">
          <Button variant="outline" onClick={() => navigate(-1)} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          <div className="flex gap-3">
            <Button variant="outline" onClick={handlePrint} className="flex items-center gap-2">
              <Printer className="h-4 w-4" />
              Print
            </Button>

            <PDFDownloadLink
              document={<ReceiptPDF pdfData={pdfData} />}
              fileName={`${transaction?.serial_number || "receipt"}.pdf`}
            >
              {({ loading }) => (
                <Button variant="outline" className="flex items-center gap-2" disabled={loading}>
                  <Download className="h-4 w-4" />
                  {loading ? "Generating..." : "Download PDF"}
                </Button>
              )}
            </PDFDownloadLink>

            <Button
              onClick={handleShare}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
              disabled={isGeneratingPDF}
            >
              <Share2 className="h-4 w-4" />
              {isGeneratingPDF ? "Preparing..." : "Share"}
            </Button>
          </div>
        </div>

        {/* Receipt Card */}
        <Card className="shadow-lg border-0 overflow-hidden">
          {/* Header */}
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold mb-2">{shopInfo?.name || "Your Business"}</h1>
                <p className="text-blue-100 text-sm">
                  {shopInfo?.address || "Business Address"}
                  {shopInfo?.phone_number && ` • Phone: ${shopInfo.phone_number}`}
                </p>
              </div>
              <div className="text-right">
                <h2 className="text-xl font-bold">TRANSACTION RECEIPT</h2>
                <p className="text-blue-100 mt-1">{pdfData.transaction_serial_number}</p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-8">
            {/* Transaction Details Section */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-gray-200">
                Transaction Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Date</p>
                  <p className="font-semibold text-gray-900">{new Date(transaction?.date).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Type</p>
                  <Badge variant={transaction?.type === "credit" ? "default" : "destructive"} className="font-medium">
                    {transaction?.type?.toUpperCase()}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Category</p>
                  <p className="font-semibold text-gray-900">
                    {transaction?.category?.replace(/_/g, " ").toUpperCase()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Balance</p>
                  <p className="font-semibold text-gray-900">
                    {formatBalance(transaction?.associated_party?.balance || transaction?.associated_store?.balance)}
                  </p>
                </div>
              </div>
            </div>

            {/* Party Information */}
            {transaction?.associated_party && (
              <>
                <Separator className="my-6" />
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-gray-200">
                    Party Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Name</p>
                      <p className="font-semibold text-gray-900">{transaction.associated_party.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Phone Number</p>
                      <p className="font-semibold text-gray-900">{transaction.associated_party.phone_number}</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Amount Section */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-lg mb-8">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-gray-700">Transaction Amount</span>
                <span
                  className={`text-3xl font-bold ${transaction?.type === "credit" ? "text-green-600" : "text-red-600"}`}
                >
                  ₹{transaction?.amount}
                </span>
              </div>
            </div>

            {/* Description */}
            {transaction?.description && (
              <>
                <Separator className="my-6" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-gray-200">
                    Description
                  </h3>
                  <div className="bg-gray-50 p-4 rounded-lg border">
                    <p className="text-gray-700 whitespace-pre-wrap">{transaction.description}</p>
                  </div>
                </div>
              </>
            )}

            {/* Footer */}
            <div className="mt-12 pt-6 border-t border-gray-200 text-center text-gray-500">
              <p className="mb-2">Thank you for your business!</p>
              <p className="text-sm">Generated on {new Date().toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}</p>
            </div>
          </CardContent>
        </Card>

        {/* Share Dialog */}
        <Dialog open={isShareModalOpen} onOpenChange={setIsShareModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5" />
                Share Receipt
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {isGeneratingPDF ? (
                <div className="flex flex-col items-center gap-3 py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <p className="text-gray-600">Preparing receipt for sharing...</p>
                </div>
              ) : (
                <>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Receipt Details</h4>
                    <p className="text-sm text-gray-600">
                      {pdfData.transaction_serial_number} • ₹{transaction?.amount} •{" "}
                      {new Date(transaction?.date).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <Button
                      onClick={handleWhatsAppShare}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                      disabled={isGeneratingPDF}
                    >
                      <Share2 className="h-4 w-4 mr-2" />
                      Share on WhatsApp
                    </Button>

                    <Button onClick={handleCopyLink} variant="outline" className="w-full">
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-green-600" />
                          Link Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Receipt Link
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsShareModalOpen(false)} className="w-full">
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
