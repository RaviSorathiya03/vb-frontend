"use client";

import { Button } from "@/components/ui/button";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { ArrowLeft, FileText, IndianRupee, Package, Trash } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteProductConvert, useProductConvertDetail } from "@/hooks/use-product-convert";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

export default function ProductConvertDetailsPage() {
  const navigate = useNavigate();
  const { product_conversion_id } = useParams();
  const deleteProductConvertMutation = useDeleteProductConvert();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useKeyboardShortcut({
    shortcuts: [
      { 
        key: 'ctrl+d', 
        action: () => {
          setIsDeleteModalOpen(true);
        }
      },
      { 
        key: 'meta+d', 
        action: () => {
          setIsDeleteModalOpen(true);
        }
      }
    ],
    enabled: true
  })

  const { data, isLoading } = useProductConvertDetail(product_conversion_id);

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd MMM yyyy, hh:mm a');
  };

  const handleDeleteConfirm = () => {
    deleteProductConvertMutation.mutate(product_conversion_id, {
      onSuccess: () => {
        console.log("Product Convert deleted successfully");
        setIsDeleteModalOpen(false);
        navigate(-1);
      },
    });
  };

  useKeyboardShortcut({
    shortcuts: [
      { 
        key: 'backspace', 
        action: ()=>{
          navigate(-1);
        }
      },
    ],
    enabled: true
  })

  const handleBack = () => {
    navigate(-1);
  }
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-[200px]" />
        <div className="grid gap-2 md:grid-cols-2">
          <Skeleton className="h-[200px]" />
          <Skeleton className="h-[200px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-2xl font-bold">{data?.product?.name}</h2>
        </div>
        <Button onClick={() => setIsDeleteModalOpen(true)} variant="destructive"  className="!gap-0">
          <Trash className="mr-2 h-4 w-4" /> <u>D</u>elete Product Schema
        </Button>
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        {/* Basic Information */}
        <Card className="rounded-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Created At</p>
                <p className="font-medium">{formatDate(data?.created_at)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Updated At</p>
                <p className="font-medium">{formatDate(data?.updated_at)}</p>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Created By</p>
                <p className="font-medium">{data?.created_by?.name || "Unknown User"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Updated By</p>
                <p className="font-medium">{data?.updated_by?.name || "Unknown User"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
                {/* Add a new card for Quantity Information */}
                <Card className="rounded-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Quantity Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Total Quantity</p>
                <p className="font-medium">{data?.quantity || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Items</p>
                <p className="font-medium">{data?.items?.length || 0}</p>
              </div>
            </div>
            <Separator />
            <div>
              <p className="text-sm text-muted-foreground">Remark</p>
              <p className="mt-1">{data?.remark || "No remark provided"}</p>
            </div>
          </CardContent>
        </Card>

        {/* Additional Charges */}
        <Card className="rounded-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-primary" />
              Additional Charges
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.additional_charges?.length > 0 ? (
              <div className="space-y-2">
                {data.additional_charges.map((charge, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="font-medium">{charge.name}</span>
                    <Badge variant="outline">{formatCurrency(charge.amount)}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No additional charges</p>
            )}
          </CardContent>
        </Card>



        {/* Items List */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data?.items?.map((item, index) => (
                <div key={item.product_id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{index + 1}</Badge>
                    <div>
                      <p className="font-medium">{item.product?.name || "Unknown Product"}</p>
                      {item.remark && (
                        <p className="text-sm text-muted-foreground">{item.remark}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Qty: {item.quantity}</Badge>
                    <Badge variant="outline">
                      {formatCurrency(item.product.purchase_price * item.quantity)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
            {/* Delete Confirmation Dialog */}
            <ConfirmationDialog
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title="Delete Product Convert"
        description={`Are you sure you want to delete Product Convert ${data?.product?.name} This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        confirmText="Delete Product Convert"
        confirmVariant="destructive"
        isLoading={deleteProductConvertMutation.isPending}
      />
    </div>
  );
}
