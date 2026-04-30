"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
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
  Loader2,
  Upload,
  X,
  Image,
  FileImage,
  Trash2,
  Camera,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "react-hot-toast";
import { uploadFileLogo, uploadProductPhoto } from "@/services/api";
import { compressImage, formatFileSize } from "@/utils/imageCompression";

export default function AddProductPhotoModal({
  product = null,
  isOpen = false,
  onOpenChange,
  onSuccess,
}) {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [compressingFiles, setCompressingFiles] = useState(false);

  // Handle file drop with progress feedback
  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    setCompressingFiles(true);

    try {
      const compressedFiles = [];

      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];

        // Show progress for each file that needs compression
        if (file.size > 0.7 * 1024 * 1024) {
          toast.loading(`Compressing ${file.name}...`, { id: `compress-${i}` });
        }

        try {
          const compressedFile = await compressImage(file);

          const fileObj = {
            file: compressedFile,
            id: Math.random().toString(36).substr(2, 9),
            preview: URL.createObjectURL(compressedFile),
            name: compressedFile.name,
            size: compressedFile.size,
            originalSize: file.size,
          };

          compressedFiles.push(fileObj);
        } catch (error) {
          // Show error for unsupported file types
          toast.error(error.message);
          // Dismiss loading toast if it exists
          toast.dismiss(`compress-${i}`);
          continue; // Skip this file and continue with others
        }

        // Dismiss loading toast
        if (file.size > 1 * 1024 * 1024) {
          toast.dismiss(`compress-${i}`);
        }
      }

      setUploadedFiles((prev) => [...prev, ...compressedFiles]);

      const compressedCount = compressedFiles.filter(
        (f) => f.size !== f.originalSize
      ).length;
      if (compressedCount > 0) {
        toast.success(
          `${acceptedFiles.length} photo(s) added (${compressedCount} compressed)`
        );
      } else {
        toast.success(`${acceptedFiles.length} photo(s) added`);
      }
    } catch (error) {
      toast.error("Error processing files");
      console.error("Compression error:", error);
    } finally {
      setCompressingFiles(false);
    }
  }, []);

  // Dropzone configuration
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp"],
    },
    multiple: true,
    maxSize: 20 * 1024 * 1024, // 20MB max file size
    onDropRejected: (rejectedFiles) => {
      rejectedFiles.forEach(({ file, errors }) => {
        errors.forEach((error) => {
          if (error.code === "file-too-large") {
            toast.error(
              `${file.name} is too large. Max size is 20MB (will be compressed to under 2MB).`
            );
          } else if (error.code === "file-invalid-type") {
            const supportedFormats = "JPG, PNG, GIF, WebP";
            toast.error(
              `${file.name} is not supported. Please use: ${supportedFormats}`
            );
          } else {
            toast.error(`Error with ${file.name}: ${error.message}`);
          }
        });
      });
    },
  });

  // Remove a file
  const removeFile = (fileId) => {
    setUploadedFiles((prev) => {
      const fileToRemove = prev.find((f) => f.id === fileId);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter((f) => f.id !== fileId);
    });
  };

  // Clear all files
  const clearAllFiles = () => {
    uploadedFiles.forEach((file) => {
      URL.revokeObjectURL(file.preview);
    });
    setUploadedFiles([]);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploadedFiles.length === 0) {
      toast.error("Please select at least one photo");
      return;
    }

    setIsUploading(true);
    try {
      // Upload each file individually
      for (let i = 0; i < uploadedFiles.length; i++) {
        const fileObj = uploadedFiles[i];

        // Show upload progress
        toast.loading(
          `Uploading ${i + 1}/${uploadedFiles.length}: ${fileObj.name}`,
          {
            id: `upload-${i}`,
          }
        );

        // Step 1: Upload file to get file ID
        const fileFormData = new FormData();
        fileFormData.append("file", fileObj.file);

        const fileResponse = await uploadFileLogo(fileFormData);

        if (!fileResponse || !fileResponse.file) {
          throw new Error(`Failed to upload ${fileObj.name}`);
        }

        // Step 2: Link file to product
        const photoData = {
          image: fileResponse.file,
        };

        await uploadProductPhoto(product.id, photoData);

        // Dismiss progress and show success
        toast.dismiss(`upload-${i}`);
        toast.success(`✓ ${fileObj.name}`);
      }

      toast.success("All photos uploaded successfully!");
      onSuccess?.();
      handleClose();
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error?.message || "Failed to upload photos");
    } finally {
      setIsUploading(false);
    }
  };

  // Handle modal close
  const handleClose = () => {
    clearAllFiles();
    onOpenChange(false);
  };
  console.log(uploadedFiles)

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Camera className="h-5 w-5 mr-2 text-primary" />
            Add Photos to {product?.name || "Product"}
          </DialogTitle>
          <DialogDescription>
            Select one or more photos to add to this product. Files larger than
            2MB will be automatically compressed to ensure compatibility with
            the API.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
              compressingFiles && "opacity-50 cursor-not-allowed"
            )}
          >
            <input {...getInputProps()} disabled={compressingFiles} />
            <div className="space-y-2">
              {compressingFiles ? (
                <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary" />
              ) : (
                <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium">
                  {compressingFiles
                    ? "Processing files..."
                    : isDragActive
                      ? "Drop photos here"
                      : "Drag & drop photos here"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {compressingFiles
                    ? "Please wait..."
                    : "or click to browse files"}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Supports: JPG, PNG, GIF, WebP (Max 20MB, auto-compressed to
                under 2MB if needed)
              </p>
            </div>
          </div>

          {/* File List */}
          {uploadedFiles.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">
                  Selected Photos ({uploadedFiles.length})
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={clearAllFiles}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                  disabled={isUploading}
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Clear All
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-60 overflow-y-auto">
                {uploadedFiles.map((fileObj) => (
                  <div
                    key={fileObj.id}
                    className="relative group border rounded-lg overflow-hidden bg-muted/50"
                  >
                    {/* Image Preview */}
                    <div className="aspect-square relative">
                      <img
                        src={fileObj.preview}
                        alt={fileObj.name}
                        className="w-full h-full object-cover"
                      />

                      {/* Remove Button */}
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeFile(fileObj.id)}
                        disabled={isUploading}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>

                    {/* File Info */}
                    <div className="p-2">
                      <p className="text-xs font-medium truncate">
                        {fileObj.name}
                      </p>
                      <div className="text-xs text-muted-foreground">
                        <p>{formatFileSize(fileObj.size)}</p>
                        {fileObj.originalSize &&
                          fileObj.originalSize !== fileObj.size && (
                            <p className="text-orange-600">
                              Compressed from{" "}
                              {formatFileSize(fileObj.originalSize)}
                            </p>
                          )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={isUploading || compressingFiles}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={
                uploadedFiles.length === 0 || isUploading || compressingFiles
              }
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload {uploadedFiles.length} Photo
                  {uploadedFiles.length !== 1 ? "s" : ""}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
