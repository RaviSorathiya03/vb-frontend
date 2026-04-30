"use client"

import { useState, useRef, useCallback, useMemo } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Loader2, Check, X, Clock, CheckCircle, Truck, PackageCheck, XCircle, Ban } from "lucide-react"
import { useDebounce } from "@/hooks/useDebounce"
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver"
import { useOrders } from "@/hooks/useOrders"
import { useNavigate, useParams } from "react-router-dom"
import { useSearchShortcut } from "@/hooks/useSearchShortcut"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation"
import { useHasPermission } from "@/context/PermissionsContext"
import { NoPermission } from "@/components/ui/no-permission"
import { formatDateWithTime } from "@/utils/customeDateFormate"
import { toast } from "react-hot-toast"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export default function ListOrders() {
    const { storeId } = useParams();
    const [dateRange, setDateRange] = useState({ from: null, to: null })
    const [searchQuery, setSearchQuery] = useState("")
    const navigate = useNavigate()
    const queryClient = useQueryClient();

    const hasReadPermission = useHasPermission(storeId, "transaction.read")
    const hasUpdatePermission = useHasPermission(storeId, "transaction.update")

    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
    const [actionType, setActionType] = useState(null) // 'accept' or 'reject'
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [statusFilter, setStatusFilter] = useState("all")

    const debouncedSearch = useDebounce(searchQuery, 500)
    const loadMoreRef = useRef(null)

    const {
        orders,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        status,
        error,
        refetch,
        acceptMutation,
        rejectMutation,
        updateStatusMutation
    } = useOrders(storeId, {
        from: dateRange.from,
        to: dateRange.to,
        search: debouncedSearch,
        status: statusFilter,
        enabled: hasReadPermission
    })

    // Compute status counts from the loaded orders
    const statusCounts = useMemo(() => {
        const counts = { pending: 0, accept: 0, out_for_delivery: 0, delivered: 0, reject: 0, cancelled: 0 };
        orders.forEach(order => {
            if (counts.hasOwnProperty(order.status)) {
                counts[order.status]++;
            }
        });
        return counts;
    }, [orders]);

    const statusCards = [
        { key: "pending", label: "Pending", count: statusCounts.pending, icon: Clock, bgColor: "bg-amber-50", textColor: "text-amber-700", borderColor: "border-amber-200", iconColor: "text-amber-500" },
        { key: "accept", label: "Accepted", count: statusCounts.accept, icon: CheckCircle, bgColor: "bg-blue-50", textColor: "text-blue-700", borderColor: "border-blue-200", iconColor: "text-blue-500" },
        { key: "out_for_delivery", label: "Out for Delivery", count: statusCounts.out_for_delivery, icon: Truck, bgColor: "bg-purple-50", textColor: "text-purple-700", borderColor: "border-purple-200", iconColor: "text-purple-500" },
        { key: "delivered", label: "Delivered", count: statusCounts.delivered, icon: PackageCheck, bgColor: "bg-green-50", textColor: "text-green-700", borderColor: "border-green-200", iconColor: "text-green-500" },
        { key: "reject", label: "Rejected", count: statusCounts.reject, icon: XCircle, bgColor: "bg-red-50", textColor: "text-red-700", borderColor: "border-red-200", iconColor: "text-red-500" },
        { key: "cancelled", label: "Cancelled", count: statusCounts.cancelled, icon: Ban, bgColor: "bg-slate-50", textColor: "text-slate-700", borderColor: "border-slate-200", iconColor: "text-slate-500" },
    ];

    const { selectedIndex } = useKeyboardNavigation({
        selector: '.order-row',
        onNavigate: (element) => {
            const orderId = element.dataset.orderId
            if (orderId) {
                navigate(`/stores/${storeId}/orders/${orderId}`)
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


    const handleActionClick = (type, order) => {
        setActionType(type);
        setSelectedOrder(order);
        setConfirmDialogOpen(true);
    };

    const handleConfirmAction = async () => {
        if (!selectedOrder) return;
        try {
            if (actionType === 'accept') {
                await acceptMutation.mutateAsync(selectedOrder.id);
            } else if (actionType === 'reject') {
                await rejectMutation.mutateAsync(selectedOrder.id);
            }
            setConfirmDialogOpen(false);
            setSelectedOrder(null);
            setActionType(null);
        } catch (error) {
            // Error is handled by mutation onError in the hook (toast)
            setConfirmDialogOpen(false);
        }
    };

    const onIntersect = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage()
        }
    }, [fetchNextPage, hasNextPage, isFetchingNextPage])

    useIntersectionObserver(loadMoreRef, onIntersect)

    if (!hasReadPermission) {
        return <NoPermission title="Orders" description="You don't have permission to view this page" />
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <CardTitle className="text-2xl font-bold">Manage Orders</CardTitle>
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {statusCards.map((card) => {
                            const Icon = card.icon;
                            const isActive = statusFilter === card.key;
                            return (
                                <div
                                    key={card.key}
                                    onClick={() => setStatusFilter(isActive ? "all" : card.key)}
                                    className={`cursor-pointer flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium transition-all ${isActive
                                        ? `${card.bgColor} ${card.borderColor} ${card.textColor}`
                                        : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                                        }`}
                                >
                                    <Icon className={`h-3 w-3 ${card.iconColor}`} />
                                    <span>{card.label}</span>
                                    <span className={`font-bold ${isActive ? card.textColor : 'text-slate-700'}`}>{card.count}</span>
                                </div>
                            );
                        })}
                    </div>

                    <Button onClick={() => navigate(`/stores/${storeId}/orders/add`)}>
                        Create Order
                    </Button>

                </div>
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
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[160px]">
                            <SelectValue placeholder="Filter by Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="accept">Accepted</SelectItem>
                            <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="reject">Rejected</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                    </Select>
                    <DateRangePicker value={dateRange} onChange={setDateRange} />
                    <Button
                        variant="outline"
                        onClick={() => {
                            setDateRange({ from: null, to: null });
                            setSearchQuery("");
                            setStatusFilter("all");
                        }}
                        disabled={!dateRange.from && !searchQuery && statusFilter === "all"}
                        className="border-red-500 text-red-500 hover:bg-red-50"
                    >
                        Clear
                    </Button>
                </div>
            </div>

            {
                status === "loading" && !isFetchingNextPage ? (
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
                                    <TableHead>Client</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead className="text-center">Update Status</TableHead>
                                    <TableHead className="text-center">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders.map((order, index) => (
                                    <TableRow
                                        key={order.id}
                                        className={`order-row cursor-pointer transition-colors ${selectedIndex === index ? "bg-slate-50" : "hover:bg-slate-50"}`}
                                        data-order-id={order.id}
                                        onClick={(e) => {
                                            if (e.target.closest('button')) return;
                                            navigate(`/stores/${storeId}/orders/${order.id}`);
                                        }}
                                    >
                                        <TableCell className="font-medium">{order.serial_number}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-slate-900">{order.party?.name}</span>
                                                <span className="text-xs text-slate-500">{order.party?.phone_number}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-slate-600">{formatDateWithTime(order.created_at || order.date)}</TableCell>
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
                                        <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                                            {((order.status === "accept" || order.status === "out_for_delivery") && hasUpdatePermission) ? (
                                                <Select
                                                    value={order.status}
                                                    onValueChange={(value) => {
                                                        // Immediately trigger mutation
                                                        updateStatusMutation.mutate({ id: order.id, data: { status: value } });
                                                    }}
                                                    disabled={updateStatusMutation.isPending}
                                                >
                                                    <SelectTrigger className="w-[140px] h-8 text-xs font-medium mx-auto bg-white">
                                                        <SelectValue placeholder="Update Status" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {/* We already know it's at least accepted. */}
                                                        {order.status === "accept" && (
                                                            <SelectItem value="accept" disabled>Accepted</SelectItem>
                                                        )}
                                                        {(order.status === "accept" || order.status === "out_for_delivery") && (
                                                            <SelectItem value="out_for_delivery" className="text-purple-600 focus:text-purple-800">Out for Delivery</SelectItem>
                                                        )}
                                                        <SelectItem value="delivered" className="text-green-600 focus:text-green-800">Delivered</SelectItem>

                                                        {/* Hide cancelled if sale_bill is generated */}
                                                        {!order.sale_bill && (
                                                            <SelectItem value="cancelled" className="text-slate-600 focus:text-slate-800">Cancelled</SelectItem>
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                                                {order.status === "pending" ? (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 px-2 text-emerald-600 border-emerald-200 hover:bg-emerald-600 hover:text-white transition-all"
                                                            onClick={() => handleActionClick('accept', order)}
                                                            disabled={acceptMutation.isPending || rejectMutation.isPending}
                                                        >
                                                            {acceptMutation.isPending && selectedOrder?.id === order.id && actionType === 'accept' ? (
                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                            ) : (
                                                                <Check className="h-4 w-4 mr-1" />
                                                            )}
                                                            Accept
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 px-2 text-red-600 border-red-200 hover:bg-red-600 hover:text-white transition-all"
                                                            onClick={() => handleActionClick('reject', order)}
                                                            disabled={acceptMutation.isPending || rejectMutation.isPending}
                                                        >
                                                            {rejectMutation.isPending && selectedOrder?.id === order.id && actionType === 'reject' ? (
                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                            ) : (
                                                                <X className="h-4 w-4 mr-1" />
                                                            )}
                                                            Reject
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-8 text-slate-400"
                                                        onClick={() => navigate(`/stores/${storeId}/orders/${order.id}`)}
                                                    >
                                                        View Details
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div ref={loadMoreRef} className="py-4 flex justify-center bg-slate-50 border-t">
                            {isFetchingNextPage ? (
                                <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                            ) : !hasNextPage && orders.length > 0 ? (
                                <span className="text-sm text-slate-400 font-medium">End of list</span>
                            ) : null}
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-20 border-2 border-dashed rounded-lg bg-slate-50">
                        <p className="text-slate-400 font-medium">No sales orders found.</p>
                    </div>
                )
            }

            <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {actionType === 'accept' ? "Accept Order?" : "Reject Order?"}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {actionType === 'accept'
                                ? `Are you sure you want to accept order #${selectedOrder?.serial_number}? This will update the inventory.`
                                : `Are you sure you want to reject order #${selectedOrder?.serial_number}? This action cannot be undone.`}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={acceptMutation.isPending || rejectMutation.isPending}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                handleConfirmAction();
                            }}
                            className={actionType === 'reject' ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"}
                            disabled={acceptMutation.isPending || rejectMutation.isPending}
                        >
                            {acceptMutation.isPending || rejectMutation.isPending ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {actionType === 'accept' ? "Accepting..." : "Rejecting..."}
                                </>
                            ) : (
                                actionType === 'accept' ? "Confirm Acceptance" : "Confirm Rejection"
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div >
    )
}
