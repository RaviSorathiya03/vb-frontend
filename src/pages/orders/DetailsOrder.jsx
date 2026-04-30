"use client"

import { ArrowLeft, Loader2, Edit, FileText, CheckCircle, ExternalLink, Image as ImageIcon, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { getOrderById, generateOrderSaleBill, updateOrderStatus } from "@/services/api"
import { toast } from "react-hot-toast"
import { formatDateWithTime } from "@/utils/customeDateFormate"
import { useHasPermission } from "@/context/PermissionsContext"
import { NoPermission } from "@/components/ui/no-permission"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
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
import { serverDetails } from "@/config"
import { useParams, useNavigate, useLocation } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

export default function DetailsOrder() {
    const [selectedImage, setSelectedImage] = useState(null)
    const { storeId, orderId } = useParams()
    const navigate = useNavigate()
    const location = useLocation()
    const queryClient = useQueryClient()

    const hasReadPermission = useHasPermission(storeId, "transaction.read")
    const hasUpdatePermission = useHasPermission(storeId, "transaction.update")

    const { data: order, isLoading, isError, error } = useQuery({
        queryKey: ["order", orderId],
        queryFn: () => getOrderById(orderId),
        enabled: !!orderId && hasReadPermission,
    })
    const orderData = order?.data || order || {}

    const generateSaleBillMutation = useMutation({
        mutationFn: () => generateOrderSaleBill(orderId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["order", orderId] });
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["bills"] });
            toast.success("Sale bill generated successfully");
        },
        onError: (error) => {
            toast.error(`Failed to generate sale bill: ${error.message || "Unknown error"}`);
        },
    })

    const updateStatusMutation = useMutation({
        mutationFn: ({ id, data }) => updateOrderStatus(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["order", orderId] });
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["bills"] });
            toast.success("Order status updated successfully");
        },
        onError: (error) => {
            toast.error(`Error updating order status: ${error.message || "Unknown error"}`);
        },
    })

    const handleBack = () => {
        if (location.state?.returnTo) {
            navigate(location.state.returnTo)
            return
        }

        if (location.state?.fromClientDetails && orderData.party_id) {
            const pathPrefix = orderData.party?.type === "supplier" ? "parties" : "clients";
            navigate(`/stores/${storeId}/${pathPrefix}/${orderData.party_id}?tab=orders`);
            return
        }

        navigate(-1)
    }

    if (!hasReadPermission) {
        return <NoPermission title="Order Details" description="You don't have permission to view this page" />
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (isError) {
        return (
            <div className="container mx-auto px-4 py-8">
                <Button variant="ghost" onClick={handleBack} className="mb-6">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>
                <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700">
                    <p>Failed to load order details: {error?.message || "Unknown error"}</p>
                </div>
            </div>
        )
    }

    const items = orderData.products || []
    const client = orderData.party || {}

    const hasSaleBill = orderData.sale_bill || !!orderData.sale_transaction_id

    const canGenerateSaleBill = hasUpdatePermission &&
        orderData.type === 'sale' &&
        !hasSaleBill &&
        ['accept', 'out_for_delivery', 'delivered'].includes(orderData.status)

    const canUpdateStatus = hasUpdatePermission && (orderData.status === "accept" || orderData.status === "out_for_delivery")

    const handleViewSaleBill = () => {
        if (!orderData.sale_transaction_id) {
            toast.error("Sale bill transaction not found for this order.");
            return;
        }
        navigate(`/stores/${storeId}/bills/sale/${orderData.sale_transaction_id}`)
    }

    return (
        <div className="space-y-6 pt-16 md:pt-0">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={handleBack}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Order #{orderData.serial_number}</h1>
                        <p className="text-sm text-muted-foreground">
                            Placed on {formatDateWithTime(orderData.created_at || orderData.date)}
                        </p>
                    </div>
                </div>

                <div className="flex gap-2 items-center flex-wrap">

                    {hasSaleBill && (
                        <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-800 border border-green-200 text-sm font-medium">
                            <CheckCircle className="h-3.5 w-3.5" />
                            Sale Bill Generated
                        </div>
                    )}

                    {hasSaleBill && (
                        <Button variant="outline" onClick={handleViewSaleBill}>
                            <ExternalLink className="mr-2 h-4 w-4" />
                            View Sale Bill
                        </Button>
                    )}

                    {canGenerateSaleBill && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="default"
                                    disabled={generateSaleBillMutation.isPending}
                                >
                                    {generateSaleBillMutation.isPending ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <FileText className="mr-2 h-4 w-4" />
                                            Generate Sale Bill
                                        </>
                                    )}
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Generate Sale Bill?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This will debit ₹{orderData.total?.toFixed(2)} from {client.name}'s balance. This action cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel disabled={generateSaleBillMutation.isPending}>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={() => generateSaleBillMutation.mutate()}
                                        disabled={generateSaleBillMutation.isPending}
                                    >
                                        {generateSaleBillMutation.isPending ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Generating...
                                            </>
                                        ) : (
                                            "Confirm"
                                        )}
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}

                    {canUpdateStatus && (
                        <Select
                            value={orderData.status}
                            onValueChange={(value) => {
                                updateStatusMutation.mutate({ id: orderId, data: { status: value } });
                            }}
                            disabled={updateStatusMutation.isPending}
                        >
                            <SelectTrigger className="w-[170px] h-9 text-sm font-medium bg-white">
                                <SelectValue placeholder="Update Status" />
                            </SelectTrigger>
                            <SelectContent>
                                {orderData.status === "accept" && (
                                    <SelectItem value="accept" disabled>Accepted</SelectItem>
                                )}
                                {(orderData.status === "accept" || orderData.status === "out_for_delivery") && (
                                    <SelectItem value="out_for_delivery" className="text-purple-600 focus:text-purple-800">Out for Delivery</SelectItem>
                                )}
                                <SelectItem value="delivered" className="text-green-600 focus:text-green-800">Delivered</SelectItem>
                                {!orderData.sale_bill && (
                                    <SelectItem value="cancelled" className="text-slate-600 focus:text-slate-800">Cancelled</SelectItem>
                                )}
                            </SelectContent>
                        </Select>
                    )}

                    {orderData.status !== 'delivered' && orderData.status !== 'cancelled' && orderData.status !== 'reject' && !orderData.sale_bill && (
                        <Button
                            variant="outline"
                            onClick={() => navigate(`/stores/${storeId}/orders/edit/${orderId}`)}
                        >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Order
                        </Button>
                    )}

                    <div className={`px-3 py-1 rounded-full border text-sm font-medium capitalize ${orderData.status === 'accept' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                        orderData.status === 'reject' ? 'bg-red-100 text-red-800 border-red-200' :
                            orderData.status === 'out_for_delivery' ? 'bg-purple-100 text-purple-800 border-purple-200' :
                                orderData.status === 'delivered' ? 'bg-green-100 text-green-800 border-green-200' :
                                    orderData.status === 'cancelled' ? 'bg-slate-100 text-slate-800 border-slate-200' :
                                        orderData.status === 'pending' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                                            'bg-gray-100 text-gray-800 border-gray-200'
                        }`}>
                        Status: {orderData.status === 'accept' ? 'Accepted' :
                            orderData.status === 'reject' ? 'Rejected' :
                                orderData.status === 'out_for_delivery' ? 'Out for Delivery' :
                                    orderData.status?.replace(/_/g, " ") || "Pending"}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Items</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left font-medium p-2 text-muted-foreground">Product</th>
                                            <th className="text-center font-medium p-2 text-muted-foreground">Qty</th>
                                            <th className="text-right font-medium p-2 text-muted-foreground">Rate</th>
                                            <th className="text-right font-medium p-2 text-muted-foreground">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((item, index) => {
                                            const productImage = item.images && item.images.length > 0 ? item.images[0].image : null;

                                            return (
                                                <tr
                                                    key={index}
                                                    className="border-b last:border-0 hover:bg-slate-50 transition-colors"
                                                >
                                                    <td className="p-2">
                                                        <div className="flex items-center gap-3">
                                                            {productImage ? (
                                                                <img
                                                                    src={`${serverDetails.imageUrl}files/${productImage}`}
                                                                    alt={item.name}
                                                                    className="w-12 h-12 rounded border object-cover shrink-0 bg-white cursor-zoom-in hover:opacity-80 transition-opacity"
                                                                    onClick={() => setSelectedImage({
                                                                        url: `${serverDetails.imageUrl}files/${productImage}`,
                                                                        name: item.name || item.product_name
                                                                    })}
                                                                />
                                                            ) : (
                                                                <div className="w-12 h-12 bg-slate-100 border rounded flex items-center justify-center shrink-0">
                                                                    <ImageIcon className="w-5 h-5 text-slate-400" />
                                                                </div>
                                                            )}
                                                            <div
                                                                className="cursor-pointer"
                                                                onClick={() => navigate(`/stores/${storeId}/products/${item.id || item.product_id}`, {
                                                                    state: { returnTo: `/stores/${storeId}/orders/${orderId}` }
                                                                })}
                                                            >
                                                                <div className="font-medium text-blue-600 hover:underline">
                                                                    {item.name || item.product_name}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    {item.code || item.product_code}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="text-center p-2">{item.quantity}</td>
                                                    <td className="text-right p-2">{item.rate || item.price}</td>
                                                    <td className="text-right p-2">{item.amount || item.total}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    {
                        orderData.remark && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Remarks</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">{orderData.remark}</p>
                                </CardContent>
                            </Card>
                        )
                    }
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Customer Details</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="font-medium">{client.name}</div>
                                <div className="text-sm text-muted-foreground">{client.phone_number}</div>
                                {client.address && <div className="text-sm text-muted-foreground">{client.address}</div>}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span>{orderData.sub_total?.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Discount ({orderData.discount || 0}%)</span>
                                <span>- {((orderData.sub_total * (orderData.discount || 0)) / 100).toFixed(2)}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between font-bold text-lg">
                                <span>Total</span>
                                <span>{orderData.total?.toFixed(2)}</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
                <DialogContent className="max-w-4xl border-none bg-transparent p-0 shadow-none flex items-center justify-center sm:max-w-[90vw]">
                    <DialogHeader className="sr-only">
                        <DialogTitle>{selectedImage?.name}</DialogTitle>
                    </DialogHeader>
                    <div className="relative w-full h-full flex items-center justify-center p-4">
                        <img
                            src={selectedImage?.url}
                            alt={selectedImage?.name}
                            className="max-h-[85vh] max-w-full rounded-md object-contain shadow-2xl transition-transform duration-300 ease-in-out"
                        />
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute top-2 right-2 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors backdrop-blur-sm z-50"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}