import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createArrival, quickArrival } from "@/services/api"
import { toast } from "react-hot-toast"

export const useArrivals = (storeId) => {
    const queryClient = useQueryClient()

    const createArrivalMutation = useMutation({
        mutationFn: (data) => createArrival(storeId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["new_arrival"] });
            toast.success("Product added to New Arrivals");
        },
        onError: (error) => {
            toast.error(error?.message || "Failed to add to New Arrivals");
        },
    });

    const quickArrivalMutation = useMutation({
        mutationFn: (data) => quickArrival(storeId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["new_arrival"] });
            toast.success("Product added to New Arrivals (all priorities)");
        },
        onError: (error) => {
            toast.error(error?.message || "Failed to add to New Arrivals");
        },
    });

    return {
        createArrivalMutation,
        quickArrivalMutation,
    }
}
