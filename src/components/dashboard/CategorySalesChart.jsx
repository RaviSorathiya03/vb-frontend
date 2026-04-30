import { useState } from "react";
import { useParams } from "react-router-dom";
import { useStoreCategorySales } from "@/hooks/use-store-analytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BarChart3 } from "lucide-react";
import { DateRangePicker } from "@/components/ui/date-range-picker";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export default function CategorySalesChart() {
  const [dateRange, setDateRange] = useState({ from: new Date(), to: new Date() });
  const { storeId } = useParams();
  const { data: categorySales } = useStoreCategorySales({
    storeId,
    start_date: dateRange.from,
    end_date: dateRange.to,
  });

  // Chart colors for category sales
  const chartColors = [
    "bg-emerald-500",
    "bg-blue-500",
    "bg-purple-500",
    "bg-orange-500",
    "bg-red-500",
    "bg-indigo-500",
    "bg-pink-500",
    "bg-yellow-500",
  ];

  const totalCategoryAmount = categorySales?.reduce((sum, category) => sum + (category.total_amount || 0), 0) || 0;
  const maxCategoryAmount = Math.max(...(categorySales?.map((cat) => cat.total_amount || 0) || [0]), 1);

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center">
          <BarChart3 className="w-5 h-5 mr-2" />
          Category Sales Performance
        </CardTitle>
        <CardDescription>Sales breakdown by product categories with bar chart visualization</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Date Range Picker */}
        <div className="flex justify-start md:justify-end mb-6">
          <DateRangePicker value={dateRange} onChange={setDateRange} className="w-1/4" maxDate={new Date()} />
        </div>

        {categorySales && categorySales.length > 0 ? (
          <div className="space-y-6">
            {/* Mobile: Horizontal Bar Chart */}
            <div className="block md:hidden space-y-3">
              {categorySales.map((category, index) => {
                const percentage = maxCategoryAmount > 0 ? ((category.total_amount || 0) / maxCategoryAmount) * 100 : 0;
                const color = chartColors[index % chartColors.length];
                const barWidth = `${percentage}%`;

                return (
                  <div key={category.category_id} className="space-y-2">
                    {/* Category Name and Info */}
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">{category.category_name}</div>
                        <div className="text-xs text-slate-500">{category.total_quantity_sold || 0} units</div>
                      </div>
                      <div className="text-right ml-2">
                        <div className="text-sm font-semibold text-slate-700">
                          {formatCurrency(category.total_amount)}
                        </div>
                      </div>
                    </div>

                    {/* Horizontal Bar */}
                    <div className="relative w-full h-8 bg-slate-100 rounded-lg overflow-hidden">
                      <div
                        className={`h-full ${color} rounded-lg transition-all duration-500 ease-out min-w-[20px]`}
                        style={{ width: barWidth }}></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop: Vertical Bar Chart */}
            <div className="hidden md:flex items-end justify-between space-x-4 h-64 px-4">
              {categorySales.map((category, index) => {
                const percentage = maxCategoryAmount > 0 ? ((category.total_amount || 0) / maxCategoryAmount) * 100 : 0;
                const color = chartColors[index % chartColors.length];
                const barHeight = `${percentage}%`;

                return (
                  <div key={category.category_id} className="flex flex-col items-center space-y-2 flex-1">
                    {/* Bar */}
                    <div className="relative w-full flex-1 flex items-end">
                      <div
                        className={`w-full ${color} rounded-t-lg transition-all duration-500 ease-out min-h-[20px]`}
                        style={{ height: barHeight }}>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-medium text-white drop-shadow-sm">
                            {formatCurrency(category.total_amount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Category Name */}
                    <div className="text-center">
                      <div className="text-sm font-medium text-slate-700 truncate max-w-[80px]">
                        {category.category_name}
                      </div>
                      <div className="text-xs text-slate-500">{category.total_quantity_sold || 0} units</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary Stats */}
            <Separator />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-3 bg-emerald-50 rounded-lg">
                <div className="text-lg font-bold text-emerald-600">{formatCurrency(totalCategoryAmount)}</div>
                <div className="text-xs text-emerald-600">Total Sales</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-lg font-bold text-blue-600">{categorySales?.length || 0}</div>
                <div className="text-xs text-blue-600">Categories</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-lg font-bold text-purple-600">
                  {categorySales?.reduce((sum, cat) => sum + (cat.total_quantity_sold || 0), 0) || 0}
                </div>
                <div className="text-xs text-purple-600">Total Units</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>No category sales data available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
