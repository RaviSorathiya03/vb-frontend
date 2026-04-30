"use client";

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Save,
  Check,
  X,
  Shield,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { storeList, userById, updateUserPermissions } from "@/services/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";

// Define all permissions as a flat list
const allPermissions = [
  {
    id: "product.read",
    name: "Read Products",
    description: "Can read products",
  },
  {
    id: "product.create",
    name: "Create Products",
    description: "Can add products",
  },
  {
    id: "product.update",
    name: "Edit Products",
    description: "Can modify products",
  },
  {
    id: "inventory.read",
    name: "Read Inventory",
    description: "Can read inventory",
  },
  {
    id: "inventory.create",
    name: "Add Inventory",
    description: "Can add inventory",
  },
  {
    id: "inventory.update",
    name: "Edit Inventory",
    description: "Can modify inventory",
  },
  {
    id: "inventory.delete",
    name: "Deduct Inventory",
    description: "Can deduct inventory",
  },
  { id: "party.read", name: "Read Parties", description: "Can read parties" },
  {
    id: "party.create",
    name: "Create Parties",
    description: "Can add parties",
  },
  {
    id: "party.update",
    name: "Edit Parties",
    description: "Can modify parties",
  },
  { id: "transaction.read", name: "Read Bills", description: "Can read Bills" },
  {
    id: "transaction.create",
    name: "Create Bills",
    description: "Can add Bills",
  },
  {
    id: "transaction.update",
    name: "Edit Bills",
    description: "Can modify Bills",
  },
  {
    id: "transaction.delete",
    name: "Delete Bills",
    description: "Can delete Bills",
  },
  {
    id: "store.account",
    name: "Full Access to Store Account",
    description: "Can access and modify store account details",
  },
  {
    id: "store.profile",
    name: "Store Profile Access",
    description: "Can access and modify store profile settings",
  },
  {
    id: "employee.read",
    name: "Read Employees",
    description: "Can read employee information",
  },
  {
    id: "employee.create",
    name: "Create Employees",
    description: "Can add new employees",
  },
  {
    id: "employee.update",
    name: "Edit Employees",
    description: "Can modify employee information",
  },
  {
    id: "employee.delete",
    name: "Delete Employees",
    description: "Can remove employees",
  },
  { id: "note.create", name: "Create Notes", description: "Can create notes" },
  { id: "note.read", name: "Read Notes", description: "Can read notes" },
  { id: "note.update", name: "Update Notes", description: "Can update notes" },
  { id: "note.delete", name: "Delete Notes", description: "Can delete notes" },
  {
    id: "reminder.create",
    name: "Create Reminders",
    description: "Can create reminders",
  },
  {
    id: "reminder.read",
    name: "Read Reminders",
    description: "Can read reminders",
  },
  {
    id: "reminder.update",
    name: "Update Reminders",
    description: "Can update reminders",
  },
  {
    id: "reminder.delete",
    name: "Delete Reminders",
    description: "Can delete reminders",
  },
  {
    id: "stockTransfer.create",
    name: "Create Stock Transfers",
    description: "Can create stock transfers",
  },
  {
    id: "stockTransfer.read",
    name: "Read Stock Transfers",
    description: "Can read stock transfers",
  },
  {
    id: "stockTransfer.update",
    name: "Update Stock Transfers",
    description: "Can update stock transfers",
  },
  {
    id: "stockTransfer.delete",
    name: "Delete Stock Transfers",
    description: "Can delete stock transfers",
  },
  {
    id: "productConversion.read",
    name: "Read Product Conversions",
    description: "Can read product conversions",
  },
  {
    id: "productConversion.create",
    name: "Create Product Conversions",
    description: "Can create product conversions",
  },
  {
    id: "productConversion.update",
    name: "Update Product Conversions",
    description: "Can update product conversions",
  },
  {
    id: "productConversion.delete",
    name: "Delete Product Conversions",
    description: "Can delete product conversions",
  },
  {
    id: "purchasePrice.read",
    name: "Read Purchase Prices",
    description: "Can read purchase prices",
  },
  {
    id: "product.schema.read",
    name: "Read Product Schemas",
    description: "Can read product schemas",
  },
  {
    id: "product.schema.create",
    name: "Create Product Schemas",
    description: "Can create product schemas",
  },
  {
    id: "product.schema.update",
    name: "Update Product Schemas",
    description: "Can update product schemas",
  },
  {
    id: "product.schema.delete",
    name: "Delete Product Schemas",
    description: "Can delete product schemas",
  },
];

