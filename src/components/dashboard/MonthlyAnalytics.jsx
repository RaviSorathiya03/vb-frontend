import { useState } from "react";
import { useParams } from "react-router-dom";
import { useStoreTopMonthlyClients, useStoreTopMonthlyProducts } from "@/hooks/use-store-analytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Calendar, ChevronDown, ChevronUp } from "lucide-react";
import { DateRangePicker } from "../ui/date-range-picker";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export default function MonthlyAnalytics() {
  const [isMonthlyOpen, setIsMonthlyOpen] = useState(false);
  const [dateRange, setDateRange] = useState([new Date()]);
  const { storeId } = useParams();

  const { data: topMonthlyProducts } = useStoreTopMonthlyProducts({
    start_date: dateRange[0],
    end_date: dateRange[1],
    limit: 10,
    storeId,
  });

  const { data: topMonthlyParties } = useStoreTopMonthlyClients({
    start_date: dateRange[0],
    end_date: dateRange[1],
    limit: 10,
    storeId,
  });

  return (
    <Collapsible open={isMonthlyOpen} onOpenChange={setIsMonthlyOpen}>
      <Card className="border-0 shadow-sm">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex flex-col items-start space-x-2">
                <div className="flex gap-2 items-center">
                  <Calendar className="w-5 h-5 text-slate-600" />
                  <CardTitle className="text-lg">Monthly Analytics</CardTitle>
                </div>
                <CardDescription>
                  Detailed monthly performance data including top products, parties, and sales metrics
                </CardDescription>
              </div>
              {isMonthlyOpen ? (
                <ChevronUp className="w-5 h-5 text-slate-600" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-600" />
              )}
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-6">
            {/* Monthly Summary Cards */}
            <div className="flex justify-end">
              <DateRangePicker value={dateRange} onChange={setDateRange} className="w-1/4" maxDate={new Date()} />
            </div>

            <Separator />

            {/* Monthly Data Tabs */}
            <Tabs defaultValue="monthly-products" className="space-y-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="monthly-products">Monthly Products</TabsTrigger>
                <TabsTrigger value="monthly-parties">Monthly Parties</TabsTrigger>
              </TabsList>

              <TabsContent value="monthly-products" className="space-y-4">
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Top Monthly Products</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {topMonthlyProducts && topMonthlyProducts.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Quantity Sold</TableHead>
                            <TableHead>Total Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {topMonthlyProducts.map((product) => (
                            <TableRow key={product.id}>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{product.name}</div>
                                  <div className="text-sm text-slate-500">{product.code}</div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{product.category_name}</Badge>
                              </TableCell>
                              <TableCell>{formatCurrency(product.price)}</TableCell>
                              <TableCell>{product.total_quantity_sold || 0}</TableCell>
                              <TableCell className="font-medium">{formatCurrency(product.total_amount)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="text-center py-8 text-slate-500">No monthly product data available</div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="monthly-parties" className="space-y-4">
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Top Monthly Parties</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {topMonthlyParties && topMonthlyParties.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Party Name</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Address</TableHead>
                            <TableHead>Transactions</TableHead>
                            <TableHead>Total Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {topMonthlyParties.map((party) => (
                            <TableRow key={party.id}>
                              <TableCell className="font-medium">{party.name}</TableCell>
                              <TableCell>{party.phone_number}</TableCell>
                              <TableCell>{party.address}</TableCell>
                              <TableCell>{party.total_transactions || 0}</TableCell>
                              <TableCell className="font-medium">{formatCurrency(party.total_amount)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="text-center py-8 text-slate-500">No monthly party data available</div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
