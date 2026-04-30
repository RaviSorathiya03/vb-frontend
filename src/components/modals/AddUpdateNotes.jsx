"use client"

import React, { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"
import { createNote, updateNote } from "@/services/api"

const formSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(255, "Title must be less than 255 characters"),
  content: z.string().max(5000, "Content must be less than 5000 characters").optional(),
})

export default function AddUpdateNotes({ 
  open, 
  onOpenChange, 
  storeId,
  note = null,
  isLoading = false,
}) {
  const [isOpen, setIsOpen] = useState(open)
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: note?.title || "",
      content: note?.content || "",
    },
  })

  useEffect(() => {
    setIsOpen(open)
    if (note && !isLoading) {
      reset({
        title: note.title || "",
        content: note.content || "",
      });
    } else if (!note && !isLoading) {
      reset({
        title: "",
        content: "",
      });
    }
  }, [ note, isLoading, reset,open]);

  const handleOpenChange = (newOpen) => {
    setIsOpen(newOpen)
    onOpenChange(newOpen)
  }

  const mutation = useMutation({
    mutationFn: (data) => 
      note 
        ? updateNote(note.id, data)
        : createNote(storeId, data),
    onSuccess: () => {
      toast.success(note ? "Note updated successfully" : "Note created successfully")
      handleOpenChange(false)
      reset()
      queryClient.invalidateQueries({ queryKey: ["notes", storeId] })
    },
    onError: (error) => {
      toast.error(`Failed to ${note ? "update" : "create"} note: ${error.message}`)
    },
  })

  const onSubmit = (data) => {
    mutation.mutate(data)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {note ? "Update Note" : "Add New Note"}
          </DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <span className="text-muted-foreground">Loading note...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <Input
                {...register("title")}
                placeholder="Enter note title"
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Content</label>
              <Textarea
                {...register("content")}
                placeholder="Enter note content"
                className="min-h-[100px]"
              />
              {errors.content && (
                <p className="text-sm text-red-500">{errors.content.message}</p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Note</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