export default function ManagerDetailsPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Fetch manager details using React Query
  const {
    data: manager,
    isLoading: isLoadingManager,
    isError: isManagerError,
    error: managerError,
  } = useQuery({
    queryKey: ["manager", id],
    queryFn: () => userById(id),
    enabled: !!id,
  });

  // Fetch stores data
  const {
    data: storesData = [],
    isLoading: isLoadingStores,
    isError: isStoresError,
    error: storesError,
  } = useQuery({
    queryKey: ["stores"],
    queryFn: storeList,
  });

  useKeyboardShortcut({
    shortcuts: [{ key: "backspace", action: () => navigate(-1) }],
    enabled: true,
  });

  // State for managing assigned stores and their permissions
  const [assignedStores, setAssignedStores] = useState([]);
  const [storePermissions, setStorePermissions] = useState({});
  const [editingStore, setEditingStore] = useState(null);

  // State for tracking save progress
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState(0);
  const [saveErrors, setSaveErrors] = useState([]);

  // Initialize permissions when stores data is loaded
  useEffect(() => {
    if (storesData.length > 0) {
      const initialPermissions = storesData.reduce(
        (acc, store) => ({
          ...acc,
          [store.id]: allPermissions.reduce(
            (permAcc, perm) => ({
              ...permAcc,
              [perm.id]: false,
            }),
            {}
          ),
        }),
        {}
      );
      setStorePermissions(initialPermissions);
    }
  }, [storesData]);

  // Initialize assigned stores and permissions based on manager data
  useEffect(() => {
    if (manager?.permissions && Array.isArray(manager.permissions)) {
      const managerStoreIds = manager.permissions.map((p) => p.store_id);
      setAssignedStores(managerStoreIds);

      const managerPermissions = {};
      manager.permissions.forEach((storePermission) => {
        const storeId = storePermission.store_id;
        managerPermissions[storeId] = allPermissions.reduce(
          (acc, perm) => ({
            ...acc,
            [perm.id]: false,
          }),
          {}
        );
        storePermission.permissions.forEach((permId) => {
          managerPermissions[storeId][permId] = true;
        });
      });

      setStorePermissions((prev) => ({
        ...prev,
        ...managerPermissions,
      }));
    }
  }, [manager]);

  // Add a store to assigned stores
  const addStore = (storeId) => {
    if (!assignedStores.includes(storeId)) {
      setAssignedStores([...assignedStores, storeId]);
      setEditingStore(storeId);
    }
  };

  // Handle permission change
  const handlePermissionChange = (storeId, permissionId) => {
    setStorePermissions((prev) => ({
      ...prev,
      [storeId]: {
        ...prev[storeId],
        [permissionId]: !prev[storeId][permissionId],
      },
    }));
  };

  // Toggle all permissions for a store
  const toggleAllPermissions = (storeId, value) => {
    setStorePermissions((prev) => ({
      ...prev,
      [storeId]: allPermissions.reduce(
        (acc, perm) => ({
          ...acc,
          [perm.id]: value,
        }),
        {}
      ),
    }));
  };

  // Create a mutation for updating permissions
  const updatePermissionsMutation = useMutation({
    mutationFn: (data) =>
      updateUserPermissions(data.userId, {
        store_id: data.storeId,
        permissions: data.permissions,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager", id] });
    },
  });

  // Format permissions for a single store
  const formatStorePermissions = (storeId) => {
    const storePermissionData = storePermissions[storeId];
    return Object.keys(storePermissionData).filter(
      (permId) => storePermissionData[permId]
    );
  };

  // Count active permissions for a store
  const countActivePermissions = (storeId) => {
    if (!storePermissions[storeId]) return 0;
    return Object.values(storePermissions[storeId]).filter(Boolean).length;
  };

  // Save permissions for the currently selected store
  const handleSave = async () => {
    if (!editingStore) {
      toast.error("No store selected");
      return;
    }

    setIsSaving(true);
    setSaveProgress(0);
    setSaveErrors([]);

    try {
      // Format permissions for the current store
      const enabledPermissions = formatStorePermissions(editingStore);

      // Send the update request
      await updatePermissionsMutation.mutateAsync({
        userId: id,
        storeId: editingStore.toString(),
        permissions: enabledPermissions,
      });

      setSaveProgress(100);
      toast.success("Permissions saved successfully");
    } catch (error) {
      setSaveErrors([
        {
          storeId: editingStore,
          storeName: getStoreName(editingStore),
          error: error.message || "Unknown error",
        },
      ]);
      toast.error("Failed to save permissions");
    } finally {
      setIsSaving(false);
    }
  };

  // Find store name by ID
  const getStoreName = (storeId) => {
    const store = storesData.find((s) => s.id === storeId);
    return store ? store.name : `Store ${storeId}`;
  };

  // Get available stores (not yet assigned)
  const availableStores = storesData.filter(
    (store) => !assignedStores.includes(store.id)
  );

  if (isLoadingManager || isLoadingStores) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
        <p className="text-muted-foreground">Loading data...</p>
      </div>
    );
  }

  if (isManagerError || isStoresError) {
    return (
      <div className="p-2 border border-destructive/50 bg-destructive/10 rounded-md text-destructive m-2">
        <h2 className="text-base font-semibold mb-1">Error Loading Data</h2>
        <p className="text-sm">
          {managerError?.message ||
            storesError?.message ||
            "An unknown error occurred"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-2">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">{manager?.name || "Manager"}</h1>
            <p className="text-sm text-muted-foreground">
              {manager?.phone_number || "No phone number"}
            </p>
          </div>
        </div>
      </div>

      {/* Save Progress */}
      {isSaving && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span>Saving permissions for {getStoreName(editingStore)}...</span>
            <span>{Math.floor(saveProgress)}%</span>
          </div>
          <Progress value={saveProgress} className="h-1" />
        </div>
      )}

      {/* Save Errors */}
      {saveErrors.length > 0 && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-md p-2">
          <div className="flex items-center gap-1 mb-1">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <h3 className="text-sm font-medium text-destructive">
              Failed to save permissions
            </h3>
          </div>
          <ul className="list-disc pl-4 space-y-1">
            {saveErrors.map((error, index) => (
              <li key={index} className="text-xs">
                {error.storeName}: {error.error}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        {/* Left Side - Store Management */}
        <div className="space-y-2">
          {/* Add Store Section */}
          {availableStores.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Add Store Access</CardTitle>
                <CardDescription className="text-sm">
                  Click to assign store access
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 gap-2">
                  {availableStores.map((store) => (
                    <div
                      key={store.id}
                      onClick={() => addStore(store.id)}
                      className="flex items-center justify-between p-2 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-medium text-sm">{store.name}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-6 w-6 p-0"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Assigned Stores */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                Assigned Stores ({assignedStores.length})
              </CardTitle>
              <CardDescription className="text-sm">
                Click to configure permissions
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              {assignedStores.length > 0 ? (
                <div className="space-y-2">
                  {assignedStores.map((storeId) => (
                    <div
                      key={storeId}
                      className={`
                        flex items-center justify-between p-2 border rounded-lg cursor-pointer transition-colors
                        ${
                          editingStore === storeId
                            ? "border-blue-300 bg-blue-50"
                            : "border-gray-200 hover:bg-gray-50"
                        }
                      `}
                      onClick={() => setEditingStore(storeId)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">
                            {getStoreName(storeId)}
                          </span>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {countActivePermissions(storeId)}/
                              {allPermissions.length}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  <Shield className="h-8 w-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No stores assigned yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Side - Permissions Configuration */}
        <div>
          {editingStore ? (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">
                      {getStoreName(editingStore)} Permissions
                    </CardTitle>
                    <CardDescription className="text-sm">
                      Configure access permissions for this store
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={handleSave}
                      disabled={isSaving || !editingStore}
                      size="sm"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="mr-1 h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleAllPermissions(editingStore, true)}
                      disabled={isSaving}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Select All
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleAllPermissions(editingStore, false)}
                      disabled={isSaving}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Clear All
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {allPermissions.map((permission) => (
                    <div
                      key={permission.id}
                      className={`
                        flex items-start space-x-2 p-2 rounded-md transition-colors
                        ${
                          storePermissions[editingStore]?.[permission.id]
                            ? "bg-blue-50 border border-blue-200"
                            : "bg-gray-50 hover:bg-gray-100"
                        }
                        ${isSaving ? "opacity-70 pointer-events-none" : ""}
                      `}
                    >
                      <Checkbox
                        id={`${editingStore}-${permission.id}`}
                        checked={
                          storePermissions[editingStore]?.[permission.id] ||
                          false
                        }
                        onCheckedChange={() => {
                          handlePermissionChange(editingStore, permission.id);
                        }}
                        disabled={isSaving}
                        className="mt-0.5 "
                      />
                      <div className="flex-1 min-w-0">
                        <Label
                          htmlFor={`${editingStore}-${permission.id}`}
                          className="text-xs font-medium"
                        >
                          {permission.name}
                        </Label>
                        <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">
                          {permission.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Shield className="h-12 w-12 mb-2 opacity-20" />
                <p className="text-sm text-center">
                  Select a store from the left to configure permissions
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
