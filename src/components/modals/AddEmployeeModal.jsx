"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { useParams } from "react-router-dom";
import { createEmployee, updateEmployee } from "@/services/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  User,
  Phone,
  MapPin,
  Briefcase,
  IndianRupee,
} from "lucide-react";
import { Textarea } from "../ui/textarea";

const employeeSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  phone_number: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must not exceed 15 digits")
    .regex(/^[0-9]+$/, "Must be only digits"),
  address: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || val.length >= 5, {
      message: "Address must be at least 5 characters if provided",
    }),

  job_title: z.string().trim().optional(),
  daily_salary: z.string().trim().regex(/^\d+$/, "Must be a valid number"),
  opening_balance: z.string().trim(),
});

export default function AddEmployeeModal({ employee, open, onOpenChange }) {
  const { storeId } = useParams();
  const queryClient = useQueryClient();
  const isEditMode = !!employee;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      address: "",
      job_title: "",
      opening_balance: "0",
    },
  });

  // Create employee mutation
  const createMutation = useMutation({
    mutationFn: (data) => createEmployee(storeId, data),
    onSuccess: () => {
      toast.success("Employee added successfully");
      queryClient.invalidateQueries({ queryKey: ["employees", storeId] });
      queryClient.invalidateQueries(["attendance"]);
      onOpenChange(false);
      reset();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to add employee");
    },
  });

  // Update employee mutation
  const updateMutation = useMutation({
    mutationFn: (data) => updateEmployee(employee.id, data),
    onSuccess: () => {
      toast.success("Employee updated successfully");
      queryClient.invalidateQueries({ queryKey: ["employees", storeId] });
      queryClient.invalidateQueries(["employee"]);
      queryClient.invalidateQueries(["employee-attendance"]);
      queryClient.invalidateQueries(["attendance"]);
      window.location.reload();
      onOpenChange(false);
      reset();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update employee");
    },
  });

  useEffect(() => {
    if (employee) {
      setValue("name", employee.name);
      setValue("phone_number", employee.phone_number);
      setValue("address", employee.address || "");
      setValue("job_title", employee.job_title || "");
      setValue("daily_salary", employee.daily_salary.toString());
      setValue("opening_balance", (employee.opening_balance || 0).toString());
    }
  }, [employee, setValue]);

  const onSubmit = async (data) => {
    const employeeData = {
      name: data.name,
      phone_number: data.phone_number,
      address: data.address || null,
      job_title: data.job_title || null,
      daily_salary: Number(data.daily_salary || 0),
    };

    // Only include opening_balance when adding a new employee
    if (!isEditMode) {
      employeeData.opening_balance = Number(data.opening_balance || 0);
    }

    if (isEditMode) {
      updateMutation.mutate(employeeData);
    } else {
      createMutation.mutate(employeeData);
    }
  };

  const handleCancel = () => {
    if (isEditMode) {
      onOpenChange(false);
    }
    reset();
    onOpenChange(false);
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] w-[95%]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {isEditMode ? "Edit Employee" : "Add New Employee"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center">
                Full Name
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="name"
                  {...register("name")}
                  className="pl-10"
                  placeholder="Enter full name"
                />
              </div>
              {errors.name && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.name.message}
                </p>
              )}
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
                  // type="tel"
                  type="number"
                  className="pl-10"
                  placeholder="Enter phone number"
                />
              </div>
              {errors.phone_number && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.phone_number.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="job_title">Job Title</Label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Select
                  onValueChange={(value) => setValue("job_title", value)}
                  value={watch("job_title")}
                >
                  <SelectTrigger className="pl-10">
                    <SelectValue placeholder="Select job title" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Manager">Manager</SelectItem>
                    <SelectItem value="Cashier">Cashier</SelectItem>
                    <SelectItem value="Sales Executive">
                      Sales Executive
                    </SelectItem>
                    <SelectItem value="Store Keeper">Store Keeper</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {errors.job_title && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.job_title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="daily_salary" className="flex items-center">
                Daily Salary
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="daily_salary"
                  {...register("daily_salary")}
                  type="number"
                  className="pl-10"
                  placeholder="Enter daily salary"
                />
              </div>
              {errors.daily_salary && (
                <p className="text-sm text-red-500 font-medium">
                  {errors.daily_salary.message}
                </p>
              )}
            </div>
          </div>

            {!isEditMode && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="opening_balance" className="flex items-center">
                  Opening Balance
                  <RequiredIndicator />
                </Label>
                
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="opening_balance"
                    {...register("opening_balance")}
                    type="number"
                    step="0.01"
                    className="pl-10"
                    placeholder="Enter opening balance"
                  />
                </div>
                {errors.opening_balance && (
                  <p className="text-sm text-red-500 font-medium">
                    {errors.opening_balance.message}
                  </p>
                )}
              </div>
            </div>
          )}
         

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <div className="">
              <Textarea
                id="address"
                {...register("address")}
                className=" h-[100px] overflow-y-auto"
                placeholder="Enter address"
                rows={4}
              />
            </div>
            {errors.address && (
              <p className="text-sm text-red-500 font-medium">
                {errors.address.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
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
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditMode ? "Updating..." : "Adding..."}
                </>
              ) : isEditMode ? (
                "Update Employee"
              ) : (
                "Add Employee"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
