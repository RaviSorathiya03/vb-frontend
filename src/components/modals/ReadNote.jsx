import React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useQuery } from "@tanstack/react-query"
import { noteById } from "@/services/api"
import { Loader2 } from "lucide-react"

export default function ReadNote({ open, onOpenChange, noteId, isLoading: parentLoading }) {
  const { data: note, isLoading: isNoteLoading } = useQuery({
    queryKey: ["note", noteId],
    queryFn: () => noteId ? noteById(noteId) : null,
    enabled: !!noteId && open,
  })

  const isLoading = parentLoading || isNoteLoading

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Note Details</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : note ? (
          <div className="space-y-4 py-2">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Title</div>
              <div className="text-lg font-semibold">{note.title}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Content</div>
              <div className="whitespace-pre-line">{note.content}</div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </DialogFooter>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
