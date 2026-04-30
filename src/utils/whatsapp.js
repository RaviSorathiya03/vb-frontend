// WhatsApp Business API integration
export const sendWhatsAppMessage = async (phoneNumber, message) => {
    try {
      // Replace with your WhatsApp Business API endpoint
      const response = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber,
          message,
        }),
      })
  
      if (!response.ok) {
        throw new Error("Failed to send WhatsApp message")
      }
  
      return await response.json()
    } catch (error) {
      console.error("WhatsApp send error:", error)
      throw error
    }
  }
  
  export const sendBillToWhatsApp = async (phoneNumber, billData) => {
    const message = `
  Dear ${billData.clientName},
  
  Your bill #${billData.billNumber} for ₹${billData.totalAmount} has been generated.
  
  Details:
  Date: ${new Date(billData.date).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
  Items: ${billData.items.length}
  Subtotal: ₹${billData.subtotal}
  ${billData.gst ? `GST (${billData.gstRate}%): ₹${billData.gstAmount}` : ""}
  Total: ₹${billData.totalAmount}
  
  Thank you for your business!
  `
  
    return sendWhatsAppMessage(phoneNumber, message)
  }
  
  export const sendPaymentReminder = async (phoneNumber, dueAmount, dueDate) => {
    const message = `
  Payment Reminder:
  Outstanding Amount: ₹${dueAmount}
  Due Date: ${new Date(dueDate).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
  
  Please arrange the payment at your earliest convenience.
  `
  
    return sendWhatsAppMessage(phoneNumber, message)
  }
  
  export const sendLowStockAlert = async (phoneNumber, product) => {
    const message = `
  Low Stock Alert:
  Product: ${product.name}
  Current Stock: ${product.stock}
  Low Stock Threshold: ${product.lowStockAlert}
  
  Please reorder soon.
  `
  
    return sendWhatsAppMessage(phoneNumber, message)
  }
  
  