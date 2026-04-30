"use client";

import { useState, useEffect } from "react";
import { Loader2, Send, X } from "lucide-react";
import Button from "@/components/custom-button";
import { Textarea } from "@/components/ui/textarea";
import { generatePDF } from "@/utils/pdf-utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import toast from "react-hot-toast";
import { useSendFile } from "@/hooks/use-client";

interface WhatsAppShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: any;
  isBill?: boolean;
  isQuotation?: boolean;
}

export function WhatsAppShareDialog({ open, onOpenChange, data, isBill = false }: WhatsAppShareDialogProps) {
  const [message, setMessage] = useState("");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>();
  const [generatedFile, setGeneratedPdfFile] = useState<any>();
  const sendFileQuery = useSendFile();
  const { data: template } = "Dear Sir,\n$customer_name$\n\nYour Due Amount is Rs.$due_amount$ Please Do NEFT/RTGS In Our Account.\nYour Bill Amount is Rs.$bill_amount$\n\nVB Brother\n\nHDFC BANK\nA/C No.:- 59209712911220\nIFSC Code:- HDFC0001697\nBRANCH :- PEDAK ROAD\n\nThanks,\nharshil vasoya\n7096412310";

  // Function to replace template variables with actual data
  const replaceTemplateVariables = (template: string) => {
    return template
      .replace(/\$due_amount\$/g, String(Math.abs(data?.party?.balance) || "0"))
      .replace(/\$bill_amount\$/g, String(data?.total || "0"))
      .replace(/\$customer_name\$/g, data?.party?.name || "")
      .replace(/\$bill_number\$/g, data?.serial_number || "");
  };

  // Set default message when dialog opens
  useEffect(() => {
    if (open) {
      if (isBill) {
        setMessage(replaceTemplateVariables(template?.template || ''));
      } else {
        setMessage("");
      }
      handleWhatsAppShare();
    }
  }, [open, data, isBill, template]);

  const handleWhatsAppShare = async () => {
    try {
      setIsGeneratingPdf(true);

      // Start timer for minimum 3 seconds
      const startTime = Date.now();

      // Generate PDF
      const pdfBlob = await generatePDF(data, "A4");

      // Create a File object from the blob
      const pdfFile = new File([pdfBlob], `${isBill ? `Bill-${data.serial_number}` : `Quotation`}.pdf`, {
        type: "application/pdf",
      });

      setGeneratedPdfFile(pdfFile);

      // Calculate elapsed time and wait if less than 3 seconds
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, 2000 - elapsedTime);

      if (remainingTime > 0) {
        await new Promise((resolve) => setTimeout(resolve, remainingTime));
      }

      setIsGeneratingPdf(false);
    } catch (error) {
      console.error(`Error generating ${isBill ? "Bill" : "Quotation"} PDF for WhatsApp:`, error);
      toast.error(`Failed to generate ${isBill ? "bill" : "quotation"} PDF for sharing. Please try again.`);
      setIsGeneratingPdf(false);
    }
  };

  const handleShare = async () => {
    if (!generatedFile && !isGeneratingPdf) {
      toast.error("PDF file not generated. Please try again.");
      return;
    }
    sendFileQuery.mutate(
      {
        party_id: data?.party?.id,
        data: {
          file: generatedFile,
          file_name: `${data?.fileName}` || `${isBill ? `Bill-${data?.serial_number}` : `Quotation`}.pdf`,
          message: message,
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  };

  const MAX_LENGTH = 5000; // WhatsApp has character limits
  const characterCount = message.length;
  const isOverLimit = characterCount > MAX_LENGTH;

  const documentType = isBill ? "Bill" : "Quotation";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <span className="text-green-600 mr-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </span>
            Share {documentType} via WhatsApp
          </DialogTitle>
          <DialogDescription>
            Customize your message and share the {documentType.toLowerCase()} with {data?.party?.name}
            {data?.party?.phone && (
              <Badge variant="outline" className="ml-2">
                {data?.party?.phone}
              </Badge>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {/* PDF generation status */}
          {isGeneratingPdf && open && (
            <div className="flex items-center justify-center p-2 bg-amber-50 text-amber-700 rounded-md">
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Generating {documentType} PDF file...
            </div>
          )}
          {/* Document details preview */}
          <div className="bg-muted/50 p-3 rounded-md">
            <div className="text-sm font-medium">{documentType} Details</div>
            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
              <div className="text-muted-foreground">{documentType} Number:</div>
              <div className="font-medium">{data?.serial_number}</div>
              <div className="text-muted-foreground">Amount:</div>
              <div className="font-medium">₹{data?.total}</div>
              <div className="text-muted-foreground">Client:</div>
              <div className="font-medium">{data?.party?.name}</div>
            </div>
          </div>

          {/* Message textarea */}
          <div>
            <label htmlFor="whatsapp-message" className="text-sm font-medium block mb-2">
              Message
            </label>
            <Textarea
              id="whatsapp-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message here..."
              className="min-h-[120px] resize-none"
              disabled={isGeneratingPdf}
            />

            <div className="flex justify-between mt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto p-0 text-xs text-muted-foreground"
                onClick={() => setMessage("")}
                disabled={isGeneratingPdf || message.length === 0}>
                <X className="h-3 w-3 mr-1" />
                Clear
              </Button>
              <span className={`text-xs ${isOverLimit ? "text-red-500" : "text-muted-foreground"}`}>
                {characterCount}/{MAX_LENGTH} characters
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <DialogClose asChild>
            <Button variant="outline" disabled={sendFileQuery.isPending || isGeneratingPdf}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            onClick={handleShare}
            disabled={isGeneratingPdf || isOverLimit || sendFileQuery.isPending}
            isLoading={sendFileQuery.isPending}
            className="bg-green-600 hover:bg-green-700">
            <Send className="mr-2 h-4 w-4" />
            Share via WhatsApp
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
