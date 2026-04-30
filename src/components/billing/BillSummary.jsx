"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";

export default function BillSummary({
  subtotal,
  clientDiscount = 0,
  discount,
  additional_charges = [],
  cash_discount,
  selectedClient,
  totalQuantity,
}) {
  // Calculate the amount after client discount
  const afterClientDiscount =
    Number.parseFloat(subtotal) - Number.parseFloat(clientDiscount || 0);

  // Calculate amount after regular discount
  const afterDiscount = afterClientDiscount - Number.parseFloat(discount || 0);

  // Calculate sum of additional charges
  const additionalChargesTotal = Array.isArray(additional_charges)
    ? additional_charges.reduce(
        (sum, charge) => sum + Number.parseFloat(charge?.amount || 0),
        0
      )
    : 0;

  // Get cash discount
  const cashDiscount = Number.parseFloat(cash_discount || 0);

  // Calculate final total: subtotal - clientDiscount - discount + additionalChargesTotal - cashDiscount
  const finalTotal = afterDiscount + additionalChargesTotal - cashDiscount;

  return (
    <Card>
      <CardContent className="p-3">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              Subtotal ({totalQuantity}):
            </span>
            <span>{formatCurrency(subtotal)}</span>
          </div>

          {selectedClient && Number.parseFloat(clientDiscount) > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Client Discount:</span>
              <span>- {formatCurrency(clientDiscount)}</span>
            </div>
          )}

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Discount:</span>
            <span>- {formatCurrency(discount)}</span>
          </div>

          {additionalChargesTotal > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Additional Charges:</span>
              <span>+ {formatCurrency(additionalChargesTotal)}</span>
            </div>
          )}

          {cashDiscount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Cash Discount:</span>
              <span>- {formatCurrency(cashDiscount)}</span>
            </div>
          )}

          <Separator />

          <div className="flex justify-between font-medium">
            <span>Bill Total:</span>
            <span>{formatCurrency(finalTotal)}</span>
          </div>

          {selectedClient && (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Previous Outstanding:
                </span>
                <span>{formatCurrency(selectedClient.balance || 0)}</span>
              </div>

              <div className="flex justify-between font-medium">
                <span>Total Outstanding:</span>
                <span
                  className={
                    Number.parseFloat(selectedClient.balance || 0) +
                      finalTotal <
                    0
                      ? "text-red-500"
                      : ""
                  }
                >
                  {formatCurrency(
                    (
                      Number.parseFloat(selectedClient.balance || 0) +
                      finalTotal
                    ).toFixed(2)
                  )}
                </span>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
