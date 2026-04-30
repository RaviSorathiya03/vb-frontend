import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getWhatsappList,
  activeWhatsapp,
  inactiveWhatsapp,
  deleteWhatsapp,
} from "@/services/api";
import {
  Loader2,
  AlertCircle,
  Check,
  Plus,
  Pencil,
  X,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import AddWhatsappService from "../../../components/modals/AddWhatsappService";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import toast from "react-hot-toast";

export default function Whatsapp() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const isModalOpen = searchParams.get("openModal") === "true";
  const setIsModalOpen = (open) => {
    setSearchParams({ openModal: open });
  };
  const [editData, setEditData] = useState(null);
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["whatsapp"],
    queryFn: getWhatsappList,
  });
  useEffect(() => {
    refetch();
  }, []);

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    type: null, // 'activate', 'deactivate', or 'delete'
    id: null,
    name: "",
  });

  const activateMutation = useMutation({
    mutationFn: activeWhatsapp,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["whatsapp"] }),
  });
  const deactivateMutation = useMutation({
    mutationFn: inactiveWhatsapp,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["whatsapp"] }),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteWhatsapp,
    onSuccess: () => {
      toast.success("WhatsApp service deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["stores"] });
      queryClient.invalidateQueries({ queryKey: ["whatsapp"] });
      setConfirmDialog({ open: false, type: null, id: null, name: "" });
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to delete WhatsApp");
    },
  });

  useSearchShortcut({
    selector: 'input[placeholder*="Search managers"]',
    shortcut: "/",
    enabled: true,
  });

  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+a",
        action: () => {
          setIsModalOpen(true);
        },
      },
      {
        key: "meta+a",
        action: () => {
          setIsModalOpen(true);
        },
      },
    ],
    enabled: true,
  });

  const handleConfirm = () => {
    if (confirmDialog.type === "activate") {
      activateMutation.mutate(confirmDialog.id, {
        onSuccess: () => {
          setConfirmDialog({ open: false, type: null, id: null, name: "" });
          navigate(`${confirmDialog.id}`);
        },
      });
    } else if (confirmDialog.type === "deactivate") {
      deactivateMutation.mutate(confirmDialog.id, {
        onSuccess: () =>
          setConfirmDialog({ open: false, type: null, id: null, name: "" }),
      });
    } else if (confirmDialog.type === "delete") {
      deleteMutation.mutate(confirmDialog.id);
    }
  };

  const handleEdit = (item) => {
    setEditData(item);
    setIsModalOpen(true);
  };

  const getDialogContent = () => {
    switch (confirmDialog.type) {
      case "activate":
        return {
          title: "Confirm Activation",
          description: `Are you sure you want to activate "${confirmDialog.name}"?`,
          confirmText: "Activate",
          confirmVariant: "default",
          isLoading: activateMutation.isLoading,
        };
      case "deactivate":
        return {
          title: "Confirm Deactivation",
          description: `Are you sure you want to deactivate "${confirmDialog.name}"?`,
          confirmText: "Deactivate",
          confirmVariant: "destructive",
          isLoading: deactivateMutation.isLoading,
        };
      case "delete":
        return {
          title: "Confirm Deletion",
          description: `Are you sure you want to delete "${confirmDialog.name}"? This action cannot be undone.`,
          confirmText: "Delete",
          confirmVariant: "destructive",
          isLoading: deleteMutation.isLoading,
        };
      default:
        return {};
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-40">
        <Loader2 className="h-6 w-6 animate-spin mr-2" />
        <span className="text-lg">Loading WhatsApp list...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-red-600">
        <AlertCircle className="h-8 w-8 mb-2" />
        <span className="font-semibold text-lg">
          Failed to load WhatsApp list
        </span>
        <span className="text-sm">
          {error.message || "Unknown error occurred"}
        </span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">WhatsApp Connections</h1>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            <span>
              <u>A</u>dd WhatsApp Service
            </span>
          </Button>
        </div>
        <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
          <span className="font-semibold text-lg">
            No WhatsApp connections found
          </span>
        </div>
        <AddWhatsappService open={isModalOpen} onOpenChange={setIsModalOpen} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">WhatsApp Connections</h1>
        <Button
          onClick={() => {
            setEditData(null);
            setIsModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          <span>
            <u>A</u>dd WhatsApp Service
          </span>
        </Button>
      </div>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {data.map((item) => (
          <div
            key={item.id}
            className="group relative rounded-lg border bg-background p-4 flex flex-col gap-3 shadow-sm hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div
                  className="font-semibold text-base truncate"
                  title={item.name}
                >
                  {item.name}
                </div>
                {item.info && (
                  <div
                    className="text-sm text-muted-foreground mt-1 truncate"
                    title={item.info}
                  >
                    {item.info}
                  </div>
                )}
              </div>
              <Badge
                variant={item.status === "active" ? "success" : "destructive"}
                className="shrink-0"
              >
                {item.status === "active" ? "Active" : "Inactive"}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-2 mt-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEdit(item)}
                className="flex-1"
              >
                <Pencil className="h-4 w-4 mr-1" /> Edit
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setConfirmDialog({
                    open: true,
                    type: "activate",
                    id: item.id,
                    name: item.name,
                  })
                }
                disabled={
                  (activateMutation.isLoading &&
                    activateMutation.variables === item.id) ||
                  item.status === "active"
                }
                className="flex-1"
              >
                {activateMutation.isLoading &&
                activateMutation.variables === item.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-1" /> Activate
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setConfirmDialog({
                    open: true,
                    type: "delete",
                    id: item.id,
                    name: item.name,
                  })
                }
                disabled={
                  deleteMutation.isLoading &&
                  deleteMutation.variables === item.id
                }
                className="flex-1 text-red-500 hover:text-red-600 hover:bg-red-50"
              >
                {deleteMutation.isLoading &&
                deleteMutation.variables === item.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                  </>
                )}
              </Button>
            </div>
          </div>
        ))}
      </div>
      <ConfirmationDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}
        {...getDialogContent()}
        onConfirm={handleConfirm}
      />
      <AddWhatsappService
        open={isModalOpen}
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) setEditData(null);
        }}
        mode={editData ? "edit" : "add"}
        initialData={editData}
      />
    </div>
  );
}
