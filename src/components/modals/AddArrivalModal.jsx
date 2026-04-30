"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useArrivals } from "@/hooks/useArrivals";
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
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Loader2,
    Calendar,
    Type,
    AlignLeft,
    Zap,
} from "lucide-react";

const arrivalSchema = z.object({
    title: z.string().min(1, "Title is required"),
    priority_type: z.enum(["a", "b", "c"]),
    body: z.string().optional(),
    visible_from: z.string().min(1, "Start date is required"),
    visible_upto: z.string().min(1, "End date is required"),
}).refine((data) => new Date(data.visible_upto) >= new Date(data.visible_from), {
    message: "End date must be after start date",
    path: ["visible_upto"],
});

export default function AddArrivalModal({
    product = null,
    storeId,
    isOpen = false,
    onOpenChange,
}) {
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue,
        watch,
    } = useForm({
        resolver: zodResolver(arrivalSchema),
        defaultValues: {
            title: "New Arrival",
            priority_type: "c",
            body: "",
            visible_from: new Date().toISOString().slice(0, 16),
            visible_upto: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
        },
    });

    useEffect(() => {
        if (isOpen && product) {
            setValue("title", `New Arrival: ${product.name}`);
            setValue("body", `Check out our latest product: ${product.name}`);
        }
    }, [isOpen, product, setValue]);

    const selectedPriority = watch("priority_type");
    const { createArrivalMutation } = useArrivals(storeId);

    const onSubmit = (data) => {
        createArrivalMutation.mutate({
            ...data,
            product_ids: [product.id],
            visible_from: new Date(data.visible_from).toISOString(),
            visible_upto: new Date(data.visible_upto).toISOString(),
        }, {
            onSuccess: () => {
                onOpenChange(false);
                reset();
            }
        });
    };

    const isLoading = createArrivalMutation.isPending;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center text-xl">
                        <Zap className="h-5 w-5 mr-2 text-yellow-500 fill-yellow-500" />
                        Add to New Arrivals
                    </DialogTitle>
                    <DialogDescription>
                        Configure how this product will appear in the New Arrival section.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
                    <div className="space-y-2">
                        <Label htmlFor="title" className="flex items-center">
                            Title <span className="text-red-500 ml-1">*</span>
                        </Label>
                        <div className="relative">
                            <Type className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <Input
                                id="title"
                                {...register("title")}
                                className="pl-10"
                                placeholder="Enter title"
                                disabled={isLoading}
                            />
                        </div>
                        {errors.title && (
                            <p className="text-sm text-red-500 font-medium">{errors.title.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="priority_type" className="flex items-center">
                            Priority Type <span className="text-red-500 ml-1">*</span>
                        </Label>
                        <Select
                            value={selectedPriority}
                            onValueChange={(value) => setValue("priority_type", value, { shouldValidate: true })}
                            disabled={isLoading}
                        >
                            <SelectTrigger>
                                <div className="flex items-center">
                                    <Zap className="h-4 w-4 mr-2 text-muted-foreground" />
                                    <SelectValue placeholder="Select priority" />
                                </div>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="a">Priority A (High)</SelectItem>
                                <SelectItem value="b">Priority B (Medium)</SelectItem>
                                <SelectItem value="c">Priority C (Standard)</SelectItem>
                            </SelectContent>
                        </Select>
                        {errors.priority_type && (
                            <p className="text-sm text-red-500 font-medium">{errors.priority_type.message}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="visible_from" className="flex items-center">
                                Visible From <span className="text-red-500 ml-1">*</span>
                            </Label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <Input
                                    id="visible_from"
                                    type="datetime-local"
                                    {...register("visible_from")}
                                    className="pl-10"
                                    disabled={isLoading}
                                />
                            </div>
                            {errors.visible_from && (
                                <p className="text-sm text-red-500 font-medium">{errors.visible_from.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="visible_upto" className="flex items-center">
                                Visible Until <span className="text-red-500 ml-1">*</span>
                            </Label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <Input
                                    id="visible_upto"
                                    type="datetime-local"
                                    {...register("visible_upto")}
                                    className="pl-10"
                                    disabled={isLoading}
                                />
                            </div>
                            {errors.visible_upto && (
                                <p className="text-sm text-red-500 font-medium">{errors.visible_upto.message}</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="body">Body / Description</Label>
                        <div className="relative">
                            <AlignLeft className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <Textarea
                                id="body"
                                {...register("body")}
                                className="pl-10 min-h-[100px]"
                                placeholder="Enter description (optional)"
                                disabled={isLoading}
                            />
                        </div>
                        {errors.body && (
                            <p className="text-sm text-red-500 font-medium">{errors.body.message}</p>
                        )}
                    </div>

                    <div className="flex gap-3 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="flex-1"
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Adding...
                                </>
                            ) : (
                                "Add to Arrivals"
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
