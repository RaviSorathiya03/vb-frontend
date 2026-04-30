"use client";

import { Button } from "@/components/ui/button";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { ArrowLeft, Edit, FileText, IndianRupee, Package, Trash } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteProductSchema, useProductSchemaDetail } from "@/hooks/use-product-schema";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useState } from "react";
import toast from "react-hot-toast";

export default function ProductSchemaDetailsPage() {
  const navigate = useNavigate();
  const { productId } = useParams();
  const { storeId } = useParams();
  const hasReadPermission = useHasPermission(storeId, "productConversion.read");
  const hasUpdatePermission = useHasPermission(storeId, "productConversion.update");
  const hasDeletePermission = useHasPermission(storeId, "productConversion.delete");
  const deleteProductSchemaQuery = useDeleteProductSchema();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+e",
        action: () => {
          navigate("edit");
        },
      },
      {
        key: "meta+e",
        action: () => {
          navigate("edit");
        },
      },
      {
        key: "ctrl+d",
        action: () => {
          setIsDeleteDialogOpen(true);
        },
      },
      {
        key: "meta+d",
        action: () => {
          setIsDeleteDialogOpen(true);
        },
      },
      {
        key: "backspace",
        action: () => {
          navigate(-1);
        },
      },
    ],
    enabled: true,
  });

  const { data, isLoading } = useProductSchemaDetail(productId, hasReadPermission);

  const formatDate = (dateString) => {
    return format(new Date(dateString), "dd MMM yyyy, hh:mm a");
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Product Schema Access Restricted"
        message="You don't have permission to view this product schema. Please contact your administrator if you believe this is an error."
      />
    );
  }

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
        <div className="flex items-center gap-2  rounded-md">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-2xl font-bold">{data?.product?.name}</h2>
        </div>
        <div className="flex items-center gap-2">
          {hasDeletePermission && (
            <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)} className="!gap-0">
              <Trash className="mr-2 h-4 w-4" />{" "}
              <span>
                <u>D</u>elete Product Schema
              </span>
            </Button>
          )}
          {hasUpdatePermission && (
            <Button onClick={() => navigate("edit")} className="!gap-0">
              <Edit className="mr-2 h-4 w-4" />{" "}
              <span>
                <u>E</u>dit Product Schema
              </span>
            </Button>
          )}
        </div>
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
            <div>
              <p className="text-sm text-muted-foreground">Description</p>
              <p className="mt-1">{data?.description || "No description provided"}</p>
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
        <Card className="md:col-span-2 rounded-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Items ({data?.items?.length || 0})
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
                      {item.remark && <p className="text-sm text-muted-foreground">{item.remark}</p>}
                    </div>
                  </div>
                  <Badge variant="outline">Qty: {item.quantity}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Confirm Deletion"
        description={`Are you sure you want to delete "${data?.product?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="destructive"
        onConfirm={() => {
          deleteProductSchemaQuery.mutate(productId, {
            onSuccess: () => {
              navigate(-1);
            },
          });
        }}
        isLoading={deleteProductSchemaQuery.isLoading}
      />
    </div>
  );
}
