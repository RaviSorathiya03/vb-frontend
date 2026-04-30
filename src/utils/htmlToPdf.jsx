export const downloadBillAsHTML = (bill) => {
    // Create a new window
    const printWindow = window.open("", "_blank")
  
    // Generate the HTML content
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bill ${bill.billNo}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
          }
          .bill-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            border: 1px solid #ddd;
          }
          .header {
            text-align: center;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
            margin-bottom: 20px;
          }
          .invoice-type {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 15px;
          }
          .client-details {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            font-size: 14px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
          }
          th {
            background-color: #f2f2f2;
            font-size: 12px;
          }
          td {
            font-size: 12px;
          }
          .text-right {
            text-align: right;
          }
          .totals {
            border-top: 1px solid #ddd;
            padding-top: 10px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 5px 0;
            font-size: 12px;
          }
          .grand-total {
            font-weight: bold;
            border-top: 1px solid #ddd;
            margin-top: 5px;
            padding-top: 5px;
          }
          .footer {
            margin-top: 50px;
          }
          .signature {
            text-align: right;
            font-size: 12px;
          }
          .page-number {
            text-align: center;
            font-size: 12px;
            margin-top: 30px;
          }
          @media print {
            body {
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
          }
        </style>
      </head>
      <body>
        <div class="bill-container">
          <div class="header">
            <h1 style="font-size: 20px; margin-bottom: 5px;">HARDWARE NAME</h1>
            <p style="font-size: 12px; margin: 0;">NR. MORBI JAKATNAKA, MORBI ROAD, RAJKOT</p>
          </div>
          
          <div class="invoice-type">
            <span>Debit Memo</span>
            <span>TAX INVOICE</span>
            <span>ORIGINAL</span>
          </div>
          
          <div class="client-details">
            <div>
              <p><strong>To:</strong> ${bill.clientName}</p>
              <p><strong>GSTIN No:</strong> ${bill.clientGst || "27AYEPJ8173D2ZC"}</p>
            </div>
            <div>
              <p><strong>Invoice No.:</strong> ${bill.billNo}</p>
              <p><strong>Date:</strong> ${new Date(bill.date).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}</p>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th style="width: 5%;">Sr.</th>
                <th style="width: 35%;">PRODUCT NAME</th>
                <th style="width: 10%;">UNIT</th>
                <th style="width: 10%; text-align: right;">QTY</th>
                <th style="width: 15%; text-align: right;">PRICE</th>
                <th style="width: 10%; text-align: right;">GST</th>
                <th style="width: 15%; text-align: right;">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              ${(
                bill.items || [
                  {
                    name: "Product Item",
                    quantity: 1,
                    rate: bill.amount || 0,
                    gst: bill.gstType === "GST" ? 18 : 0,
                    amount: bill.amount || 0,
                    unit: "PIECE",
                  },
                ]
              )
                .map(
                  (item, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${item.name || "Product"}</td>
                  <td>${item.unit || "PIECE"}</td>
                  <td class="text-right">${item.quantity || 1}</td>
                  <td class="text-right">₹${item.rate || 0}</td>
                  <td class="text-right">${item.gst || 0}%</td>
                  <td class="text-right">₹${item.amount || 0}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
          
          <div class="totals">
            <div class="total-row">
              <span>Page Total</span>
              <span>₹${bill.subtotal || bill.amount || 0}</span>
            </div>
            <div class="total-row">
              <span>Sub Total</span>
              <span>₹${bill.subtotal || bill.amount || 0}</span>
            </div>
            <div class="total-row">
              <span>Tax Amount</span>
              <span>₹${bill.gstAmount || (bill.gstType === "GST" ? Math.round((bill.amount || 0) * 0.18) : 0)}</span>
            </div>
            <div class="total-row grand-total">
              <span>Grand Total</span>
              <span>₹${bill.amount || 0}</span>
            </div>
          </div>
          
          <div class="footer">
            <div class="signature">
              <p>For Hardware Store</p>
              <p style="margin-top: 30px;">(Authorised Signatory)</p>
            </div>
            <p class="page-number">Page no.: 1/1</p>
          </div>
        </div>
        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
      </html>
    `
  
    // Write to the new window
    printWindow.document.write(htmlContent)
    printWindow.document.close()
  }
  
  