"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { serverDetails } from "@/config";
import { useHasPermission } from "@/context/PermissionsContext";
import { useParams } from "react-router-dom";
import { ConfirmationDialog } from "../ui/confirmation-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { deleteProductPhoto } from "@/services/api";

export default function DisplayPhotosOfProduct({ product }) {
  if (!product?.images || product.images.length === 0) {
    return null;
  }

  const { storeId } = useParams();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const hasUpdatePermission = useHasPermission(storeId, "inventory.update");
  const [isDeletePhotoDialogOpen, setIsDeletePhotoDialogOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState(null);
  const queryClient = useQueryClient();

  const nextImage = () => {
    setSelectedImageIndex((prev) =>
      prev === product.images.length - 1 ? 0 : prev + 1
    );
  };

  const previousImage = () => {
    setSelectedImageIndex((prev) =>
      prev === 0 ? product.images.length - 1 : prev - 1
    );
  };

  const openImageModal = (index) => {
    setSelectedImageIndex(index);
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
  };

  // Placeholder for delete API call
  const deleteMutation = useMutation({
    mutationFn: async () => deleteProductPhoto(product.id, photoToDelete.image),
    onSuccess: () => {
      // queryClient.invalidateQueries({ queryKey: ["inventory", product.id] });
      toast.success("Photo deleted successfully");
      //   window.location.reload();
      setSelectedImageIndex(0);
      setIsDeletePhotoDialogOpen(false);
      setPhotoToDelete(null);
      queryClient.invalidateQueries({
        queryKey: [storeId, "inventory", product.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["products", product.id],
      });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <>
      <div className="rounded-md border">
        <div className="flex items-center justify-between p-3 border-b">
          <h3 className="text-sm font-medium">Product Images</h3>
          <Badge variant="secondary" className="text-xs">
            {product.images.length} photo
            {product.images.length !== 1 ? "s" : ""}
          </Badge>
        </div>

        <div className="p-3">
          {/* Main Image Display */}
          <div
            className="relative w-full max-w-md mx-auto mb-2 flex justify-center items-center"
            style={{ minHeight: 0 }}
          >
            <img
              src={`${serverDetails.imageUrl}files/${product.images[selectedImageIndex]?.image}`}
              alt={`${product.name} - Image ${selectedImageIndex + 1}`}
              className="w-full max-h-72 object-contain rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
              style={{ minHeight: 0 }}
              onClick={() => openImageModal(selectedImageIndex)}
            />

            {/* Navigation Arrows */}
            {product.images.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 bg-black/50 hover:bg-black/70 text-white"
                  onClick={previousImage}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 bg-black/50 hover:bg-black/70 text-white"
                  onClick={nextImage}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}

            {/* Image Counter */}
            {product.images.length > 1 && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                {selectedImageIndex + 1} / {product.images.length}
              </div>
            )}

            {/* Delete Button for Single Photo */}
            {product.images.length === 1 && hasUpdatePermission && (
              <Button
                variant="secondary"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 bg-red-500 hover:bg-red-600 text-white"
                title="Delete photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setPhotoToDelete(product.images[0]);
                  setIsDeletePhotoDialogOpen(true);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {product.images.length > 1 && (
            <div className="flex gap-1 overflow-x-auto pb-1">
              {product.images.map((image, index) => (
                <div
                  key={image.id}
                  className={cn(
                    "relative flex-shrink-0 w-12 h-12 rounded border-2 cursor-pointer transition-all group",
                    selectedImageIndex === index
                      ? "border-primary"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <img
                    src={`${serverDetails.serverProxyURL}files/${image.image}`}
                    alt={`${product.name} thumbnail ${index + 1}`}
                    className="w-full h-full object-cover rounded"
                    onClick={() => setSelectedImageIndex(index)}
                  />
                  {hasUpdatePermission && (
                    <button
                      className="absolute top-0 right-0 m-0.5 p-0.5 bg-white/80 rounded-full text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete photo"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPhotoToDelete(image);

                        setIsDeletePhotoDialogOpen(true);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Full Screen Image Modal */}
      {isImageModalOpen && product.images && product.images.length > 0 && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Close Button */}
            <Button
              variant="secondary"
              size="icon"
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white"
              onClick={closeImageModal}
            >
              <X className="h-4 w-4" />
            </Button>

            {/* Main Image */}
            <img
              src={`${serverDetails.serverProxyURL}files/${product.images[selectedImageIndex]?.image}`}
              alt={`${product.name} - Image ${selectedImageIndex + 1}`}
              className="max-w-full max-h-full object-contain"
              style={{ maxHeight: "calc(100vh - 2rem)" }}
            />

            {/* Navigation Arrows */}
            {product.images.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 bg-black/50 hover:bg-black/70 text-white"
                  onClick={previousImage}
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 bg-black/50 hover:bg-black/70 text-white"
                  onClick={nextImage}
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              </>
            )}

            {/* Image Counter */}
            {product.images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded text-sm">
                {selectedImageIndex + 1} / {product.images.length}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={isDeletePhotoDialogOpen}
        onOpenChange={setIsDeletePhotoDialogOpen}
        title="Delete Photo"
        description="Are you sure you want to delete this photo?"
        confirmText="Delete"
        confirmVariant="destructive"
        onConfirm={() => {
          deleteMutation.mutate();
        }}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
}
