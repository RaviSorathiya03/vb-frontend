"use client"

import { useState } from "react"
import { useParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "react-hot-toast"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { addProductStock } from "@/services/api"

const inventorySchema = z.object({
  productId: z.string().min(1, "Please select a product"),
  opening_stock: z.string().regex(/^\d+$/, "Must be a valid number"),
})

export default function AddInventoryModal() {
  const { storeId } = useParams()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      productId: "",
      opening_stock: "0",
    },
  })

  // Fetch products for dropdown

  // Add product stock mutation
  const addStockMutation = useMutation({
    mutationFn: (data) => addProductStock(storeId, data),
    onSuccess: () => {
      toast.success("Inventory updated successfully")
      setOpen(false)
      reset()
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["products"] })
      queryClient.invalidateQueries({ queryKey: ["inventory"] })
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to update inventory")
    },
  })

  // Watch the productId value to use in the UI
  const selectedProductId = watch("productId")

  // Handle product selection
  const handleProductChange = (value) => {
    setValue("productId", value, { shouldValidate: true })
  }

  const onSubmit = (data) => {
    // Prepare data for the mutation
    const stockData = {
      product_id: data.productId,
      opening_stock: Number.parseInt(data.opening_stock, 10),
    }

    // Execute the mutation
    addStockMutation.mutate(stockData)
  }

  const handleCancel = () => {
    reset()
    setOpen(false)
  }

  // Determine if any operation is loading

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Product</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Product</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <div className="space-y-2">
            <Label htmlFor="productId">Product</Label>

            <Select
              value={selectedProductId}
              onValueChange={handleProductChange}
              disabled={addStockMutation.isPending}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a product" />
              </SelectTrigger>

            </Select>
            {errors.productId && <p className="text-sm text-destructive">{errors.productId.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="opening_stock">Opening Stock</Label>
            <Input
              id="opening_stock"
              type="number"

              min="0"
              {...register("opening_stock")}
              disabled={addStockMutation.isPending}
            />
            {errors.opening_stock && <p className="text-sm text-destructive">{errors.opening_stock.message}</p>}
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="flex-1"
              disabled={addStockMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" >
              {addStockMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Product"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

