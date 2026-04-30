import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Loader2,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  ClipboardList,
} from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { listStockTransfer } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { NoPermission } from "@/components/ui/no-permission";
import { useHasPermission } from "@/context/PermissionsContext";
import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate";

const getAccountYear = (date) => {
  const billDate = new Date(date);
  const month = billDate.getMonth(); // 0-11 (0 is January)
  const year = billDate.getFullYear();

  // If month is before April (0-2), use previous year
  return month < 3 ? year - 1 : year;
};
export default function StockTransfer() {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 500);
  const searchInputRef = useRef(null);
  const hasReadPermission = useHasPermission(storeId, "stockTransfer.read");
  const hasCreatePermission = useHasPermission(storeId, "stockTransfer.create");
  // Add keyboard shortcut for search activation
  useSearchShortcut({
    selector: 'input[placeholder*="Search Receiving"]',
    shortcut: "/",
    enabled: true,
  });

  // Add keyboard shortcut for request transfer navigation
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+c",
        action: () => navigate(`/stores/${storeId}/stock-transfer/request`),
      },
      {
        key: "meta+c",
        action: () => navigate(`/stores/${storeId}/stock-transfer/request`),
      },
    ],
    enabled: true,
  });

  const { data: stockTransfers = [], isLoading } = useQuery({
    queryKey: ["stockTransfers", storeId, debouncedSearch],
    queryFn: () => listStockTransfer(storeId),
    enabled: !!storeId && hasReadPermission,
  });

  const filteredTransfers = stockTransfers.filter((transfer) => {
    return transfer.receiver_store?.id === storeId;
  });

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200"
          >
            Pending
          </Badge>
        );
      case "accepted":
        return (
          <Badge
            variant="outline"
            className="bg-blue-50 text-primary border-blue-200"
          >
            Accepted
          </Badge>
        );
      case "rejected":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200"
          >
            Rejected
          </Badge>
        );
      case "completed":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            Completed
          </Badge>
        );
      case "cancelled":
        return (
          <Badge
            variant="outline"
            className="bg-gray-50 text-gray-700 border-gray-200"
          >
            Cancelled
          </Badge>
        );
      case "out_for_delivery":
        return (
          <Badge
            variant="outline"
            className="bg-purple-50 text-purple-700 border-purple-200"
          >
            Out for Delivery
          </Badge>
        );
      case "inventory_locked":
        return (
          <Badge
            variant="outline"
            className="bg-orange-50 text-orange-700 border-orange-200"
          >
            Inventory Locked
          </Badge>
        );
      default:
        return (
          <Badge
            variant="outline"
            className="bg-gray-50 text-gray-700 border-gray-200"
          >
            {status || "Unknown"}
          </Badge>
        );
    }
  };

  const getTransferTypeBadge = (transfer) => {
    const isTransfer = transfer.sender_store?.id === storeId;
    const isReceiving = transfer.receiver_store?.id === storeId;
    return (
      <Badge variant="outline" className={`flex items-center gap-1 `}>
        {isTransfer ? (
          <>
            <ArrowUpRight className="h-3 w-3" />
            Stock Transfer
          </>
        ) : isReceiving ? (
          <>
            <ArrowDownLeft className="h-3 w-3" />
            Stock Receiving
          </>
        ) : (
          <>
            <ArrowUpRight className="h-3 w-3" />
            Unknown
          </>
        )}
      </Badge>
    );
  };
  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Stock Transfer Access Restricted"
        message="You don't have permission to view this stock transfer. Please contact your administrator if you believe this is an error."
      />
    );
  }
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Stock Receiving</h1>
        <div className="flex gap-2">
          {hasCreatePermission && (
            <Button
              onClick={() =>
                navigate(`/stores/${storeId}/stock-transfer/request`)
              }
              className="flex items-center gap-2"
            >
              <ClipboardList className="h-4 w-4" />
              <span>
                <u>C</u>reate Request for Transfer
              </span>
            </Button>
          )}
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 items-end">
        <div className="relative flex-1 flex items-center gap-2">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            type="search"
            placeholder="Search Receiving... (Press / or space to search)"
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button
            variant="outline"
            onClick={() => setSearchQuery("")}
            className="mx-auto border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
            disabled={!searchQuery}
          >
            Clear Filters
          </Button>
        </div>
      </div>
      <div className="border rounded-md">
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : filteredTransfers.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Serial Number</TableHead>
                <TableHead>From Store</TableHead>
                <TableHead>To Store</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransfers.map((transfer) => {
                if (transfer.receiver_store?.id === storeId) {
                  return (
                    <TableRow
                      key={transfer.id}
                      className="cursor-pointer hover:bg-blue-200 hover:border-blue-200"
                      onClick={() =>
                        navigate(
                          `/stores/${storeId}/stock-receiving/${transfer.id}`
                        )
                      }
                    >
                      <TableCell>
                        STR/{getAccountYear(transfer.created_at)}/
                        {transfer.serial_number}
                      </TableCell>
                      <TableCell>{transfer.sender_store?.name}</TableCell>
                      <TableCell>{transfer.receiver_store?.name}</TableCell>
                      <TableCell>
                        {dateFormateDDMMYYYY(transfer.created_at)}
                      </TableCell>
                      <TableCell>{getStatusBadge(transfer.status)}</TableCell>
                      <TableCell className="text-right">
                        {transfer.sale_transaction
                          ? formatCurrency(transfer.sale_transaction.total)
                          : transfer.purchase_transaction
                          ? formatCurrency(transfer.purchase_transaction.total)
                          : "-"}
                      </TableCell>
                    </TableRow>
                  );
                }
              })}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            {searchQuery
              ? "No transfers found matching your search."
              : "No stock transfers found."}
          </div>
        )}
      </div>
    </div>
  );
}
