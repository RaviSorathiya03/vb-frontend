"use client"

import { Outlet, useNavigate, useParams } from "react-router-dom"
import { cn } from "@/lib/utils"
import Sidebar from "./Sidebar"
import { useEffect, useState } from "react"
import { useQuery, useMutation } from "@tanstack/react-query"
import { getPermissions, LogoutHardFromSystem } from "@/services/api"
import { PermissionsProvider } from "@/context/PermissionsContext"
import { Loader2 } from "lucide-react"

import { useHotkeys } from "react-hotkeys-hook"

import StoreSpotlight from "../spotlite/storeSpotlight"
import { ConfirmationDialog } from "../ui/confirmation-dialog"

export default function StoreLayout() {
  const navigate = useNavigate()
  const { storeId } = useParams()
  const [open, setOpen] = useState(false)
  const [hardLogoutDialogOpen, setHardLogoutDialogOpen] = useState(false)

  const hardLogoutMutation = useMutation({
    mutationFn: LogoutHardFromSystem,
    onSuccess: () => {
      localStorage.clear()
      navigate("/login")
    },
    onError: (error) => {
      console.error("Hard logout failed:", error)
    },
  })

  // Toggle command palette with keyboard shortcut
  useHotkeys(["ctrl+k", "meta+k"], (event) => {
    event.preventDefault()
    setOpen((open) => !open)
  })

  // Hard logout with keyboard shortcut
  useHotkeys(["ctrl+u", "meta+u"], (event) => {
    event.preventDefault()
    setHardLogoutDialogOpen(true)
  })

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/login")
      return
    }
  }, [navigate])

  const {
    data: permissions = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["userPermissions"],
    queryFn: getPermissions,
    enabled: !!localStorage.getItem("token"),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  })

  const permissionsContextValue = {
    permissions,
    isLoading,
    error: error?.message,
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading permissions...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center w-full h-screen">
        <div className="p-6 max-w-md mx-auto bg-destructive/10 border border-destructive/30 rounded-lg">
          <h2 className="text-xl font-bold text-destructive mb-2">Error Loading Permissions</h2>
          <p className="text-muted-foreground mb-4">
            {error.message || "Failed to load user permissions. Please try again later."}
          </p>
          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary"
          >
            Return to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <PermissionsProvider value={permissionsContextValue}>
      <div className="flex min-h-screen w-screen h-[100vh] overflow-y-auto">
        <div className="flex w-full">
          <Sidebar />
          <main
            className={cn(
              "flex-1 w-full transition-all duration-300 ease-in-out",
              "p-2 ", // Add padding top for mobile menu button
            )}
          >
            <div className="h-full w-full">
              <Outlet />
            </div>
          </main>
        </div>

        {/* Command Palette Dialog */}
        <StoreSpotlight storeId={storeId} open={open} setOpen={setOpen} />
        <ConfirmationDialog
          open={hardLogoutDialogOpen}
          onOpenChange={setHardLogoutDialogOpen}
          title="Confirm Hard Logout"
          description="Are you sure you want to log out from all devices? This will blacklist your current session."
          confirmText="Log out"
          confirmVariant="destructive"
          onConfirm={() => {
            hardLogoutMutation.mutate()
          }}
          isLoading={hardLogoutMutation.isPending}
        />
      </div>
    </PermissionsProvider>
  )
}

