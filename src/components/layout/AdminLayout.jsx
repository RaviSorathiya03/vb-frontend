"use client"

import { Outlet, useNavigate } from "react-router-dom"
import AdminSidebar from "./AdminSidebar"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import AdminSpotlight from "../spotlite/adminSpotlight"
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut"
import { ConfirmationDialog } from "../ui/confirmation-dialog"
import { useMutation } from "@tanstack/react-query"
import { LogoutHardFromSystem } from "@/services/api"


export default function AdminLayout() {
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false)
  const [hardLogoutDialogOpen, setHardLogoutDialogOpen] = useState(false)
  const navigation = useNavigate()
  
  const hardLogoutMutation = useMutation({
    mutationFn: LogoutHardFromSystem,
    onSuccess: () => {
      localStorage.clear()
      navigation("/login")
    },
    onError: (error) => {
      console.error("Hard logout failed:", error)
    },
  })

  useKeyboardShortcut(
    {
      shortcuts: [
        {
          key: "meta+k",
          action: () => setIsSpotlightOpen(true)
        },
        {
          key: "ctrl+k",
          action: () => setIsSpotlightOpen(true)
        },
        {
          key: "meta+u",
          action: () => setHardLogoutDialogOpen(true)
        },
        {
          key: "ctrl+u",
          action: () => setHardLogoutDialogOpen(true)
        }
      ]
    }
  )
  useEffect(()=>{
    const token = localStorage.getItem("token")
    const isRootUser = localStorage.getItem("isRootUser")
    if (!token ) {
      navigation("/login")
    }
    if(isRootUser !== "true"){
      navigation(-1)
    }
  })
  return (
    <div className="flex min-h-screen h-[100vh] overflow-hidden w-screen ">
        <div className="flex w-full">
          <AdminSidebar />
          <main
            className={cn(
              "flex-1 w-full transition-all duration-300 ease-in-out",
              "p-2 ", // Add padding top for mobile menu button
            )}
          >
            <div className=" w-full  h-[100vh] overflow-y-auto">
              <Outlet />
            </div>
          </main>
        </div>
        <AdminSpotlight
          open={isSpotlightOpen}
          setOpen={setIsSpotlightOpen}
        />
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
  )
}


