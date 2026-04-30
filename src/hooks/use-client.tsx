// Hook for sending Bill file for a client
import { useMutation } from "@tanstack/react-query";
import { sendWhatsappFile } from "@/services/api";
import { toast } from "react-hot-toast";

export function useSendFile() {
  return useMutation({
    mutationFn: ({ party_id, data }: { party_id: string; data: any }) => {
      return sendWhatsappFile(party_id, data);
    },
    onSuccess: () => {
      toast.success("Bill sent successfully");
    },
    onError: (error: Error) => {
      if(error.message.includes('WhatsApp client not initialized')){
        toast.error(`Please connect to WhatsApp to send the bill`, { duration: 3000 });
      }else{
        toast.error(`${error.message}`, { duration: 3000 });
      }
    },
  });
}
