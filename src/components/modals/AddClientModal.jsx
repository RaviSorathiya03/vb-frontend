"use client";

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  User,
  Phone,
  MapPin,
  Percent,
  Wallet,
  Building2,
  Calendar,
  DollarSign,
  Star,
  Lock,
} from "lucide-react";
import { createClient, partySearch, updateClient } from "@/services/api";
import { format } from "date-fns";

const clientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  address: z
    .string()
    .min(0, "Address must be at least 5 characters")
    .optional(),
  phone_number: z
    .string()
    .min(10, "Phone number must be 10 digits")
    .max(10, "Phone number must be 10 digits")
    .regex(/^[0-9]+$/, "Must be only digits"),
  discount: z
    .string()
    .transform((val) => (val === "" ? "0" : val))
    .pipe(
      z.coerce
        .number()
        .min(0, "Discount cannot be negative")
        .max(100, "Discount cannot exceed 100%")
    ),
  opening_balance: z.coerce.number().default(0).optional(),
  priority_type: z.enum(["a", "b", "c"]).default("a"),
  due_limit: z.coerce.number().min(0).default(0),
  due_days: z.coerce.number().min(0).default(0),
  password: z.string().optional().default(""),
});

export default function ClientModal({
  client = null,
  isOpen = false,
  onOpenChange,
  onSuccess,
  type,
}) {
  const { storeId } = useParams();
  const queryClient = useQueryClient();
  const [alreadyParty, setAlreadyParty] = useState(null);
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);
  const isEditMode = !!client;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: "",
      address: "",
      phone_number: "",
      discount: "0",
      opening_balance: 0,
      priority_type: "a",
      due_limit: 0,
      due_days: 0,
      password: "",
    },
  });



  // Initialize form with client data when in edit mode or when modal opens
  useEffect(() => {
    if (isEditMode && client) {
      setValue("name", client.name || "");
      setValue("address", client.address || "");
      setValue("phone_number", client.phone_number || "");
      setValue("discount", client.discount?.toString() || "0");
      setValue("opening_balance", client.opening_balance || 0);
      setValue("priority_type", client.priority_type || "a");
      setValue("due_limit", client.due_limit || 0);
      setValue("due_days", client.due_days || 0);
      setValue("password", client.password || "");
    } else {
      reset({
        name: "",
        address: "",
        phone_number: "",
        discount: "0",
        opening_balance: 0,
        priority_type: "a",
        due_limit: 0,
        due_days: 0,
        password: "",
      });
    }
  }, [client, isEditMode, setValue, reset, isOpen]);

  // Create client mutation
  const createClientMutation = useMutation({
    mutationFn: (data) => createClient(storeId, data),
    onSuccess: () => {
      toast.success("Client added successfully");
      onOpenChange(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["stores", storeId, "clients"] });
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to add client");
    },
  });

  const handleSearch = async () => {
    const phoneNumber = watch("phone_number");
    if (phoneNumber.length === 10) {
      try {
        const result = await partySearch({ search: phoneNumber });
        if (result && result.length > 0) {
          setAlreadyParty(result);
          setIsSearchDialogOpen(true);
        } else {
          toast.error("No client found with this phone number");
        }
      } catch (error) {
        toast.error(error?.message || "Failed to search client");
      }
    }
  };

  // Update client mutation
  const updateClientMutation = useMutation({
    mutationFn: (data) => updateClient(storeId, client.id, data),
    onSuccess: () => {
      toast.success("Client updated successfully");
      onOpenChange(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["stores", storeId, "clients"] });
      queryClient.invalidateQueries({ queryKey: ["bills", storeId] });
      queryClient.invalidateQueries({ queryKey: ["stores", storeId] });
      queryClient.invalidateQueries({
        queryKey: ["clientTransactions", storeId, client.id],
      });
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      console.log(error);
      toast.error(error?.message || "Failed to update client");
    },
  });

  const onSubmit = (data) => {
    // Convert discount to number
    data.discount = Number(data.discount);

    if (isEditMode) {
      const updateData = {
        name: data.name,
        address: data.address,
        phone_number: data.phone_number,
        discount: data.discount,
        opening_balance: data.opening_balance,
        priority_type: data.priority_type,
        due_limit: data.due_limit,
        due_days: data.due_days,
        type: type,
        password: data.password,
      };
      updateClientMutation.mutate(updateData);
    } else {
      data.type = type;
      createClientMutation.mutate(data);
    }
  };

  const handleCancel = () => {
    if (isEditMode && client) {
      // Reset to client data when in edit mode
      setValue("name", client.name || "");
      setValue("address", client.address || "");
      setValue("phone_number", client.phone_number || "");
      setValue("discount", client.discount?.toString() || "0");
      setValue("opening_balance", client.opening_balance || 0);
      setValue("priority_type", client.priority_type || "a");
      setValue("due_limit", client.due_limit || 0);
      setValue("due_days", client.due_days || 0);
      setValue("password", client.password || "");
    } else {
      reset({
        name: "",
        address: "",
        phone_number: "",
        discount: "0",
        opening_balance: 0,
        priority_type: "a",
        due_limit: 0,
        due_days: 0,
        password: "",
      });
    }
    onOpenChange(false);
  };

  // Determine if any mutation is loading
  const isLoading =
    createClientMutation.isPending || updateClientMutation.isPending;

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {isEditMode
                ? type === "customer"
                  ? "Edit Customer"
                  : "Edit Party"
                : type === "customer"
                  ? "Add Customer"
                  : "Add Party"}
            </DialogTitle>
            <DialogDescription>
              {isEditMode
                ? "Update the client's information below."
                : "Fill in the client's details to add them to your system."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center">
                Client Name
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="name"
                  {...register("name")}
                  disabled={isLoading}
                  className="pl-10"
                  placeholder="Enter client name"
                />
              </div>
              {errors.name && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="phone_number" className="flex items-center mb-1">
                Phone Number
                <RequiredIndicator />
              </Label>
              <div className="flex flex-wrap items-end gap-2 w-full">
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="phone_number"
                    {...register("phone_number")}
                    type="number"
                    disabled={isLoading}
                    className="pl-10 w-[286px]"
                    placeholder="10-digit mobile number"
                  />
                </div>
                <Button
                  variant="outline"
                  // className="h-9"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSearch();
                  }}
                  disabled={(watch("phone_number") || "").length !== 10}
                >
                  Search
                </Button>
              </div>
              {errors.phone_number && (
                <p className="text-sm text-red-500 font-medium mt-1">
                  {errors.phone_number.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="password"
                  {...register("password")}
                  disabled={isLoading}
                  className="pl-10"
                  placeholder="Set client password"
                />
              </div>
              {errors.password && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center">
                Address
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="address"
                  {...register("address")}
                  disabled={isLoading}
                  className="pl-10"
                  placeholder="Enter client address"
                />
              </div>
              {errors.address && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.address.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="discount" className="flex items-center">
                Discount (%)
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <Percent className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="discount"
                  type="number"
                  step="any"
                  {...register("discount")}
                  disabled={isLoading}
                  className="pl-10"
                  placeholder="0-100"
                />
              </div>
              {errors.discount && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.discount.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="opening_balance">Opening Balance</Label>
              <div className="relative">
                <Wallet className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="opening_balance"
                  type="number"
                  {...register("opening_balance")}
                  disabled={isLoading}
                  className="pl-10"
                  placeholder="Enter opening balance (default: 0)"
                />
              </div>
              {errors.opening_balance && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.opening_balance.message}
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <div className="space-y-2 flex-1">
                <Label htmlFor="due_limit">Due Limit (₹)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="due_limit"
                    type="number"
                    {...register("due_limit")}
                    disabled={isLoading}
                    className="pl-10"
                    placeholder="0"
                  />
                </div>
                {errors.due_limit && (
                  <p className="text-sm text-red-500 font-medium">
                    {errors.due_limit.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 flex-1">
                <Label htmlFor="due_days">Due Days</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="due_days"
                    type="number"
                    {...register("due_days")}
                    disabled={isLoading}
                    className="pl-10"
                    placeholder="0"
                  />
                </div>
                {errors.due_days && (
                  <p className="text-sm text-red-500 font-medium">
                    {errors.due_days.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority_type" className="flex items-center">
                Priority Type
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <Star className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 z-10 pointer-events-none" />
                <Select
                  value={watch("priority_type")}
                  onValueChange={(value) => setValue("priority_type", value)}
                  disabled={isLoading}
                >
                  <SelectTrigger className="pl-10">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a">A - High</SelectItem>
                    <SelectItem value="b">B - Medium</SelectItem>
                    <SelectItem value="c">C - Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {errors.priority_type && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.priority_type.message}
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-primary hover:bg-primary"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditMode ? "Updating..." : "Adding..."}
                  </>
                ) : isEditMode ? (
                  "Update Client"
                ) : (
                  "Add Client"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog >

      {/* Search Results Dialog */}
      < Dialog open={isSearchDialogOpen} onOpenChange={setIsSearchDialogOpen} >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              Existing Client Details
            </DialogTitle>
            <DialogDescription>
              A client with this phone number already exists in another store.
            </DialogDescription>
          </DialogHeader>

          {alreadyParty && (
            <div className="h-[70vh] overflow-y-auto">
              {alreadyParty?.map((item) => (
                <div className="space-y-4 py-2">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Name:</span>
                      <span>{item.name}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Phone:</span>
                      <span>{item.phone_number}</span>
                    </div>

                    {item.address && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">Address:</span>
                        <span>{item.address}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-sm">
                      <Percent className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Discount:</span>
                      <span>{item.discount}%</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Balance:</span>
                      <span
                        className={
                          item.balance < 0 ? "text-red-500" : "text-green-500"
                        }
                      >
                        ₹{Math.abs(item.balance).toFixed(2)}
                        {item.balance < 0 ? " (Due)" : " (Credit)"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Store:</span>
                      <span>{item.store.name}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Created:</span>
                      <span>{format(new Date(item.created_at), "PPP")}</span>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsSearchDialogOpen(false)}
                      className="flex-1"
                    >
                      Close
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setValue("name", item.name);
                        setValue("phone_number", item.phone_number);
                        setValue("address", item.address || "");
                        setValue("discount", item.discount.toString());
                        setIsSearchDialogOpen(false);
                      }}
                      className="flex-1 bg-primary hover:bg-primary"
                    >
                      Use Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog >
    </>
  );
}
