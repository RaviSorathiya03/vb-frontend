"use client";

import { Button } from "@/components/ui/button";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { Plus, Loader2, Search } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";
import { useEffect, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import { useProductSchemasList } from "@/hooks/use-product-schema";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate";

export default function ProductSchema() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 300);
  const { ref, inView } = useInView();
  const searchRef = useRef(null);
  const { storeId } = useParams();

  const hasCreatePermission = useHasPermission(
    storeId,
    "productConversion.create"
  );
  const hasReadPermission = useHasPermission(storeId, "productConversion.read");

  useSearchShortcut({
    selector: 'input[placeholder*="Search products..."]',
    shortcut: "/",
    enabled: true,
  });

  const { selectedIndex } = useKeyboardNavigation({
    selector: ".product-schema-row",
    onNavigate: (element) => {
      const productSchemaId = element.dataset.productSchemaId;
      if (productSchemaId) {
        navigate(`${productSchemaId}`);
      }
    },
    enabled: true,
  });

  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+a",
        action: () => {
          navigate("add");
        },
      },
      {
        key: "meta+a",
        action: () => {
          navigate("add");
        },
      },
    ],
    enabled: true,
  });

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useProductSchemasList({
      search: debouncedSearch,
      limit: 50,
      storeId: storeId,
    });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const calculateTotal = (schema) => {
    const additionalChargesTotal =
      schema.additional_charges?.reduce(
        (sum, charge) => sum + charge.amount,
        0
      ) || 0;
    return schema.sub_total + additionalChargesTotal;
  };

  const allSchemas = data?.pages
    ? data.pages.flatMap((page) => page.data || [])
    : [];

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Product Schema Access Restricted"
        message="You don't have permission to view this product schema. Please contact your administrator if you believe this is an error."
      />
    );
  }

  return (
    <div className="w-full space-y-2">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <h2 className="text-2xl font-bold">Products Schema</h2>
        {hasCreatePermission && (
          <Button className="!gap-0" onClick={() => navigate("add")}>
            <Plus className="mr-2 h-4 w-4" /> <u>A</u>dd Product Schema
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 flex items-center gap-2">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            ref={searchRef}
            placeholder="Search schemas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setSearchTerm("");
          }}
          disabled={!searchTerm}
          className="border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
        >
          Clear Filters
        </Button>
      </div>

      <div className="rounded-md border overflow-x-auto h-[calc(100vh-184px)]  md:h-[calc(100vh-152px)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product Name</TableHead>
              <TableHead>Product Code</TableHead>
              <TableHead className="min-w-[100px]">Items</TableHead>
              <TableHead className="min-w-[100px]">Quantity</TableHead>
              <TableHead className="min-w-[150px]">Created At</TableHead>
              <TableHead className="min-w-[120px]">Sub Total</TableHead>
              <TableHead className="min-w-[120px]">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allSchemas.length > 0 &&
              allSchemas?.map((schema, index) => (
                <TableRow
                  key={schema.id}
                  onClick={() => navigate(`${schema.id}`)}
                  className={`cursor-pointer product-schema-row hover:bg-blue-200 hover:border-blue-200 ${
                    selectedIndex === index ? "bg-slate-100" : ""
                  }`}
                  data-product-schema-id={schema.id}
                >
                  <TableCell className="min-w-[200px] truncate">
                    {schema?.product?.name || "-"}
                  </TableCell>
                  <TableCell className="min-w-[200px] truncate">
                    {schema?.product?.code || "-"}
                  </TableCell>
                  <TableCell className="min-w-[100px]">
                    {schema?.total_items}
                  </TableCell>
                  <TableCell className="min-w-[100px]">
                    {schema?.total_quantity}
                  </TableCell>
                  <TableCell className="min-w-[150px] whitespace-nowrap">
                    {dateFormateDDMMYYYY(schema?.created_at)}
                  </TableCell>
                  <TableCell className="min-w-[120px]">
                    {formatCurrency(schema?.sub_total)}
                  </TableCell>
                  <TableCell className="min-w-[120px] font-medium">
                    {formatCurrency(calculateTotal(schema))}
                  </TableCell>
                </TableRow>
              ))}
            {isLoading || isFetchingNextPage ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                </TableCell>
              </TableRow>
            ) : !isLoading && allSchemas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  <span className="text-sm text-muted-foreground">
                    No product schemas found
                  </span>
                </TableCell>
              </TableRow>
            ) : (
              hasNextPage && (
                <TableRow ref={ref}>
                  <TableCell colSpan={7} className="text-center">
                    <span className="text-sm text-muted-foreground">
                      Loading more...
                    </span>
                  </TableCell>
                </TableRow>
              )
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
