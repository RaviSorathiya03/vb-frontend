import { useParams } from "react-router-dom";
import { useStoreMeta } from "@/hooks/use-store-analytics";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export default function BalanceOverview() {
  const { storeId } = useParams();
  const { data: meta } = useStoreMeta(storeId);

  const checkColorOfText = (amount) => {
    if (amount < 0) {
      return "text-red-600";
    }
    return "text-green-600";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Customer Balance</CardTitle>
          <CardDescription>
            Total outstanding balance with parties
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_customer_balance
            )}`}
          >
            {formatCurrency(meta?.total_customer_balance)}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {meta?.total_customers || 0} active parties
          </p>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Party Balance</CardTitle>
          <CardDescription>
            Total outstanding balance with parties
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_supplier_balance
            )}`}
          >
            {formatCurrency(meta?.total_supplier_balance)}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {meta?.total_suppliers || 0} employees
          </p>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Total Stock Balance</CardTitle>
          <CardDescription>
            Total outstanding balance with stock
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_stock_value
            )}`}
          >
            {formatCurrency(meta?.total_stock_value)}
          </div>
          {/* <p className="text-sm text-slate-500 mt-1">
            {meta?.total_stock_value || 0} accounts
          </p> */}
        </CardContent>
      </Card>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Total Products</CardTitle>
          <CardDescription>Total products in the store</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_products
            )}`}
          >
            {meta?.total_products || 0}
          </div>
          {/* <p className="text-sm text-slate-500 mt-1">
            {meta?.total_stock_value || 0} accounts
          </p> */}
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Account Balance</CardTitle>
          <CardDescription>
            Total outstanding balance with accounts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_account_balance
            )}`}
          >
            {formatCurrency(meta?.total_account_balance)}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {meta?.total_accounts || 0} accounts
          </p>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Total Purchase</CardTitle>
          <CardDescription>Total purchase in the store</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_purchase_amount
            )}`}
          >
            {formatCurrency(meta?.total_purchase_amount)}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {meta?.total_purchase_transactions} purchase Bill
          </p>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Total Sale</CardTitle>
          <CardDescription>Total sale in the store</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_sale_amount
            )}`}
          >
            {formatCurrency(meta?.total_sale_amount)}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {meta?.total_sale_transactions} sale Bill
          </p>
        </CardContent>
      </Card>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Total Profit In Items </CardTitle>
          <CardDescription>
            Total profit in the items with out discount
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_profit_by_item
            )}`}
          >
            {formatCurrency(meta?.total_profit_by_item)}
          </div>
        </CardContent>
      </Card>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Total Discount On Bill</CardTitle>
          <CardDescription>
            Total cash discount or party discount on bill
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_cash_discount
            )}`}
          >
            {formatCurrency(meta?.total_cash_discount)}
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Total Profit</CardTitle>
          <CardDescription>Total profit in the store</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${checkColorOfText(
              meta?.total_profit
            )}`}
          >
            {formatCurrency(meta?.total_profit)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
