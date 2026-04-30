// this hook is used to get the client by id and whatsapp details

import { clientById,  sendWhatsappMessage } from "@/services/api";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useGetClientByIdAndWhatsappDetails = (clientId) => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["client", clientId],
    queryFn: () => clientById(clientId),
    enabled: !!clientId,
  });

  const useWhatsappMutation = useMutation({
    mutationFn: (data) => sendWhatsappMessage(data.party_id, {message:data.message}),
    onSuccess: () => {
      // console.log("Whatsapp message sent successfully");
    },
    onError: (error) => {
      toast.error("Whatsapp message sending failed");
    },
  });

  return { data, isLoading, isError, error, refetch, useWhatsappMutation };
};