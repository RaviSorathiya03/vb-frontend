import React, { useState } from "react";
import { useAdminMeta, useTopMonthlyProducts, useTopProducts } from "@/hooks/use-admin-analytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MonthPicker } from "@/components/ui/month-picker";
import {
  Users,
  Store,
  Package,
  Activity,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Calendar,
  DollarSign,
  ShoppingCart,
  Target,
  Award,
} from "lucide-react";

export default function Dashboard() {
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const { data: meta } = useAdminMeta();
  const { data: topProducts } = useTopProducts();
  const { data: topMonthlyProducts } = useTopMonthlyProducts(selectedMonth);

  const StatCard = ({ title, value, icon: Icon, description, color = "blue" }) => (
    <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] group">
      <div
        className={`absolute inset-0 bg-gradient-to-br from-${color}-500/10 to-${color}-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
      />
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className={`p-1.5 sm:p-2 rounded-lg bg-${color}-500/10 text-${color}-600`}>
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>
        <CardTitle className="text-base sm:text-lg font-semibold">{title}</CardTitle>
        <CardDescription className="text-xs sm:text-sm">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-xl sm:text-2xl font-bold text-foreground">{value}</div>
      </CardContent>
    </Card>
  );

  const ProductCard = ({ product, rank, isMonthly = false, selectedMonth = null }) => (
    <Card className="transition-all duration-200 hover:shadow-md hover:scale-[1.01] group">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
            <div
              className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-blue-700 font-bold text-xs sm:text-sm bg-blue-200 flex-shrink-0`}>
              {rank}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-xs sm:text-sm truncate">{product.name}</h4>
              <p className="text-xs text-muted-foreground truncate">
                {isMonthly && selectedMonth
                  ? selectedMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })
                  : isMonthly
                  ? "This Month"
                  : "All Time"}
              </p>
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="font-semibold text-xs sm:text-sm">₹{product.net_sales_amount.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">{product.net_quantity_sold} units</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4 sm:space-y-6 p-3 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Welcome back! Here's what's happening with your business today.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center space-x-1">
            <Activity className="h-3 w-3" />
            <span>Live</span>
          </Badge>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <StatCard
          title="Total Users"
          value={meta?.total_users || "0"}
          icon={Users}
          description="Registered users in the system"
          color="blue"
        />
        <StatCard
          title="Total Stores"
          value={meta?.total_stores || "0"}
          icon={Store}
          description="Active store locations"
          color="green"
        />
        <StatCard
          title="Total Products"
          value={meta?.total_products || "0"}
          icon={Package}
          description="Products in inventory"
          color="purple"
        />
        <StatCard
          title="Active Sessions"
          value={meta?.total_active_sessions || "0"}
          icon={Activity}
          description="Currently logged in users"
          color="orange"
        />
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        {/* Sales Performance */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="truncate">Sales Performance</span>
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">Top performing products by revenue</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topProducts?.length > 0 ? (
                topProducts.map((product, index) => <ProductCard key={product.id} product={product} rank={index + 1} />)
              ) : (
                <div className="text-center py-6 sm:py-8 text-muted-foreground">
                  <Package className="h-8 w-8 sm:h-12 sm:w-12 mx-auto mb-2 sm:mb-3 opacity-50" />
                  <p className="text-sm sm:text-base">No sales data available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Monthly Performance */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1 min-w-0">
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 flex-shrink-0" />
                  <span className="truncate">Monthly Performance</span>
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">Product performance by month</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <MonthPicker
                  value={selectedMonth}
                  onChange={setSelectedMonth}
                  placeholder="Select month"
                  className="w-full sm:w-40"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topMonthlyProducts?.length > 0 ? (
                topMonthlyProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    rank={index + 1}
                    isMonthly={true}
                    selectedMonth={selectedMonth}
                  />
                ))
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Calendar className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs sm:text-sm">No monthly data</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
