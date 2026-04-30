"use client"

import { useState, useRef } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Loader2, Plus, AlertCircle, Edit } from "lucide-react"
import AddManagerModal from "./AddManagerModal"
import { useQuery } from "@tanstack/react-query"
import { userList } from "@/services/api"
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut"
import { useSearchShortcut } from "@/hooks/useSearchShortcut"

export default function ManagersListPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedManager, setSelectedManager] = useState(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const isModalOpen = searchParams.get("openModal") === "true"
  const setIsModalOpen =(open)=>{
    setSearchParams({ openModal: open })
  }
  const searchInputRef = useRef(null)

  const navigate = useNavigate()
  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder*="Search managers"]',
    shortcut: '/',
    enabled: true
  })

  // Add keyboard shortcut for adding manager
  useKeyboardShortcut({
    shortcuts: [
      { 
        key: 'ctrl+a', 
        action: () => {
          setSelectedManager(null)
          setIsModalOpen(true)
        }
      },
      { 
        key: 'meta+a', 
        action: () => {
          setSelectedManager(null)
          setIsModalOpen(true)
        }
      }
    ],
    enabled: true
  })

  // Fetch managers data using React Query
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["managers"],
    queryFn: async () => {
      const response = await userList()
      return response // This should be your data
    },
  })

  console.log("Managers data:", data)
  const filteredManagers = data
    ? data
    : []

  // Handle edit manager
  const handleEditManager = (manager) => {
    console.log("Edit manager:", manager)
    setSelectedManager(manager)
    setIsModalOpen(true) // Open the modal when edit is clicked
  }

  // Handle add new manager
  const handleAddManager = () => {
    setSelectedManager(null) // Clear any selected manager
    setIsModalOpen(true) // Open the modal for adding
  }

  // Handle modal close
  const handleModalClose = () => {
    setIsModalOpen(false)
    // Optional: clear the selected manager when modal closes
    // setSelectedManager(null)
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold">Managers</h2>
        <Button onClick={handleAddManager}>
          <Plus className="h-4 w-4 mr-2" />
          <span ><u>A</u>dd Manager</span>
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            placeholder="Search managers... (Press / or space to search)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button variant="outline" onClick={() => setSearchQuery("")} className="mx-auto border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white" disabled={!searchQuery}>
          Clear Filters
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading managers...</span>
        </div>
      ) : isError ? (
        <div className="p-4 border border-destructive/50 bg-destructive/10 rounded-md text-destructive">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span>Error loading managers: {error?.message || "Unknown error"}</span>
          </div>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredManagers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-6">
                    {searchQuery ? "No managers match your search criteria" : "No managers found"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredManagers.map((manager) => (
                  <TableRow key={manager.id} onClick={()=>{navigate(`/admin/managers/${manager.id}`)}} className="cursor-pointer">
                    <TableCell>{manager.name}</TableCell>
                    <TableCell>{manager.phone_number}</TableCell>
                    <TableCell>{manager.email || "N/A"}</TableCell>
                    <TableCell className="space-x-2 flex items-center justify-end">
                      <Button variant="outline" size="sm" onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleEditManager(manager)
                      }}>
                      <Edit className="h-4 w-4" /> Edit
                      </Button>
                      {/* <Button variant="ghost" size="sm" asChild>
                        <Link to={`/admin/managers/${manager.id}`}>Permissions</Link>
                      </Button> */}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Render the modal with controlled open state */}
      <AddManagerModal existingManager={selectedManager} isOpen={isModalOpen} onOpenChange={setIsModalOpen} />
    </div>
  )
}

