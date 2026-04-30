"use client";

import { useState, useEffect } from "react";
import { Loader2, Send, X, Download, FileText, FileSpreadsheet } from "lucide-react";
import Button from "@/components/custom-button";
import { Textarea } from "@/components/ui/textarea";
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

interface FileShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: any;
  fileType: 'excel' | 'pdf';
  fileName: string;
  clientName: string;
  clientPhone?: string;
  onGenerateFile: () => Promise<File | Blob>;
}

export function FileShareDialog({ 
  open, 
  onOpenChange, 
  data, 
  fileType, 
  fileName, 
  clientName, 
  clientPhone,
  onGenerateFile 
}: FileShareDialogProps) {
  const [message, setMessage] = useState("");
  const [isGeneratingFile, setIsGeneratingFile] = useState<boolean>(false);
  const [generatedFile, setGeneratedFile] = useState<File | null>(null);
  const sendFileQuery = useSendFile();

  // Default message template
  const defaultMessage = `Dear ${clientName},\n\nPlease find attached your ${fileType === 'excel' ? 'transaction report' : 'transaction statement'}.\n\nBest regards,\nVB Brother`;

  // Set default message when dialog opens
  useEffect(() => {
    if (open) {
      setMessage(defaultMessage);
      handleGenerateFile();
    }
  }, [open, clientName, fileType]);

  const handleGenerateFile = async () => {
    try {
      setIsGeneratingFile(true);
      
      // Start timer for minimum 2 seconds
      const startTime = Date.now();

      // Generate file
      const file = await onGenerateFile();
      console.log('File generated:', file, 'Type:', typeof file, 'Size:', file instanceof Blob ? file.size : 'N/A');

      // Create a File object if it's a Blob
      let fileObject: File;
      if (file instanceof Blob) {
        // Ensure proper file extension for Excel files
        let finalFileName = fileName;
        if (fileType === 'excel' && !fileName.endsWith('.xlsx')) {
          finalFileName = fileName.replace(/\.xls$/, '.xlsx');
        }
        
        fileObject = new File([file], finalFileName, {
          type: fileType === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'application/pdf',
        });
        console.log('File object created:', fileObject, 'Size:', fileObject.size, 'Type:', fileObject.type);
      } else {
        fileObject = file as File;
        console.log('File object (already File):', fileObject, 'Size:', fileObject.size, 'Type:', fileObject.type);
      }

      setGeneratedFile(fileObject);

      // Calculate elapsed time and wait if less than 2 seconds
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, 2000 - elapsedTime);

      if (remainingTime > 0) {
        await new Promise((resolve) => setTimeout(resolve, remainingTime));
      }

      setIsGeneratingFile(false);
    } catch (error) {
      console.error(`Error generating ${fileType.toUpperCase()} file:`, error);
      toast.error(`Failed to generate ${fileType.toUpperCase()} file. Please try again.`);
      setIsGeneratingFile(false);
    }
  };

  const handleShare = async () => {
    if (!generatedFile && !isGeneratingFile) {
      toast.error("File not generated. Please try again.");
      return;
    }

    sendFileQuery.mutate(
      {
        party_id: data?.party?.id || data?.clientId,
        data: {
          file: generatedFile,
          file_name: fileName,
          message: message,
        },
      },
      {
        onSuccess: () => {
          toast.success(`${fileType.toUpperCase()} file sent successfully via WhatsApp!`);
          onOpenChange(false);
        },
        onError: (error) => {
          toast.error(`Failed to send ${fileType.toUpperCase()} file: ${error.message || 'Unknown error'}`);
        },
      }
    );
  };

  const handleDownload = async () => {
    if (!generatedFile) {
      toast.error("File not generated. Please try again.");
      return;
    }

    try {
      console.log('Downloading file:', generatedFile, 'Size:', generatedFile.size, 'Type:', generatedFile.type);
      const url = URL.createObjectURL(generatedFile);
      console.log('Download URL created:', url);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      console.log('Download link created with filename:', fileName);
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(`${fileType.toUpperCase()} file downloaded successfully!`);
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error(`Failed to download ${fileType.toUpperCase()} file. Please try again.`);
    }
  };

  const MAX_LENGTH = 5000; // WhatsApp has character limits
  const characterCount = message.length;
  const isOverLimit = characterCount > MAX_LENGTH;

  const fileTypeLabel = fileType === 'excel' ? 'Excel Report' : 'PDF Statement';
  const fileIcon = fileType === 'excel' ? <FileSpreadsheet className="h-5 w-5" /> : <FileText className="h-5 w-5" />;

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
            Share {fileTypeLabel} via WhatsApp
          </DialogTitle>
          <DialogDescription>
            Customize your message and share the {fileTypeLabel.toLowerCase()} with {clientName}
            {clientPhone && (
              <Badge variant="outline" className="ml-2">
                {clientPhone}
              </Badge>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {/* File generation status */}
          {isGeneratingFile && open && (
            <div className="flex items-center justify-center p-2 bg-amber-50 text-amber-700 rounded-md">
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Generating {fileType.toUpperCase()} file...
            </div>
          )}

          {/* File details preview */}
          <div className="bg-muted/50 p-3 rounded-md">
            <div className="text-sm font-medium flex items-center gap-2">
              {fileIcon}
              {fileTypeLabel} Details
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
              <div className="text-muted-foreground">File Name:</div>
              <div className="font-medium">{fileName}</div>
              <div className="text-muted-foreground">Client:</div>
              <div className="font-medium">{clientName}</div>
              <div className="text-muted-foreground">Type:</div>
              <div className="font-medium capitalize">{fileType}</div>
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
              disabled={isGeneratingFile}
            />

            <div className="flex justify-between mt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto p-0 text-xs text-muted-foreground"
                onClick={() => setMessage(defaultMessage)}
                disabled={isGeneratingFile}>
                <X className="h-3 w-3 mr-1" />
                Reset
              </Button>
              <span className={`text-xs ${isOverLimit ? "text-red-500" : "text-muted-foreground"}`}>
                {characterCount}/{MAX_LENGTH} characters
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <DialogClose asChild>
            <Button variant="outline" disabled={sendFileQuery.isPending || isGeneratingFile}>
              Cancel
            </Button>
          </DialogClose>
          
          {/* Download Button */}
          <Button
            onClick={handleDownload}
            disabled={!generatedFile || isGeneratingFile}
            variant="outline"
            className="border-blue-500 text-blue-600 hover:bg-blue-50">
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>

          {/* Share Button */}
          <Button
            onClick={handleShare}
            disabled={isGeneratingFile || isOverLimit || sendFileQuery.isPending || !generatedFile}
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
