"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import toast from "react-hot-toast"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createUser, getWhatsappList, updateUser } from "@/services/api"
import { Loader2, User, Phone, Lock, Mail } from "lucide-react"
import { useNavigate } from "react-router-dom"

export default function AddManagerModal({ existingManager = null, isOpen = false, onOpenChange }) {
  const queryClient = useQueryClient()
  const isEditMode = !!existingManager
  const navigate = useNavigate()
  // Create dynamic schema based on whether we're editing or creating
  const getManagerSchema = (isEditing) => {
    return z.object({
      name: z.string().min(2, "Name must be at least 2 characters"),
      mobile: z.string().regex(/^\d{10}$/, "Must be a valid 10-digit mobile number"),
      password: isEditing
        ? z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal(""))
        : z.string().min(6, "Password must be at least 6 characters"),
      email: z.string().email("Invalid email address"),
    })
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(getManagerSchema(isEditMode)),
    defaultValues: {
      name: "",
      mobile: "",
      password: "",
      email: "",
    },
  })

  const { data: whatsappList = [], isLoading: whatsappListLoading , refetch: refetchWhatsappList } = useQuery({
    queryKey: ["whatsapp"],
    queryFn: getWhatsappList,
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  })

  // Reset form when existingManager changes
  useEffect(() => {
    if (existingManager) {
      setValue("name", existingManager.name || "")
      setValue("mobile", existingManager.phone_number || "")
      setValue("password", "") // Clear password field for editing
      setValue("email", existingManager.email || "")
    } else {
      reset({
        name: "",
        mobile: "",
        password: "",
        email: "",
      })
    }
  }, [existingManager, setValue, reset])

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      toast.success("Manager added successfully")
      onOpenChange(false)
      reset()
      // Invalidate and refetch users list query
      queryClient.invalidateQueries({ queryKey: ["managers"] })
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to add manager")
    },
  })

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ id, data }) => updateUser(id, data),
    onSuccess: (data) => {
      toast.success("Manager updated successfully")
      onOpenChange(false)
      reset()
      queryClient.invalidateQueries({ queryKey: ["managers"] })
      // navigate(`/managers/${data.id}`)
    },
    onError: (error) => {
      console.error("Error updating manager:", error)
      toast.error(error?.message || "Failed to update manager")
    },
  })

  const onSubmit = (data) => {
    if (isEditMode) {
      // Update existing manager
      const updateData = {
        name: data.name,
        phone_number: data.mobile,
        email: data.email,
      }
      if (data.password && data.password.trim() !== "") {
        updateData.password = data.password
      }
      console.log("Update data:", updateData)

      updateUserMutation.mutate({
        id: existingManager.id,
        data: updateData,
      })
    } else {
      // Create new manager
      createUserMutation.mutate({
        name: data.name,
        phone_number: data.mobile,
        password: data.password,
        email: data.email,
      })
    }
  }

  const handleCancel = () => {
    if(!isEditMode){
    reset()
    }
    onOpenChange(false)
  }

  // Determine if any mutation is loading
  const isLoading = createUserMutation.isPending || updateUserMutation.isPending

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>

  if((whatsappList.filter((e)=>{ return e.is_active}).length === 0) && !isOpen)
    {
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center">
              <User className="h-5 w-5 mr-2 text-primary" />
              {isEditMode ? "Edit Store Manager" : "Add Store Manager"}
            </DialogTitle>
            <DialogDescription>
              {isEditMode ? "Update the manager's information below." : "Fill in the details to add a new store manager."}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center">
            <User className="h-5 w-5 mr-2 text-primary" />
            {isEditMode ? "Edit Store Manager" : "Add Store Manager"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode ? "Update the manager's information below." : "Fill in the details to add a new store manager."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center">
              Manager Name
              <RequiredIndicator />
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="name"
                {...register("name")}
                disabled={isLoading}
                className="pl-10"
                placeholder="Enter manager name"
              />
            </div>
            {errors.name && <p className="text-sm text-red-500 font-medium">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="mobile" className="flex items-center">
              Mobile Number
              <RequiredIndicator />
            </Label>
            <div className="relative">
              <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="mobile"
                {...register("mobile")}
                disabled={isLoading}
                className="pl-10"
                placeholder="10-digit mobile number"
              />
            </div>
            {errors.mobile && <p className="text-sm text-red-500 font-medium">{errors.mobile.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center">
              Email
              <RequiredIndicator />
            </Label>

            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="email"
                {...register("email")}
                disabled={isLoading}
                className="pl-10"
                placeholder="Enter manager email"
              />
            </div>
            {errors.email && <p className="text-sm text-red-500 font-medium">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="flex items-center">
              Password
              <RequiredIndicator />
              {isEditMode && <span className="text-xs text-muted-foreground ml-2">(Leave blank to keep current) </span>}
            </Label> 
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="password"
                type="password"
                {...register("password")}
                disabled={isLoading}
                className="pl-10"
                placeholder={isEditMode ? "Enter new password (optional)" : "Enter password"}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleSubmit(onSubmit)()
                  }
                }}
              />
            </div>
            {errors.password && <p className="text-sm text-red-500 font-medium">{errors.password.message}</p>}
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
                "Update Manager"
              ) : (
                "Add Manager"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
