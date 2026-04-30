"use client"

import { createContext, useContext } from "react"

// Create the context with a more comprehensive default value
const PermissionsContext = createContext({
  permissions: [],
  isLoading: false,
  error: null,
})

// Provider component
export function PermissionsProvider({ children, value = { permissions: [], isLoading: false, error: null } }) {
  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>
}

export function usePermissions() {
  const context = useContext(PermissionsContext)

  if (context === undefined) {
    throw new Error("usePermissions must be used within a PermissionsProvider")
  }

  return context
}

export function useHasPermission(storeId  , permission) {
  const isRootUser = localStorage.getItem("isRootUser");
   if(isRootUser === "true") {
    return true;
   } 
  if(permission ==="default.permission")
  {
    return true;
  }
  if (!storeId) {
    return false;
  }
  if (!permission) {
    return false;
  }
   
  const { permissions } = usePermissions();
  const thisStorePermissions = permissions.filter((permission) => permission.store_id === storeId)[0];
  return thisStorePermissions?.permissions?.includes(permission);

}

