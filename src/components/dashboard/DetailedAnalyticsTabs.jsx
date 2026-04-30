import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useStoreTopClients,
  useStoreTopProducts,
} from "@/hooks/use-store-analytics";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  BarChart3,
  ArrowRight,
  Package,
  Users,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export default function DetailedAnalyticsTabs() {
  const [isOpen, setIsOpen] = useState(true);
  const [dateRange, setDateRange] = useState({
    from: new Date(),
    to: new Date(),
  });
  const { storeId } = useParams();
  const navigate = useNavigate();

  const { data: topProducts } = useStoreTopProducts({
    storeId,
    start_date: dateRange.from,
    end_date: dateRange.to,
    limit: 10,
  });

  const { data: topParties } = useStoreTopClients({
    storeId,
    start_date: dateRange.from,
    end_date: dateRange.to,
    limit: 10,
  });

  const handleProductClick = (productId) => {
    navigate(`/stores/${storeId}/inventory/${productId}`);
  };

  const handlePartyClick = (partyId) => {
    navigate(`/stores/${storeId}/clients/${partyId}`);
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-0 shadow-sm">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex flex-col md:flex-row items-start md:items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-slate-600" />
                <CardTitle className="text-lg">Detailed Analytics</CardTitle>
                <Badge
                  variant="secondary"
                  className="bg-blue-100 text-blue-700"
                >
                  Performance Data
                </Badge>
              </div>
              {isOpen ? (
                <ChevronUp className="w-5 h-5 text-slate-600" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-600" />
              )}
            </div>
            <CardDescription>
              Top performing products and parties with detailed analytics
            </CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-6">
            {/* Date Range Picker */}
            <div className="flex justify-start md:justify-end">
              <DateRangePicker
                value={dateRange}
                onChange={setDateRange}
                className="w-1/4"
                maxDate={new Date()}
              />
            </div>

            {/* Top Products and Parties - 50/50 Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Products */}
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Package className="w-5 h-5 mr-2" />
                    Top Performing Products
                  </CardTitle>
                  <CardDescription>
                    Products with highest sales performance for the selected
                    date range
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {topProducts && topProducts.length > 0 ? (
                    <div className="space-y-3">
                      {topProducts.slice(0, 5).map((product) => (
                        <div
                          key={product.id}
                          onClick={() => handleProductClick(product.id)}
                          className="group p-4 border border-slate-200 rounded-lg hover:border-slate-300 hover:shadow-md transition-all duration-200 cursor-pointer"
                        >
                          <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                                  <Package className="w-5 h-5 text-emerald-600" />
                                </div>
                                <div className="flex-1">
                                  <div className="font-medium text-slate-900 group-hover:text-emerald-600 transition-colors">
                                    {product.name}
                                  </div>
                                  <Badge variant="outline" className="text-xs">
                                    {product.category_name}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="text-left md:text-right">
                              <div className="font-semibold text-slate-900">
                                {formatCurrency(product.total_amount)}
                              </div>
                              <div className="text-sm text-slate-500">
                                {product.total_quantity_sold || 0} units
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <Package className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                      <p>
                        No product data available for the selected date range
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Top Parties */}
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="w-5 h-5 mr-2" />
                    Top Performing Parties
                  </CardTitle>
                  <CardDescription>
                    Parties with highest transaction volumes for the selected
                    date range
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {topParties && topParties.length > 0 ? (
                    <div className="space-y-3">
                      {topParties.slice(0, 5).map((party) => (
                        <div
                          key={party.id}
                          onClick={() => handlePartyClick(party.id)}
                          className="group p-4 border border-slate-200 rounded-lg hover:border-slate-300 hover:shadow-md transition-all duration-200 cursor-pointer"
                        >
                          <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                  <Users className="w-5 h-5 text-blue-600" />
                                </div>
                                <div className="flex-1">
                                  <div className="font-medium text-slate-900 group-hover:text-blue-600 transition-colors">
                                    {party.name}
                                  </div>
                                  <div className="text-sm text-slate-500">
                                    {party.phone_number}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="text-left md:text-right">
                              <div className="font-semibold text-slate-900">
                                {formatCurrency(party.total_amount)}
                              </div>
                              <div className="text-sm text-slate-500">
                                {" "}
                                {party.total_transactions || 0} transactions
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <Users className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                      <p>No party data available for the selected date range</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
