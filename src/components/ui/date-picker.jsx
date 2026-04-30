"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export function DatePicker({ date, setDate }) {
  const [open, setOpen] = React.useState(false)

  const handleDateSelect = (selectedDate) => {
    if (selectedDate) {
      console.log("selectedDate", selectedDate)
      setDate(selectedDate)
      setOpen(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
          aria-label="Select date"
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "PPP") : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0"
        align="start"
        style={{
          zIndex: 9999,
          position: "relative",
        }}>
        <div className="pointer-events-auto">
          <Calendar mode="single" selected={date} onSelect={handleDateSelect} initialFocus />
        </div>
      </PopoverContent>
    </Popover>
  )
}
