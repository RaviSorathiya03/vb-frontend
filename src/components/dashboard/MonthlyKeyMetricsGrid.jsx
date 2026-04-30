import { useState } from "react";
import { useParams } from "react-router-dom";
import { useStoreMonthlyMeta } from "@/hooks/use-store-analytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  TrendingUp,
  Users,
  Package,
  DollarSign,
  ShoppingCart,
  Truck,
  Bell,
  FileText,
  Activity,
  ChevronDown,
  ChevronUp,
  Calendar,
  CreditCard,
  ArrowUpDown,
} from "lucide-react";
import { Badge } from "../ui/badge";
import MonthPicker from "../ui/month-picker";

const getMetricIcon = (metric) => {
  const icons = {
    total_parties: Users,
    total_accounts: CreditCard,
    total_employees: Users,
    total_sale_amount: DollarSign,
    total_sale_transactions: ShoppingCart,
    total_purchase_amount: DollarSign,
    total_purchase_transactions: ShoppingCart,
    total_stock_transfers: Truck,
    total_reminders: Bell,
    total_notes: FileText,
    total_credit: TrendingUp,
    total_debit: TrendingUp,
    net_cash_flow: ArrowUpDown,
  };
  return icons[metric] || Activity;
};

const getMetricColor = (metric) => {
  const colors = {
    total_parties: "bg-blue-500",
    total_accounts: "bg-indigo-500",
    total_employees: "bg-purple-500",
    total_sale_amount: "bg-emerald-500",
    total_sale_transactions: "bg-green-500",
    total_purchase_amount: "bg-orange-500",
    total_purchase_transactions: "bg-yellow-500",
    total_stock_transfers: "bg-red-500",
    total_reminders: "bg-pink-500",
    total_notes: "bg-slate-500",
    total_credit: "bg-emerald-600",
    total_debit: "bg-red-600",
    net_cash_flow: "bg-blue-600",
  };
  return colors[metric] || "bg-gray-500";
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export default function MonthlyKeyMetricsGrid() {
  const [isOpen, setIsOpen] = useState(false);
  const { storeId } = useParams();
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const { data: monthlyMeta } = useStoreMonthlyMeta({
    month: selectedMonth.getMonth() + 1,
    year: selectedMonth.getFullYear(),
    storeId,
  });

  const monthlyMetrics = [
    { key: "total_sale_amount", label: "Monthly Sales", value: formatCurrency(monthlyMeta?.total_sale_amount) },
    { key: "total_sale_transactions", label: "Sale Transactions", value: monthlyMeta?.total_sale_transactions || 0 },
    {
      key: "total_purchase_amount",
      label: "Monthly Purchases",
      value: formatCurrency(monthlyMeta?.total_purchase_amount),
    },
    {
      key: "total_purchase_transactions",
      label: "Purchase Transactions",
      value: monthlyMeta?.total_purchase_transactions || 0,
    },
    { key: "total_credit", label: "Total Credit", value: formatCurrency(monthlyMeta?.total_credit) },
    { key: "total_debit", label: "Total Debit", value: formatCurrency(monthlyMeta?.total_debit) },
    { key: "net_cash_flow", label: "Net Cash Flow", value: formatCurrency(monthlyMeta?.net_cash_flow) },
    { key: "total_stock_transfers", label: "Stock Transfers", value: monthlyMeta?.total_stock_transfers || 0 },
    { key: "total_reminders", label: "Active Reminders", value: monthlyMeta?.total_reminders || 0 },
  ];

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-0 shadow-sm">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex flex-col items-start space-x-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-slate-600" />
                  <CardTitle className="text-lg">Monthly Key Metrics</CardTitle>
                </div>
                <CardDescription>Monthly performance metrics and key indicators</CardDescription>
              </div>
              {isOpen ? (
                <ChevronUp className="w-5 h-5 text-slate-600" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-600" />
              )}
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent>
            <div className="flex justify-end mb-4">
              <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {monthlyMetrics.map((metric) => {
                const IconComponent = getMetricIcon(metric.key);
                const bgColor = getMetricColor(metric.key);

                return (
                  <Card
                    key={metric.key}
                    className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium text-slate-600">{metric.label}</CardTitle>
                        <div className={`p-2 rounded-lg ${bgColor} text-white`}>
                          <IconComponent className="w-4 h-4" />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-slate-900">{metric.value}</div>
                      <div className="mt-2">
                        <Progress value={100} className="h-1" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
