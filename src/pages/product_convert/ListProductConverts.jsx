"use client";

import { Button } from "@/components/ui/button";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { Loader2, Search, ReplaceIcon } from "lucide-react";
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
import { formatDate } from "@/lib/utils";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { useProductConvertList } from "@/hooks/use-product-convert";
import { ConvertProductSchemaDialog } from "@/components/porduct_conversion/ConversionDialog";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate";

export default function ProductConvert() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const debouncedSearch = useDebounce(searchTerm, 500);
  const { ref, inView } = useInView();
  const { storeId } = useParams();
  const searchRef = useRef(null);
  const hasReadPermission = useHasPermission(storeId, "productConversion.read");
  const hasCreatePermission = useHasPermission(
    storeId,
    "productConversion.create"
  );

  useSearchShortcut({
    selector: 'input[placeholder*="Search products..."]',
    shortcut: "/",
    enabled: true,
  });

  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+c",
        action: () => {
          setOpen(true);
        },
      },
      {
        key: "meta+c",
        action: () => {
          setOpen(true);
        },
      },
    ],
    enabled: true,
  });

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useProductConvertList({
      search: debouncedSearch,
      store_id: storeId,
      limit: 50,
      storeId: storeId,
    });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const { selectedIndex } = useKeyboardNavigation({
    selector: ".product-convert-row",
    onNavigate: (element) => {
      const productConvertId = element.dataset.productConvertId;
      if (productConvertId) {
        navigate(`${productConvertId}`);
      }
    },
    enabled: true,
  });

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
        <h2 className="text-2xl font-bold">Products Conversation List</h2>
        {hasCreatePermission && (
          <Button className="!gap-0" onClick={() => setOpen(true)}>
            <ReplaceIcon className="mr-2 h-4 w-4" /> <u>C</u>onvert Product
            Schema
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 flex items-center gap-2">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            ref={searchRef}
            placeholder="Search products..."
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

      <div className="rounded-md border overflow-x-auto lg:h-[calc(100vh-150px)]  md:h-[calc(100vh-152px)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[200px]">Product Name</TableHead>
              <TableHead className="min-w-[200px]">Product Code</TableHead>
              <TableHead className="min-w-[100px]">Quantity</TableHead>
              <TableHead className="min-w-[150px]">Created At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allSchemas.length > 0 &&
              allSchemas?.map((schema, index) => (
                <TableRow
                  key={schema.id}
                  onClick={() => navigate(`${schema.id}`)}
                  className={`cursor-pointer product-convert-row hover:bg-blue-200 hover:border-blue-200 ${
                    selectedIndex === index ? "bg-slate-100" : ""
                  }`}
                  data-product-convert-id={schema.id}
                >
                  <TableCell className="min-w-[200px] truncate">
                    {schema?.product?.name || "-"}
                  </TableCell>
                  <TableCell className="min-w-[200px] truncate">
                    {schema?.product?.code || "-"}
                  </TableCell>
                  <TableCell className="min-w-[100px]">
                    {schema?.quantity}
                  </TableCell>
                  <TableCell className="min-w-[150px] whitespace-nowrap">
                    {dateFormateDDMMYYYY(schema?.created_at)}
                  </TableCell>
                </TableRow>
              ))}

            {isLoading || isFetchingNextPage ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  <div className="flex items-center justify-center p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                </TableCell>
              </TableRow>
            ) : !isLoading && allSchemas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  <span className="text-sm text-muted-foreground">
                    No product conversions found
                  </span>
                </TableCell>
              </TableRow>
            ) : (
              hasNextPage && (
                <TableRow ref={ref}>
                  <TableCell colSpan={4} className="text-center">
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
      <ConvertProductSchemaDialog
        open={open}
        onOpenChange={setOpen}
        storeId={storeId}
      />
    </div>
  );
}
