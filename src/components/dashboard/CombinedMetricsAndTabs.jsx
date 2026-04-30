import { useState } from "react";
import { useParams } from "react-router-dom";
import { useStoreMeta } from "@/hooks/use-store-analytics";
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
import {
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
  BarChart3,
} from "lucide-react";

const getMetricIcon = (metric) => {
  const icons = {
    total_parties: Users,
    total_products: Package,
    total_sale_amount: DollarSign,
    total_sale_transactions: ShoppingCart,
    total_stock_transfers: Truck,
    total_reminders: Bell,
    total_notes: FileText,
  };
  return icons[metric] || Activity;
};

const getMetricColor = (metric) => {
  const colors = {
    total_parties: "bg-blue-500",
    total_products: "bg-green-500",
    total_sale_amount: "bg-emerald-500",
    total_sale_transactions: "bg-purple-500",
    total_stock_transfers: "bg-orange-500",
    total_reminders: "bg-red-500",
    total_notes: "bg-indigo-500",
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

export default function CombinedMetricsAndTabs() {
  const [isOpen, setIsOpen] = useState(true);
  const { storeId } = useParams();
  const { data: meta } = useStoreMeta(storeId);
  console.log(meta);

  const keyMetrics = [
    {
      key: "total_parties",
      label: "Total Parties",
      value: meta?.total_parties || 0,
    },
    {
      key: "total_products",
      label: "Total Products",
      value: meta?.total_products || 0,
    },
    {
      key: "total_sale_amount",
      label: "Total Sales",
      value: formatCurrency(meta?.total_sale_amount),
    },
    {
      key: "total_sale_transactions",
      label: "Sale Transactions",
      value: meta?.total_sale_transactions || 0,
    },
    {
      key: "total_stock_transfers",
      label: "Stock Transfers",
      value: meta?.total_stock_transfers || 0,
    },
    {
      key: "total_reminders",
      label: "Active Reminders",
      value: meta?.total_reminders || 0,
    },
  ];

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-0 shadow-sm">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex flex-col md:flex-row items-start md:items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-slate-600" />
                <CardTitle className="text-lg">
                  Store Analytics & Performance
                </CardTitle>
                <Badge
                  variant="secondary"
                  className="bg-emerald-100 text-emerald-700"
                >
                  Complete Overview
                </Badge>
              </div>
              {isOpen ? (
                <ChevronUp className="w-5 h-5 text-slate-600" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-600" />
              )}
            </div>
            <CardDescription>
              Overall store performance metrics, key indicators, and detailed
              analytics
            </CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-8">
            {/* Key Metrics Grid */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-slate-700">
                Key Metrics
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {keyMetrics.map((metric) => {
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
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
