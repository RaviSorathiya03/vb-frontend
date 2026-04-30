import { useState } from "react";
import { useParams } from "react-router-dom";
import {
  useStoreMonthlyMeta,
  useStoreTopMonthlyClients,
  useStoreTopMonthlyProducts,
} from "@/hooks/use-store-analytics";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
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

export default function CombinedMonthlyAnalytics() {
  const [isOpen, setIsOpen] = useState(false);
  const { storeId } = useParams();
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const { data: monthlyMeta } = useStoreMonthlyMeta({
    month: selectedMonth.getMonth(),
    year: selectedMonth.getFullYear(),
    storeId,
  });

  const { data: topMonthlyProducts } = useStoreTopMonthlyProducts({
    month: selectedMonth.getMonth(),
    year: selectedMonth.getFullYear(),
    limit: 10,
    storeId,
  });

  const { data: topMonthlyParties } = useStoreTopMonthlyClients({
    month: selectedMonth.getMonth(),
    year: selectedMonth.getFullYear(),
    limit: 10,
    storeId,
  });

  const monthlyMetrics = [
    {
      key: "total_sale_amount",
      label: "Monthly Sales",
      value: formatCurrency(monthlyMeta?.total_sale_amount),
    },
    {
      key: "total_sale_transactions",
      label: "Sale Transactions",
      value: monthlyMeta?.total_sale_transactions || 0,
    },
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
    {
      key: "total_credit",
      label: "Total Credit",
      value: formatCurrency(monthlyMeta?.total_credit),
    },
    {
      key: "total_debit",
      label: "Total Debit",
      value: formatCurrency(monthlyMeta?.total_debit),
    },
    {
      key: "net_cash_flow",
      label: "Net Cash Flow",
      value: formatCurrency(monthlyMeta?.net_cash_flow),
    },
    {
      key: "total_stock_transfers",
      label: "Stock Transfers",
      value: monthlyMeta?.total_stock_transfers || 0,
    },
    {
      key: "total_reminders",
      label: "Active Reminders",
      value: monthlyMeta?.total_reminders || 0,
    },
    {
      key: "total_profit_by_item",
      label: "Total Profit by Item",
      value: formatCurrency(monthlyMeta?.total_profit_by_item),
    },
    {
      key: "total_cash_discount",
      label: "Total Cash Discount",
      value: formatCurrency(monthlyMeta?.total_cash_discount),
    },
    {
      key: "total_profit",
      label: "Total Profit",
      value: formatCurrency(monthlyMeta?.total_profit),
    },
  ];

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-0 shadow-sm">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex flex-col items-start space-x-2">
                <div className="flex flex-col md:flex-row gap-2 items-start md:items-center">
                  <Calendar className="w-5 h-5 text-slate-600" />
                  <CardTitle className="text-lg">
                    Monthly Analytics & Performance
                  </CardTitle>
                </div>
                <CardDescription>
                  Monthly performance metrics, key indicators, and detailed
                  analytics
                </CardDescription>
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
          <CardContent className="space-y-8">
            {/* Month Picker */}
            <div className="flex justify-end">
              <MonthPicker
                value={selectedMonth}
                onChange={setSelectedMonth}
                placeholder="Select month"
              />
            </div>

            {/* Monthly Key Metrics Grid */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-slate-700">
                Monthly Key Metrics
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {monthlyMetrics.map((metric) => {
                  const IconComponent = getMetricIcon(metric.key);
                  const bgColor = getMetricColor(metric.key);

                  return (
                    <Card
                      key={metric.key}
                      className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm"
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm font-medium text-slate-600">
                            {metric.label}
                          </CardTitle>
                          <div
                            className={`p-2 rounded-lg ${bgColor} text-white`}
                          >
                            <IconComponent className="w-4 h-4" />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-slate-900">
                          {metric.value}
                        </div>
                        <div className="mt-2">
                          <Progress value={100} className="h-1" />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Monthly Data Tabs */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-slate-700">
                Monthly Detailed Analytics
              </h3>
              <Tabs defaultValue="monthly-products" className="space-y-4">
                <TabsList className="grid w-full grid-cols-1 md:grid-cols-2">
                  <TabsTrigger value="monthly-products">
                    Monthly Products
                  </TabsTrigger>
                  <TabsTrigger value="monthly-parties">
                    Monthly Parties
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value="monthly-products"
                  className="space-y-4 mt-4"
                >
                  <Card className="border-0 shadow-sm">
                    <CardHeader>
                      <CardTitle>Top Monthly Products</CardTitle>
                      <CardDescription>
                        Products with highest sales performance for the selected
                        month
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {topMonthlyProducts && topMonthlyProducts.length > 0 ? (
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead className="min-w-[200px]">
                                  Product
                                </TableHead>
                                <TableHead className="min-w-[120px]">
                                  Category
                                </TableHead>
                                <TableHead className="min-w-[100px]">
                                  Price
                                </TableHead>
                                <TableHead className="min-w-[120px]">
                                  Quantity Sold
                                </TableHead>
                                <TableHead className="min-w-[120px]">
                                  Total Amount
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {topMonthlyProducts.map((product) => (
                                <TableRow key={product.id}>
                                  <TableCell className="min-w-[200px]">
                                    <div>
                                      <div className="font-medium">
                                        {product.name}
                                      </div>
                                      <div className="text-sm text-slate-500">
                                        {product.code}
                                      </div>
                                    </div>
                                  </TableCell>
                                  <TableCell className="min-w-[120px]">
                                    <Badge variant="outline">
                                      {product.category_name}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="min-w-[100px]">
                                    {formatCurrency(product.price)}
                                  </TableCell>
                                  <TableCell className="min-w-[120px]">
                                    {product.total_quantity_sold || 0}
                                  </TableCell>
                                  <TableCell className="min-w-[120px] font-medium">
                                    {formatCurrency(product.total_amount)}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-slate-500">
                          No monthly product data available
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="monthly-parties" className="space-y-4">
                  <Card className="border-0 shadow-sm">
                    <CardHeader>
                      <CardTitle>Top Monthly Parties</CardTitle>
                      <CardDescription>
                        Parties with highest transaction volumes for the
                        selected month
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {topMonthlyParties && topMonthlyParties.length > 0 ? (
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead className="min-w-[180px]">
                                  Party Name
                                </TableHead>
                                <TableHead className="min-w-[120px]">
                                  Contact
                                </TableHead>
                                <TableHead className="min-w-[200px]">
                                  Address
                                </TableHead>
                                <TableHead className="min-w-[120px]">
                                  Transactions
                                </TableHead>
                                <TableHead className="min-w-[120px]">
                                  Total Amount
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {topMonthlyParties.map((party) => (
                                <TableRow key={party.id}>
                                  <TableCell className="min-w-[180px] font-medium">
                                    {party.name}
                                  </TableCell>
                                  <TableCell className="min-w-[120px]">
                                    {party.phone_number}
                                  </TableCell>
                                  <TableCell className="min-w-[200px]">
                                    {party.address}
                                  </TableCell>
                                  <TableCell className="min-w-[120px]">
                                    {party.total_transactions || 0}
                                  </TableCell>
                                  <TableCell className="min-w-[120px] font-medium">
                                    {formatCurrency(party.total_amount)}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-slate-500">
                          No monthly party data available
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
