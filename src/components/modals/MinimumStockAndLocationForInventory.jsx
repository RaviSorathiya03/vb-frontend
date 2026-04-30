"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"
import { updateInventory } from "@/services/api"

const formSchema = z.object({
  min_stock: z.number().min(0, "Minimum stock must be 0 or greater"),
  location: z.string().optional(),
})

export default function MinimumStockAndLocationForInventory({ 
  open, 
  onOpenChange, 
  inventoryItem, 
  storeId 
}) {
  console.log(inventoryItem?.inventories?.find(inv => inv.store?.id === storeId)?.location)
  const [isOpen, setIsOpen] = useState(open)
  const queryClient = useQueryClient()

  useEffect(() => {
    setIsOpen(open)
  }, [open])

  const handleOpenChange = (newOpen) => {
    setIsOpen(newOpen)
    if (onOpenChange) onOpenChange(newOpen)
  }

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      min_stock: inventoryItem?.inventories?.find(inv => inv.store?.id === storeId)?.min_stock || 0,
      location: inventoryItem?.inventories?.find(inv => inv.store?.id === storeId)?.location || "",
    },
  })

  useEffect(() => {
    reset({
      min_stock: inventoryItem?.inventories?.find(inv => inv.store?.id === storeId)?.min_stock || 0,
      location: inventoryItem?.inventories?.find(inv => inv.store?.id === storeId)?.location || "",
    });
  }, [inventoryItem, storeId, reset]);

  const mutation = useMutation({
    mutationFn: (data) =>
      updateInventory(storeId, {
        product_id: inventoryItem.id,
        min_stock: data.min_stock,
        location: data.location,
      }),
    onSuccess: (_response, variables) => {
      inventoryItem.inventories = inventoryItem.inventories.map((inv) =>
        inv.store?.id === storeId
          ? { ...inv, min_stock: variables.min_stock, location: variables.location }
          : inv
      );
      toast.success("Inventory updated successfully");
      handleOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["inventory", inventoryItem.id] });
      queryClient.invalidateQueries({ queryKey: ["stores", storeId, "inventory"] });
    },
    onError: (error) => {
      toast.error(`Failed to update inventory: ${error.message}`);
    },
  });
  

  const onSubmit = (data) => {
    mutation.mutate(data)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Inventory Settings</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Minimum Stock</label>
            <Input
              type="number"
              value={watch("min_stock")}
              {...register("min_stock", { valueAsNumber: true })}
              placeholder="Enter minimum stock"
            />
            {errors.min_stock && (
              <p className="text-sm text-red-500">{errors.min_stock.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Location</label>
            <Input
              {...register("location")}
              value={watch("location")}
              placeholder="Enter inventory location"
            />
            {errors.location && (
              <p className="text-sm text-red-500">{errors.location.message}</p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
