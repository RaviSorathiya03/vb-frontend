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
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Store, MapPin, Phone, Image as ImageIcon } from "lucide-react"
import { createStore, getWhatsappList, updateStore, uploadFileLogo } from "@/services/api"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Badge } from "../ui/badge"
import React from "react"
import { serverDetails } from "@/config"

const storeSchema = z.object({
  name: z.string().min(2, "Store name must be at least 2 characters"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  phone_number: z.string().regex(/^\d{10}$/, "Must be a valid 10-digit phone number"),
})

export default function StoreModal({ store = null, isOpen = false, onOpenChange }) {
  const queryClient = useQueryClient()
  const isEditMode = !!store
  const [logoFile, setLogoFile] = React.useState(null)
  const [logoPreview, setLogoPreview] = React.useState(store?.logo_url || null)

  const { data: whatsappList = [], isLoading: whatsappListLoading , refetch: refetchWhatsappList } = useQuery({
    queryKey: ["whatsapp"],
    queryFn: getWhatsappList,
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  })
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    getValues,
    watch,
  } = useForm({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      name: "",
      address: "",
      phone_number: "",
      whatsapp_id: "",
    },
  })


  const whatsappId = watch("whatsapp_id");

  // Reset form when store changes
  useEffect(() => {
    if (store) {
      refetchWhatsappList()
      setValue("name", store.name || "")
      setValue("address", store.address || "")
      setValue("phone_number", store.phone_number || "")
      setValue("whatsapp_id", store.whatsapp_id || "")
      setLogoPreview(store.logo ? serverDetails.serverProxyURL + "/files/" + store.logo : null)
      setLogoFile(null)
    } else {
      reset({
        name: "",
        address: "",
        phone_number: "",
        whatsapp_id: "",
      })
      setLogoPreview(null)
      setLogoFile(null)
    }
  }, [store, setValue, reset])

  // Create store mutation
  const createStoreMutation = useMutation({
    mutationFn: createStore,
    onSuccess: () => {
      toast.success("Store added successfully")
      onOpenChange(false)
      reset()
      // Invalidate and refetch stores list query
      queryClient.invalidateQueries({ queryKey: ["stores"] })
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to add store")
    },
  })

  // Update store mutation
  const updateStoreMutation = useMutation({
    mutationFn: ({ id, data }) => updateStore(id, data),
    onSuccess: () => {
      toast.success("Store updated successfully")
      onOpenChange(false)
      reset()
      queryClient.invalidateQueries({ queryKey: ["stores"] })
      queryClient.invalidateQueries({
        predicate: (query) => query.queryKey.some(key => 
          typeof key === 'string' && key.toLowerCase().includes('inventory')
        ),
      });
    },
    onError: (error) => {
      console.error(error)
      toast.error(error?.message || "Failed to update store")
    },
  })

  const onSubmit = async (data) => {
    let submitData = { ...data, whatsapp_id: getValues("whatsapp_id") || null }
    if (logoFile) {
      try {
        const formData = new FormData()
        formData.append("file", logoFile)
        const result = await uploadFileLogo(formData)
        if (result && result.file) {
          submitData.logo = result.file
        }
      } catch (err) {
        toast.error("Failed to upload logo")
        return
      }
    }
    if (isEditMode) {
      updateStoreMutation.mutate({
        id: store.id,
        data: submitData,
      })
    } else {
      createStoreMutation.mutate(submitData)
    }
  }

  const handleCancel = () => {
    setLogoPreview(null)
    setLogoFile(null)
    if(!isEditMode){
    reset()
  }
    onOpenChange(false)
  }

  // Determine if any mutation is loading
  const isLoading = createStoreMutation.isPending || updateStoreMutation.isPending

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto flex flex-col">
        {whatsappListLoading && !whatsappList?.length > 0 ? (
          <>
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading whatsapp list...</span>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center text-xl">
                <Store className="h-5 w-5 mr-2 text-primary" />
                {isEditMode ? "Edit Store" : "Add New Store"}
              </DialogTitle>
              <DialogDescription>
                {isEditMode
                  ? "Update your store information below."
                  : "Fill in the details to add a new store to your business."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
              <div className="space-y-2">
                <Label htmlFor="logo" className="flex items-center">
                  Store Logo
                </Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="logo"
                    type="file"
                    accept="image/*"
                    onChange={e => {
                      const file = e.target.files[0]
                      setLogoFile(file)
                      if (file) {
                        const reader = new FileReader()
                        reader.onload = (ev) => setLogoPreview(ev.target.result)
                        reader.readAsDataURL(file)
                      } else {
                        setLogoPreview(store?.logo_url || null)
                      }
                    }}
                    disabled={isLoading}
                  />
                  {(logoPreview) ? (
                    <img
                      src={logoPreview}
                      alt="Logo Preview"
                      className="h-12 w-12 rounded object-cover border"
                    />
                  ) : (
                    <div className="h-12 w-12 flex items-center justify-center border rounded bg-muted">
                      <ImageIcon className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Optional. Upload a logo for your store.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center">
                  Store Name
                  <RequiredIndicator />
                </Label>
                <div className="relative">
                  <Store className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="name"
                    {...register("name")}
                    className="pl-10"
                    placeholder="Enter store name"
                    disabled={isLoading}
                  />
                </div>
                {errors.name && <p className="text-sm text-red-500 font-medium">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="flex items-center">
                  Address
                  <RequiredIndicator />
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Textarea
                    id="address"
                    {...register("address")}
                    className="pl-10 min-h-[80px]"
                    placeholder="Enter store address"
                    disabled={isLoading}
                    rows={3}
                  />
                </div>
                {errors.address && <p className="text-sm text-red-500 font-medium">{errors.address.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone_number" className="flex items-center">
                  Phone Number
                  <RequiredIndicator />
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="phone_number"
                    {...register("phone_number")}
                    className="pl-10"
                    type="number"
                    placeholder="Enter 10-digit phone number"
                    disabled={isLoading}
                  />
                </div>
                {errors.phone_number && <p className="text-sm text-red-500 font-medium">{errors.phone_number.message}</p>}
              </div>
              {isOpen && isEditMode&& (
                <div className="space-y-2">
                  <Label htmlFor="whatsapp_id" className="flex items-center">
                    WhatsApp
                  </Label>
                  <Select value={whatsappId} onValueChange={value => setValue("whatsapp_id", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select WhatsApp" />
                    </SelectTrigger>
                    <SelectContent>
                      {whatsappList?.map((whatsapp) => (
                        <SelectItem key={whatsapp.id} value={whatsapp.id}>
                          {whatsapp.name}
                          <Badge variant={whatsapp.status === "active" ? "success" : "destructive"}>
                            {whatsapp.status}
                          </Badge>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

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
                    "Update Store"
                  ) : (
                    "Add Store"
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
