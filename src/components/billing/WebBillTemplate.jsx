import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate";

export default function WebBillTemplate({ bill }) {
  // Ensure bill has all required properties with fallbacks
  const safeBill = {
    billNo: bill?.billNo || "N/A",
    date: bill?.date || new Date().toISOString(),
    clientName: bill?.clientName || "Customer",
    clientGst: bill?.clientGst || "27AYEPJ8173D2ZC",
    amount: bill?.amount || 0,
    gstType: bill?.gstType || "Non-GST",
    status: bill?.status || "Pending",
    subtotal: bill?.subtotal || bill?.amount || 0,
    gstAmount:
      bill?.gstAmount ||
      (bill?.gstType === "GST" ? Math.round((bill?.amount || 0) * 0.18) : 0),
    items:
      Array.isArray(bill?.items) && bill?.items.length > 0
        ? bill.items
        : [
            {
              name: "Product Item",
              quantity: 1,
              rate: bill?.amount || 0,
              gst: bill?.gstType === "GST" ? 18 : 0,
              amount: bill?.amount || 0,
              unit: "PIECE",
            },
          ],
  };

  // Format date
  const formattedDate = safeBill.date
    ? dateFormateDDMMYYYY(safeBill.data)
    : dateFormateDDMMYYYY(new Date());

  return (
    <div className=" p-8 max-w-4xl mx-auto" id="printable-bill">
      {/* Header */}
      <div className="text-center border-b pb-4 mb-6">
        <h1 className="text-xl font-bold">HARDWARE NAME</h1>
        <p className="text-sm">NR. MORBI JAKATNAKA, MORBI ROAD, RAJKOT</p>
      </div>

      {/* Invoice Type */}
      <div className="flex justify-between text-xs border-b pb-2 mb-4">
        <span>Debit Memo</span>
        <span>TAX INVOICE</span>
        <span>ORIGINAL</span>
      </div>

      {/* Client Details */}
      <div className="flex justify-between text-sm mb-6">
        <div>
          <p>
            <span className="font-semibold">To:</span> {safeBill.clientName}
          </p>
          <p>
            <span className="font-semibold">GSTIN No:</span>{" "}
            {safeBill.clientGst}
          </p>
        </div>
        <div className="text-right">
          <p>
            <span className="font-semibold">Invoice No.:</span>{" "}
            {safeBill.billNo}
          </p>
          <p>
            <span className="font-semibold">Date:</span> {formattedDate}
          </p>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-6">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-primary-100 text-xs">
              <th className="border p-2 text-left w-[5%]">Sr.</th>
              <th className="border p-2 text-left w-[35%]">PRODUCT NAME</th>
              <th className="border p-2 text-left w-[10%]">UNIT</th>
              <th className="border p-2 text-right w-[10%]">QTY</th>
              <th className="border p-2 text-right w-[15%]">PRICE</th>
              <th className="border p-2 text-right w-[10%]">GST</th>
              <th className="border p-2 text-right w-[15%]">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {safeBill.items.map((item, index) => (
              <tr key={index} className="text-xs">
                <td className="border p-2 text-left">{index + 1}</td>
                <td className="border p-2 text-left">
                  {item.name || "Product"}
                </td>
                <td className="border p-2 text-left">{item.unit || "PIECE"}</td>
                <td className="border p-2 text-right">{item.quantity || 1}</td>
                <td className="border p-2 text-right">₹{item.rate || 0}</td>
                <td className="border p-2 text-right">{item.gst || 0}%</td>
                <td className="border p-2 text-right">₹{item.amount || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals Section */}
      <div className="border-t pt-4 mb-6">
        <div className="flex justify-between text-xs py-1">
          <span>Page Total</span>
          <span>₹{safeBill.subtotal}</span>
        </div>
        <div className="flex justify-between text-xs py-1">
          <span>Sub Total</span>
          <span>₹{safeBill.subtotal}</span>
        </div>
        <div className="flex justify-between text-xs py-1">
          <span>Tax Amount</span>
          <span>₹{safeBill.gstAmount}</span>
        </div>
        <div className="flex justify-between text-sm font-bold py-1 border-t mt-2">
          <span>Grand Total</span>
          <span>₹{safeBill.amount}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12">
        <div className="text-right text-xs">
          <p>For Hardware Store</p>
          <p className="mt-8">(Authorised Signatory)</p>
        </div>
        <p className="text-center text-xs mt-8">Page no.: 1/1</p>
      </div>
    </div>
  );
}
