"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import PrintButton from "./PrintButton";
import DownloadButton from "./DownloadButton";
import WebBillTemplate from "./WebBillTemplate";

export default function ViewBillModal({ bill, open, onOpenChange }) {
  // Ensure bill has all required properties
  const safeBill = {
    billNo: bill?.billNo || "N/A",
    date: bill?.date || new Date().toISOString(),
    clientName: bill?.clientName || "Customer",
    clientGst: bill?.clientGst || "N/A",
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center">
            <span>Bill Details - {safeBill.billNo}</span>
            <div className="flex gap-2">
              <PrintButton />
              <DownloadButton bill={safeBill} />
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="details">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="details">Bill Details</TabsTrigger>
            <TabsTrigger value="preview">Bill Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Card>
                <CardContent className="pt-6">
                  <dl className="space-y-2 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Client Name</dt>
                      <dd className="font-medium">{safeBill.clientName}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">GST Number</dt>
                      <dd className="font-medium">{safeBill.clientGst}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <dl className="space-y-2 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Date</dt>
                      <dd className="font-medium">
                        {dateFormateDDMMYYYY(safeBill.date)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Status</dt>
                      <dd className="font-medium">{safeBill.status}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <div className="border rounded-lg">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="px-4 py-2 text-left">Item</th>
                          <th className="px-4 py-2 text-right">Quantity</th>
                          <th className="px-4 py-2 text-right">Rate</th>
                          <th className="px-4 py-2 text-right">GST</th>
                          <th className="px-4 py-2 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {safeBill.items.map((item, index) => (
                          <tr key={index} className="border-b">
                            <td className="px-4 py-2">{item.name}</td>
                            <td className="px-4 py-2 text-right">
                              {item.quantity}
                            </td>
                            <td className="px-4 py-2 text-right">
                              ₹{item.rate}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {item.gst}%
                            </td>
                            <td className="px-4 py-2 text-right">
                              ₹{item.amount}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-end">
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Subtotal</dt>
                        <dd className="font-medium">₹{safeBill.subtotal}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">GST Amount</dt>
                        <dd className="font-medium">₹{safeBill.gstAmount}</dd>
                      </div>
                      <div className="flex justify-between gap-2 border-t pt-2">
                        <dt className="font-medium">Total Amount</dt>
                        <dd className="font-bold">₹{safeBill.amount}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preview">
            <div className="border rounded-lg overflow-hidden">
              <WebBillTemplate bill={safeBill} />
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
