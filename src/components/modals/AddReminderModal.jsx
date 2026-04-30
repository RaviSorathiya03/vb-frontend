"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams } from "react-router-dom"
import toast from "react-hot-toast"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Bell, FileText } from "lucide-react"
import { createReminder, updateReminder } from "@/services/api"
import { DatePicker } from "@/components/ui/date-picker"

// Validation schema for reminder form
const reminderSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(255, "Title cannot exceed 255 characters"),
  note: z.string().max(500, "Note cannot exceed 500 characters").optional(),
})

export default function ReminderModal({ isOpen, onOpenChange, reminderId = null, reminderData = null }) {
  const { storeId } = useParams()
  const queryClient = useQueryClient()
  const [selectedDate, setSelectedDate] = useState(new Date())

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      title: "",
      note: "",
    },
  })

  // Set form values when reminder data is loaded
  useEffect(() => {
    if (reminderData) {
      setValue("title", reminderData.title)
      setValue("note", reminderData.note || "")
      setSelectedDate(reminderData.remind_at ? new Date(reminderData.remind_at) : new Date())
    }
  }, [reminderData, setValue])

  const createReminderMutation = useMutation({
    mutationFn: (data) => createReminder(storeId, data),
    onSuccess: () => {
      toast.success("Reminder added successfully")
      onOpenChange(false)
      reset()
      setSelectedDate(new Date())
      queryClient.invalidateQueries({ queryKey: ["reminders", storeId] })
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to add reminder")
    },
  })

  const updateReminderMutation = useMutation({
    mutationFn: (data) => updateReminder(reminderId, data),
    onSuccess: () => {
      toast.success("Reminder updated successfully")
      onOpenChange(false)
      reset()
      setSelectedDate(new Date())
      queryClient.invalidateQueries({ queryKey: ["reminders", storeId] })
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to update reminder")
    },
  })

  const onSubmit = (data) => {
    const reminderData = {
      title: data.title.trim(),
      remind_at: selectedDate?.toISOString().slice(0, 10),
    }

    if (data.note?.trim()) {
      reminderData.note = data.note.trim()
    }

    if (reminderId) {
      updateReminderMutation.mutate(reminderData)
    } else {
      createReminderMutation.mutate(reminderData)
    }
  }

  const handleCancel = () => {
    reset()
    setSelectedDate(new Date())
    onOpenChange(false)
  }

  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>

  useEffect(() => {
    if (isOpen) {
      if (!reminderData) {
        reset()
        setSelectedDate(new Date())
      }
    }
  }, [isOpen, reset, reminderData])

  const isPending = createReminderMutation.isPending || updateReminderMutation.isPending

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] max-w-[95%] w-full p-3 sm:p-6">
        <DialogHeader className="pb-2 space-y-1">
          <DialogTitle className="flex items-center text-lg sm:text-xl">
            <Bell className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-primary" />
            {reminderId ? "Edit Reminder" : "Create New Reminder"}
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            {reminderId ? "Update the reminder details." : "Fill in the details to create a new reminder."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 pt-2">
          <div className="space-y-2">
            <div>
              <Label htmlFor="title" className="flex items-center text-xs sm:text-sm">
                Title
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <Bell className="absolute left-2 sm:left-3 top-2 sm:top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="title"
                  {...register("title")}
                  className="pl-8 sm:pl-10 h-8 sm:h-10 text-sm"
                  placeholder="Enter reminder title"
                  disabled={isPending}
                />
              </div>
              {errors.title && <p className="text-xs sm:text-sm text-red-500 font-medium">{errors.title.message}</p>}
            </div>
            <div>
              <Label htmlFor="note" className="text-xs sm:text-sm">
                Note (Optional)
              </Label>
              <div className="relative">
                <FileText className="absolute left-2 sm:left-3 top-2 sm:top-2.5 h-4 w-4 text-slate-400" />
                <Textarea
                  id="note"
                  {...register("note")}
                  className="pl-8 sm:pl-10 pt-1 sm:pt-2 min-h-[60px] text-sm "
                  placeholder="Add additional details"
                  disabled={isPending}
                  rows={3}
                />
              </div>
              {errors.note && <p className="text-xs sm:text-sm text-red-500 font-medium">{errors.note.message}</p>}
            </div>
            <div>
              <Label htmlFor="remind_at" className="text-xs sm:text-sm">
                Reminder Date (Optional)
              </Label>
              <DatePicker date={selectedDate} setDate={setSelectedDate} />
            </div>
          </div>
          <div className="flex gap-2 sm:gap-3 pt-2 sm:pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="flex-1 h-8 sm:h-10 text-xs sm:text-sm"
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary h-8 sm:h-10 text-xs sm:text-sm"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                  {reminderId ? "Updating..." : "Creating..."}
                </>
              ) : (
                reminderId ? "Update Reminder" : "Create Reminder"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
