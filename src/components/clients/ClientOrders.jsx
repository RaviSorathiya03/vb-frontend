"use client"

import { useState, useCallback } from "react"
import { CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Loader2, Smartphone, Monitor } from "lucide-react"
import { useDebounce } from "@/hooks/useDebounce"
import { orderList } from "@/services/api"
import { useQuery } from "@tanstack/react-query"
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { useSearchShortcut } from "@/hooks/useSearchShortcut"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation"
import { useHasPermission } from "@/context/PermissionsContext"
import { NoPermission } from "@/components/ui/no-permission"
import { formatDateWithTime } from "@/utils/customeDateFormate"

export default function ClientOrders({ clientId }) {
    const { storeId } = useParams();
    const [dateRange, setDateRange] = useState({ from: null, to: null })
    const [searchQuery, setSearchQuery] = useState("")
    const navigate = useNavigate()
    const location = useLocation()

    const hasReadPermission = useHasPermission(storeId, "transaction.read")


    const debouncedSearch = useDebounce(searchQuery, 500)
    const [page, setPage] = useState(1);
    const limit = 20;

    const {
        data: response,
        status,
        error,
        refetch,
        isFetching
    } = useQuery({
        queryKey: ["clientOrders", storeId, clientId, page, dateRange.from, dateRange.to, debouncedSearch],
        queryFn: () => {
            const params = {
                limit,
                offset: (page - 1) * limit,
                party_id: clientId,
            }
            if (dateRange.from) params.from = dateRange.from instanceof Date ? dateRange.from.toISOString() : dateRange.from;
            if (dateRange.to) params.to = dateRange.to instanceof Date ? dateRange.to.toISOString() : dateRange.to;
            if (debouncedSearch) params.search = debouncedSearch;

            return orderList(storeId, params);
        },
        enabled: !!clientId && hasReadPermission,
        keepPreviousData: true
    });

    const orders = response?.data || response || [];
    const totalCount = parseInt(orders[0]?.pagination_total_count || 0);
    const totalPages = Math.ceil(totalCount / limit);

    const buildReturnToPath = useCallback(() => {
        const nextSearchParams = new URLSearchParams(location.search);
        nextSearchParams.set("tab", "orders");
        const search = nextSearchParams.toString();
        return search ? `${location.pathname}?${search}` : location.pathname;
    }, [location.pathname, location.search]);

    const getNavigationState = useCallback(() => ({
        fromClientDetails: true,
        returnTo: buildReturnToPath(),
    }), [buildReturnToPath]);

    const navigateToOrderDetails = useCallback((id) => {
        navigate(`/stores/${storeId}/orders/${id}`, { state: getNavigationState() })
    }, [getNavigationState, navigate, storeId]);

    const { selectedIndex } = useKeyboardNavigation({
        selector: '.order-row',
        onNavigate: (element) => {
            const orderId = element.dataset.orderId
            if (orderId) {
                navigateToOrderDetails(orderId)
            }
        },
        enabled: true
    })

    // Use search shortcut hook
    useSearchShortcut({
        selector: 'input[placeholder="Search orders..."]',
        shortcut: '/',
        enabled: true
    })



    if (!hasReadPermission) {
        return <NoPermission title="Orders" description="You don't have permission to view this page" />
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <CardTitle className="text-xl font-bold">Client Orders</CardTitle>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search orders... (Press / to focus)"
                        className="pl-8"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <DateRangePicker value={dateRange} onChange={setDateRange} />
                    <Button
                        variant="outline"
                        onClick={() => {
                            setPage(1);
                            setDateRange({ from: null, to: null });
                            setSearchQuery("");
                        }}
                        disabled={!dateRange.from && !searchQuery}
                        className="border-red-500 text-red-500 hover:bg-red-50"
                    >
                        Clear
                    </Button>
                </div>
            </div>

            {status === "loading" ? (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : status === "error" ? (
                <div className="text-center py-10 text-destructive">
                    Error loading orders: {error.message}
                    <Button variant="outline" size="sm" className="ml-2" onClick={() => refetch()}>Retry</Button>
                </div>
            ) : orders.length > 0 ? (
                <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow>
                                <TableHead className="w-[120px]">Bill No</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-center">Source</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Amount</TableHead>

                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map((order, index) => (
                                <TableRow
                                    key={order.id}
                                    className={`order-row cursor-pointer transition-colors ${selectedIndex === index ? "bg-slate-50" : "hover:bg-slate-50"}`}
                                    data-order-id={order.id}
                                    onClick={() => navigateToOrderDetails(order.id)}
                                >
                                    <TableCell className="font-medium">{order.serial_number}</TableCell>
                                    <TableCell className="text-slate-600">{formatDateWithTime(order.created_at || order.date)}</TableCell>
                                    <TableCell className="text-center">
                                        <div className="flex items-center justify-center gap-1.5 text-slate-500">
                                            {order.from === "mobile" ? (
                                                <><Smartphone className="w-4 h-4 text-emerald-500" /><span className="text-xs font-medium">Mobile</span></>
                                            ) : (
                                                <><Monitor className="w-4 h-4 text-blue-500" /><span className="text-xs font-medium">Web</span></>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`capitalize text-xs font-semibold px-2.5 py-1 rounded-full border ${order.status === "pending" ? "bg-amber-50 text-amber-700 border-amber-200" :
                                            order.status === "accept" ? "bg-blue-50 text-blue-700 border-blue-200" :
                                                order.status === "reject" ? "bg-red-50 text-red-700 border-red-200" :
                                                    order.status === "out_for_delivery" ? "bg-purple-50 text-purple-700 border-purple-200" :
                                                        order.status === "delivered" ? "bg-green-50 text-green-700 border-green-200" :
                                                            order.status === "cancelled" ? "bg-slate-50 text-slate-700 border-slate-200" :
                                                                "bg-slate-50 text-slate-700 border-slate-200"
                                            }`}>
                                            {order.status ? order.status.replace(/_/g, " ") : "Accepted"}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right font-bold text-slate-900">₹{(order.amount || order.total)?.toLocaleString()}</TableCell>

                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <div className="py-4 border-t px-4 bg-slate-50">
                        {totalPages > 1 && (
                            <Pagination>
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            disabled={page === 1}
                                            className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                        />
                                    </PaginationItem>

                                    {[...Array(totalPages)].map((_, i) => {
                                        const pageNumber = i + 1;
                                        // Show first page, last page, current page, and one around current
                                        if (
                                            pageNumber === 1 ||
                                            pageNumber === totalPages ||
                                            (pageNumber >= page - 1 && pageNumber <= page + 1)
                                        ) {
                                            return (
                                                <PaginationItem key={pageNumber}>
                                                    <PaginationLink
                                                        onClick={() => setPage(pageNumber)}
                                                        isActive={page === pageNumber}
                                                        className="cursor-pointer"
                                                    >
                                                        {pageNumber}
                                                    </PaginationLink>
                                                </PaginationItem>
                                            );
                                        } else if (
                                            pageNumber === page - 2 ||
                                            pageNumber === page + 2
                                        ) {
                                            return <span key={pageNumber} className="px-2 text-slate-400">...</span>;
                                        }
                                        return null;
                                    })}

                                    <PaginationItem>
                                        <PaginationNext
                                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                            disabled={page === totalPages}
                                            className={page === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        )}
                        <div className="text-center mt-2 text-xs text-slate-500">
                            Showing {orders.length} of {totalCount} orders
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-20 border-2 border-dashed rounded-lg bg-slate-50">
                    <p className="text-slate-400 font-medium">No sales orders found.</p>
                </div>
            )}


        </div>
    )
}
