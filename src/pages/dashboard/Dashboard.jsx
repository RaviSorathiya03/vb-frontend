import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, Calendar } from "lucide-react";

// Import the new components
import CombinedMetricsAndTabs from "@/components/dashboard/CombinedMetricsAndTabs";
import CombinedMonthlyAnalytics from "@/components/dashboard/CombinedMonthlyAnalytics";
import BalanceOverview from "@/components/dashboard/BalanceOverview";
import CategorySalesChart from "@/components/dashboard/CategorySalesChart";
import { useStoreMonthlyMeta } from "@/hooks/use-store-analytics";
import { useParams } from "react-router-dom";
import DetailedAnalyticsTabs from "@/components/dashboard/DetailedAnalyticsTabs";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";

export default function Dashboard() {
  const [date] = useState(new Date());
  const { storeId } = useParams();

  const { data: mothlymeta } = useStoreMonthlyMeta({
    month: date.getMonth() + 1,
    year: date.getFullYear(),
    storeId: storeId,
  });

  const hasReadPermission = useHasPermission(storeId, "purchasePrice.read");
  
  if(!hasReadPermission){
    return <NoPermission
    title="Dashboard"
        description="You don't have permission to view this page"
        message="You don't have permission to view this page"
     />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="w-full mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Store Dashboard
            </h1>
            <p className="text-slate-600 mt-1">
              Overview of your store performance and analytics
            </p>
          </div>
        </div>

        {/* Balance Overview */}
        <BalanceOverview />

        {/* Combined Metrics and Tabs */}
        {/* <CombinedMetricsAndTabs /> */}

        {/* Combined Monthly Analytics */}
        <CombinedMonthlyAnalytics />

        {/* Top products and parties tab */}
        <DetailedAnalyticsTabs />

        {/* Category Sales Bar Chart */}
        <CategorySalesChart />
      </div>
    </div>
  );
}
