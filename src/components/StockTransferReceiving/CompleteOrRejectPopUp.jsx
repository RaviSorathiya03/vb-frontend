import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function CompleteOrRejectPopUp({ 
  isOpen, 
  onClose, 
  onComplete, 
  onReject,
  type = "complete", // "complete" or "reject"
  isLoading = false
}) {
  const [remarks, setRemarks] = useState("")

  const handleSubmit = () => {
    if (type === "reject" && !remarks.trim()) {
      return
    }
    
    if (type === "reject") {
      onReject(remarks)
    } else {
      onComplete()
    }
    setRemarks("")
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {type === "complete" ? "Complete Stock Transfer" : "Reject Stock Transfer"}
          </DialogTitle>
          <DialogDescription>
            {type === "complete" 
              ? "Are you sure you want to complete this stock transfer?"
              : "Please provide a reason for rejecting this stock transfer."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2 py-4">
          {type === "reject" && (
            <div className="grid gap-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter reason for rejection"
                className="min-h-[100px]"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            variant={type === "complete" ? "default" : "destructive"}
            onClick={handleSubmit}
            disabled={type === "reject" && !remarks.trim() || isLoading}
            className="text-white"
          >
            {isLoading ? "Processing..." : type === "complete" ? "Complete" : "Reject"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
