"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams, useSearchParams } from "react-router-dom"
import { format, isAfter, isBefore, startOfDay, endOfDay } from "date-fns"
import { Bell, Search, Plus, Loader2, AlertCircle, Clock, Trash2, Pencil } from "lucide-react"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { listReminders, deleteReminder } from "@/services/api"
import CreateReminderModal from "@/components/modals/AddReminderModal"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut"
import { useSearchShortcut } from "@/hooks/useSearchShortcut"
import { useHasPermission } from "@/context/PermissionsContext"
import { NoPermission } from "@/components/ui/no-permission"
import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate"

export default function ReminderPage() {
  const { storeId } = useParams()
  const queryClient = useQueryClient()

  // State for filters and modal
  const [searchQuery, setSearchQuery] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [searchParams, setSearchParams] = useSearchParams()
  const isModalOpen = searchParams.get("openModal") === "true"
  const reminderId = searchParams.get("reminderId")
  const [selectedReminder, setSelectedReminder] = useState(null)

  const setIsModalOpen = (open, reminder = null) => {
    if (open) {
      setSearchParams({ openModal: "true", ...(reminder?.id && { reminderId: reminder.id }) })
      setSelectedReminder(reminder)
    } else {
      setSearchParams({})
      setSelectedReminder(null)
    }
  }
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [reminderToDelete, setReminderToDelete] = useState(null)

  const hasCreatePermission = useHasPermission(storeId, "reminder.create")
  const hasReadPermission = useHasPermission(storeId, "reminder.read")
  const hasDeletePermission = useHasPermission(storeId, "reminder.delete")
  const hasUpdatePermission = useHasPermission(storeId, "reminder.update")

  // Fetch reminders
  const {
    data: reminders = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["reminders", storeId],
    queryFn: () => listReminders(storeId),
    enabled: !!storeId && hasReadPermission,
  })

  // Delete reminder mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => deleteReminder(id),
    onSuccess: () => {
      toast.success("Reminder deleted successfully")
      queryClient.invalidateQueries({ queryKey: ["reminders", storeId] })
      setIsDeleteDialogOpen(false)
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to delete reminder")
    },
  })


  useSearchShortcut({
    selector: 'input[placeholder*="Search reminders"]',
    shortcut: '/',
    enabled: true
  })

  // Handle delete reminder
  const handleDeleteReminder = (id) => {
    setReminderToDelete(id)
    setIsDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (reminderToDelete) {
      deleteMutation.mutate(reminderToDelete)
    }
  }

  // Filter reminders based on search and date range
  const filteredReminders = reminders.filter((reminder) => {
    // Search filter
    const matchesSearch =
      searchQuery === "" ||
      reminder.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (reminder.note && reminder.note.toLowerCase().includes(searchQuery.toLowerCase()))

    // Date filter
    let matchesDate = true
    if (startDate && reminder.remind_at) {
      matchesDate = matchesDate && isAfter(new Date(reminder.remind_at), startOfDay(new Date(startDate)))
    }
    if (endDate && reminder.remind_at) {
      matchesDate = matchesDate && isBefore(new Date(reminder.remind_at), endOfDay(new Date(endDate)))
    }

    return matchesSearch && matchesDate
  })

  useKeyboardShortcut({
    shortcuts: [
      { key: 'ctrl+a', action: () => setIsModalOpen(true) },
      { key: 'meta+a', action: () => setIsModalOpen(true) },
    ],
    enabled: true
  })

  // Clear filters
  const clearFilters = () => {
    setSearchQuery("")
    setStartDate("")
    setEndDate("")
  }

  // Check if filters are applied
  const hasFilters = searchQuery || startDate || endDate

  if(!hasReadPermission){
    return (
      <NoPermission
        title="Reminder Access Restricted"
        message="You don't have permission to view this reminder. Please contact your administrator if you believe this is an error."
      />
    )
  }

  // Render mobile view for reminders
  const renderMobileReminderList = () => {
    return filteredReminders.map((reminder) => {
      return (
        <Card key={reminder.id} className="mb-3">
          <CardContent className="p-3">
            <div className="flex justify-between items-start">
              <h3 className="font-medium text-sm">{reminder.title}</h3>
              <div className="flex gap-1">
                {hasUpdatePermission && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsModalOpen(true, reminder)}
                    className="h-7 w-7 p-0 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Pencil className="h-4 w-4 text-blue-500" />
                  </Button>
                )}
                {hasDeletePermission && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteReminder(reminder.id)}
                    className="h-7 w-7 p-0 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                )}
              </div>
            </div>

            {reminder.note && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{reminder.note}</p>}

            <div className="flex items-center mt-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3 mr-1" />
              {reminder.remind_at ? (
                <span>{format(new Date(reminder.remind_at), "PPP")}</span>
              ) : (
                <span className="italic">No date set</span>
              )}
            </div>
          </CardContent>
        </Card>
      )
    })
  }

  return (
    <div className="space-y-2">
      {/* Header row: title and add button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl sm:text-2xl font-bold flex items-center">
          Reminders
        </h1>
        {hasCreatePermission && (
        <Button
          onClick={() => setIsModalOpen(true)}
          className=" h-9 w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          <span><u>A</u>dd Reminder</span>
        </Button>
        )}
      </div>

      {/* Filter row: search, date range picker, clear button */}
      <div className="flex flex-wrap gap-x-2 gap-y-2 md:flex-nowrap md:items-center w-full">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search reminders... (Press / or space to search)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <div className="flex items-center min-w-[220px] gap-2">
          <DateRangePicker
            value={{ from: startDate ? new Date(startDate) : null, to: endDate ? new Date(endDate) : null }}
            onChange={(range) => {
              setStartDate(range?.from ? range.from.toISOString() : "")
              setEndDate(range?.to ? range.to.toISOString() : "")
            }}
          />
            <Button
              variant="outline"
              onClick={clearFilters}
              title="Clear date filter"
              className="border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
              disabled={!hasFilters}
            >
              Clear Filters
            </Button>
        </div>
      </div>

      {/* Loading, error, and empty states */}
      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : isError ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Error loading reminders: {error?.message || "Unknown error"}
            <Button variant="link" onClick={() => refetch()} className="p-0 h-auto ml-2">
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : filteredReminders.length === 0 ? (
        <div className="text-center py-8 border rounded-md bg-muted/20">
          <Bell className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
          <h3 className="text-lg font-medium mb-1">No reminders found</h3>
          <p className="text-muted-foreground mb-3 text-sm">
            {hasFilters
              ? "No reminders match your search criteria. Try adjusting your filters."
              : "You haven't created any reminders yet. Add your first reminder to get started."}
          </p>
          {hasCreatePermission && (
            <Button
              onClick={() => setIsModalOpen(true)}
              className="h-9 w-full sm:w-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
             <span> <u>A</u>dd Reminder</span>
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop view - shown on medium screens and up */}
          <div className="hidden md:block rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Note</TableHead>
                      <TableHead>Reminder Date</TableHead>
                      {(hasDeletePermission || hasUpdatePermission) && (
                        <TableHead className="text-right w-24">Actions</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReminders.map((reminder) => (
                      <TableRow key={reminder.id}>
                        <TableCell className="font-medium py-2">{reminder.title}</TableCell>
                        <TableCell className="py-2 w-[60vw] whitespace-pre-line break-words">
                          {reminder.note ? (
                            reminder.note
                          ) : (
                            <span className="text-muted-foreground italic">No notes</span>
                          )}
                        </TableCell>
                        <TableCell className="py-2">
                          {reminder.remind_at ? (
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 mr-1 text-muted-foreground" />
                              <span className="text-sm">{dateFormateDDMMYYYY(reminder.remind_at)}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground italic text-sm">No date set</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right py-2">
                          <div className="flex justify-end gap-1">
                            {hasUpdatePermission && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsModalOpen(true, reminder)}
                                className="h-7 w-7 hover:bg-blue-50 hover:text-blue-600"
                              >
                                <Pencil className="h-4 w-4 text-blue-500" />
                              </Button>
                            )}
                            {hasDeletePermission && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteReminder(reminder.id)}
                                className="h-7 w-7 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
          </div>

          {/* Mobile view - shown on small screens only */}
          <div className="md:hidden">{renderMobileReminderList()}</div>
        </>
      )}

      <CreateReminderModal 
        isOpen={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        reminderId={reminderId}
        reminderData={selectedReminder}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete Reminder"
        description="Are you sure you want to delete this reminder? This action cannot be undone."
        onConfirm={handleDeleteConfirm}
        confirmText="Delete Reminder"
        confirmVariant="destructive"
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
