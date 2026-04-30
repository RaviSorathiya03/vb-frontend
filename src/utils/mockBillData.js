// This file provides a mock bill structure for testing
export const createMockBill = (bill) => {
    return {
      ...bill,
      clientGst: bill.clientGst || "27AYEPJ8173D2ZC",
      subtotal: bill.subtotal || bill.amount,
      gstAmount: bill.gstAmount || (bill.gstType === "GST" ? Math.round(bill.amount * 0.18) : 0),
      items: bill.items || [
        {
          name: "Product Item",
          quantity: 1,
          rate: bill.amount,
          gst: bill.gstType === "GST" ? 18 : 0,
          amount: bill.amount,
          unit: "PIECE",
        },
      ],
    }
  }
  
  