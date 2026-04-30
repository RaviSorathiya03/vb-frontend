import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { addWhatsapp, updateWhatsapp } from "@/services/api";
import { useEffect } from "react";
import toast from "react-hot-toast";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
});

export default function AddWhatsappService({
  open,
  onOpenChange,
  mode = "add",
  initialData = null,
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: initialData?.name || "" },
  });

  useEffect(() => {
    if (initialData) {
      reset({ name: initialData.name });
    }
  }, [initialData, reset]);

  const addMutation = useMutation({
    mutationFn: addWhatsapp,
    onSuccess: () => {
      toast.success("WhatsApp service added successfully");
      queryClient.invalidateQueries({ queryKey: ["whatsapp"] });
      reset();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to add WhatsApp service");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateWhatsapp(id, data),
    onSuccess: () => {
      toast.success("WhatsApp service updated successfully");
      queryClient.invalidateQueries({ queryKey: ["whatsapp"] });
      queryClient.invalidateQueries({ queryKey: ["stores"] });
      reset();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to update WhatsApp service");
    },
  });

  const onSubmit = (data) => {
    if (mode === "edit" && initialData) {
      updateMutation.mutate({ id: initialData.id, data });
    } else {
      addMutation.mutate(data);
    }
  };

  const isLoading = addMutation.isLoading || updateMutation.isLoading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? "Edit WhatsApp Service" : "Add WhatsApp Service"}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Update the name for this WhatsApp service."
              : "Enter a name for the new WhatsApp service."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              {...register("name")}
              placeholder="Service name"
              disabled={isLoading}
            />
            {errors.name && (
              <p className="text-sm text-red-500 font-medium">
                {errors.name.message}
              </p>
            )}
          </div>
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                  {mode === "edit" ? "Updating..." : "Adding..."}
                </>
              ) : mode === "edit" ? (
                "Update Service"
              ) : (
                "Add Service"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
