"use client";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  Package,
  PlusCircle,
  MinusCircle,
  FileText,
} from "lucide-react";
import { adjustInventory } from "@/services/api";

// Update the schema to include remarks
const adjustInventorySchema = z.object({
  quantity: z
    .string()
    .regex(/^\d+$/, "Must be a valid number")
    .refine(
      (val) => Number.parseInt(val) > 0,
      "Quantity must be greater than 0"
    ),
  remarks: z.string().optional(),
});

export default function AdjustInventoryModal({
  isOpen,
  onOpenChange,
  inventoryItem,
  mode = "add", // 'add' or 'deduct'
}) {
  const { storeId } = useParams();
  const queryClient = useQueryClient();
  // console.log("inventoryItem", inventoryItem);

  // Update the defaultValues in useForm to include remarks
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(adjustInventorySchema),
    defaultValues: {
      quantity: "1",
      remarks: "",
    },
  });

  // Adjust inventory mutation
  const adjustInventoryMutation = useMutation({
    mutationFn: (data) =>
      adjustInventory(inventoryItem.id, {
        ...data,
        store_id: storeId,
        product_id: inventoryItem.id,
      }),
    onSuccess: (responseData, variables) => {
      toast.success(
        `Inventory ${mode === "add" ? "added" : "deducted"} successfully`
      );
      onOpenChange(false);
      reset();

      queryClient.invalidateQueries({
        predicate: (query) => {
          // Check if the query key is an array and includes 'inventoryItem.id'
          return (
            Array.isArray(query.queryKey) &&
            query.queryKey.some(
              (key) =>
                key === inventoryItem.id ||
                key === "inventory" ||
                key === "inventoryTransactions"
            )
          );
        },
      });
      queryClient.refetchQueries({
        queryKey: ["inventoryTransactions", storeId, inventoryItem.id],
        exact: false,
      });
      // queryClient.invalidateQueries({
      //   predicate: (query) => {
      //     const key = query.queryKey
      //     return Array.isArray(key) && key[0] === "stores" && key[1] === storeId && key[2] === "inventory"
      //   },
      // })
      // queryClient.invalidateQueries({
      //   predicate: (query) => {
      //     const key = query.queryKey
      //     return Array.isArray(key) && key[0] === "inventoryTransactions" && key[1] === storeId && key[2] === inventoryItem.id
      //   },
      // })

      // console.log("invalidated inventory", storeId, inventoryItem.id)
      // console.log("invalidated inventoryTransactions", storeId, inventoryItem.id)

      // queryClient.invalidateQueries(["inventoryTransactions", storeId, inventoryItem.id])

      // queryClient.invalidateQueries({
      //   predicate: (query) => {
      //     const key = query.queryKey;

      //     return (
      //       (Array.isArray(key) && typeof key[0] === 'string' && key[0].startsWith('stores')) ||
      //       key.includes('storeId') ||
      //       key.includes('inventory')
      //     );
      //   },
      // });
    },
    onError: (error) => {
      toast.error(error?.message || `Failed to ${mode} inventory`);
    },
  });

  // Update the onSubmit function to include remarks in the adjustmentData
  const onSubmit = (data) => {
    // Prepare data for the mutation
    const adjustmentData = {
      type: mode === "add" ? "in" : "out",
      quantity: Number.parseInt(data.quantity, 10),
      remark: data.remarks || "",
    };

    // Execute the mutation
    adjustInventoryMutation.mutate(adjustmentData);
  };

  const handleCancel = () => {
    reset();
    onOpenChange(false);
  };

  if (!inventoryItem) return null;

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            {mode === "add" ? (
              <PlusCircle className="h-5 w-5 mr-2 text-green-500" />
            ) : (
              <MinusCircle className="h-5 w-5 mr-2 text-red-500" />
            )}
            {mode === "add" ? "Add to" : "Deduct from"} Inventory
          </DialogTitle>
          <DialogDescription className="flex items-center pt-2">
            <Package className="h-4 w-4 mr-2 text-slate-400" />
            <span className="font-medium">{inventoryItem?.name}</span>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
          <div className="space-y-2">
            <Label htmlFor="quantity" className="flex items-center">
              Quantity
              <RequiredIndicator />
            </Label>
            <div className="relative">
              <Input
                id="quantity"
                type="number"
                min="1"
                {...register("quantity")}
                disabled={adjustInventoryMutation.isPending}
                className="pl-3"
                placeholder="Enter quantity"
              />
            </div>
            {errors.quantity && (
              <p className="text-sm text-red-500 font-medium">
                {errors.quantity.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="remarks">Remarks (Optional)</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="remarks"
                {...register("remarks")}
                placeholder="Add notes about this adjustment"
                disabled={adjustInventoryMutation.isPending}
                className="pl-10"
              />
            </div>
            {errors.remarks && (
              <p className="text-sm text-red-500 font-medium">
                {errors.remarks.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="flex-1"
              disabled={adjustInventoryMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className={`flex-1 ${mode === "add"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
                }`}
              disabled={adjustInventoryMutation.isPending}
            >
              {adjustInventoryMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {mode === "add" ? "Adding..." : "Deducting..."}
                </>
              ) : mode === "add" ? (
                "Add"
              ) : (
                "Deduct"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
