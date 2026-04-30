"use client";

import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Phone, Plus, Trash2, Loader2 } from "lucide-react";
import { updateClient } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

function mapClientNumbers(client) {
  return (
    client?.numbers?.map((n) => ({
      number: n.number || "",
      name: n.name || "",
      password: n.password || "",
    })) || []
  );
}

export default function ManageSecondaryNumbers({ client }) {
  const { storeId } = useParams();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const defaultValues = useMemo(
    () => ({
      numbers: mapClientNumbers(client),
    }),
    [client]
  );

  const { register, control, reset, handleSubmit } = useForm({
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "numbers",
  });

  const updateNumbersMutation = useMutation({
    mutationFn: (numbers) =>
      updateClient(storeId, client.id, {
        name: client.name,
        phone_number: client.phone_number,
        address: client.address || "",
        discount: client.discount,
        opening_balance: client.opening_balance,
        priority_type: client.priority_type,
        due_limit: client.due_limit || 0,
        due_days: client.due_days || 0,
        type: client.type,
        password: client.password || "",
        numbers,
      }),
    onSuccess: () => {
      toast.success("Secondary numbers updated");
      setOpen(false);
      queryClient.invalidateQueries({
        queryKey: ["store", storeId, "client", client.id],
      });
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to update numbers");
    },
  });

  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      reset({
        numbers: mapClientNumbers(client),
      });
    }
    setOpen(nextOpen);
  };

  const onSubmit = (data) => {
    const preparedNumbers = (data?.numbers || [])
      .map((item) => ({
        name: (item?.name || "").trim(),
        number: (item?.number || "").trim(),
        password: (item?.password || "").trim(),
      }))
      .filter((item) => item.number.length > 0);

    if (preparedNumbers.some((item) => item.number.length < 8)) {
      toast.error("Please enter valid phone numbers");
      return;
    }

    if (preparedNumbers.some((item) => item.number === client.phone_number)) {
      toast.error("Secondary number cannot be the same as the primary phone number");
      return;
    }

    const uniqueNumbers = new Set(preparedNumbers.map((item) => item.number));
    if (uniqueNumbers.size !== preparedNumbers.length) {
      toast.error("Duplicate secondary numbers are not allowed");
      return;
    }

    updateNumbersMutation.mutate(preparedNumbers);
  };

  const secondaryCount = client?.numbers?.length || 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full sm:w-auto">
          <Phone className="mr-2 h-4 w-4" />
          {secondaryCount > 0 ? `${secondaryCount} Number${secondaryCount > 1 ? "s" : ""}` : "Add Number"}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Secondary Numbers</DialogTitle>
          <DialogDescription>
            Add or update additional contact numbers for this client.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            {fields.length > 0 && (
              <div className="grid grid-cols-12 gap-2 px-1 text-xs font-medium text-muted-foreground">
                <span className="col-span-3">Name</span>
                <span className="col-span-4">Phone Number</span>
                <span className="col-span-4">Password</span>
                <span className="col-span-1 text-right">Action</span>
              </div>
            )}

            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-12 gap-2 items-center">
                <Input
                  {...register(`numbers.${index}.name`)}
                  placeholder="Name"
                  className="col-span-3 h-9"
                />
                <Input
                  {...register(`numbers.${index}.number`)}
                  placeholder="Phone number"
                  className="col-span-4 h-9"
                  type="tel"
                  inputMode="numeric"
                />
                <Input
                  {...register(`numbers.${index}.password`)}
                  placeholder="Password"
                  className="col-span-4 h-9"
                />
                <div className="col-span-1 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-red-500"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}

            {fields.length === 0 && (
              <div className="text-sm text-muted-foreground border rounded-md px-3 py-4">
                No secondary numbers added yet.
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => append({ number: "", name: "", password: "" })}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Row
            </Button>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleOpenChange(false)}
                disabled={updateNumbersMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateNumbersMutation.isPending}>
                {updateNumbersMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save Numbers
              </Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
