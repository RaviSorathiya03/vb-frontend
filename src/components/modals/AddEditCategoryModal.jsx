"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createProductCategory, updateProductCategory } from "@/services/api"
import { Loader2, Tag, FileText } from "lucide-react"

// Validation schema for category form
const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
})

export default function CategoryModal({ category = null, isOpen = false, onOpenChange, onSuccess }) {
  const queryClient = useQueryClient()
  const isEditMode = !!category

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      description: "",
    },
  })

  // Initialize form with category data when in edit mode
  useEffect(() => {
    if (isEditMode && category) {
      setValue("name", category.name || "")
      setValue("description", category.description || "")
    } else {
      reset({
        name: "",
        description: "",
      })
    }
  }, [category, isEditMode, setValue, reset])

  // Create category mutation
  const createCategoryMutation = useMutation({
    mutationFn: createProductCategory,
    onSuccess: () => {
      toast.success("Category added successfully")
      onOpenChange(false)
      reset()
      queryClient.invalidateQueries({ queryKey: ["categories"] })
      if (onSuccess) onSuccess()
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to add category")
    },
  })

  // Update category mutation
  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, data }) => updateProductCategory(id, data),
    onSuccess: () => {
      toast.success("Category updated successfully")
      onOpenChange(false)
      reset()
      queryClient.invalidateQueries({ queryKey: ["categories"] })
      if (onSuccess) onSuccess()
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to update category")
    },
  })

  const onSubmit = (data) => {
    if (isEditMode) {
      // Update existing category
      updateCategoryMutation.mutate({
        id: category.id,
        data: data,
      })
    } else {
      // Create new category
      createCategoryMutation.mutate(data)
    }
  }

  const handleCancel = () => {
    reset()
    onOpenChange(false)
  }

  // Determine if any mutation is loading
  const isLoading = createCategoryMutation.isPending || updateCategoryMutation.isPending

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Tag className="h-5 w-5 mr-2 text-primary" />
            {isEditMode ? "Edit Category" : "Add New Category"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update the product category information below."
              : "Create a new product category to organize your inventory."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center">
              Category Name
              <RequiredIndicator />
            </Label>
            <div className="relative">
              <Tag className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="name"
                {...register("name")}
                disabled={isLoading}
                className="pl-10"
                placeholder="Enter category name"
              />
            </div>
            {errors.name && <p className="text-sm text-red-500 font-medium">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Textarea
                id="description"
                {...register("description")}
                disabled={isLoading}
                placeholder="Enter a description for this category"
                rows={4}
                className="pl-10 pt-2"
              />
            </div>
            {errors.description && <p className="text-sm text-red-500 font-medium">{errors.description.message}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={handleCancel} className="flex-1" disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-primary hover:bg-primary" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditMode ? "Updating..." : "Adding..."}
                </>
              ) : isEditMode ? (
                "Update Category"
              ) : (
                "Add Category"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
