import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postAttendance } from "@/services/api";
import { toast } from "react-hot-toast";
import { DatePicker } from "../ui/date-picker";

export default function AddAttendance({
  open,
  onOpenChange,
  employeeId,
  dailySalary,
}) {
  const queryClient = useQueryClient();
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [dayCount, setDayCount] = useState("1");
  const [daySalary, setDaySalary] = useState(dailySalary?.toString() || "");
  const [remark, setRemark] = useState("");

  // Add attendance mutation
  const addAttendanceMutation = useMutation({
    mutationFn: (data) => postAttendance(employeeId, data),
    onSuccess: () => {
      toast.success("Attendance added successfully");
      onOpenChange(false);
      resetForm();
      queryClient.invalidateQueries({
        queryKey: ["employee-attendance", employeeId],
      });
      queryClient.invalidateQueries({ queryKey: ["employee", employeeId] });
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to add attendance");
    },
  });

  const resetForm = () => {
    setAttendanceDate(new Date().toISOString().split("T")[0]);
    setDayCount("1");
    setDaySalary(dailySalary?.toString() || "");
    setRemark("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addAttendanceMutation.mutate({
      date: attendanceDate,
      day_count: Number(dayCount),
      day_salary: Number(daySalary) * Number(dayCount),
      remark: remark || null,
    });
  };

  // Handler for marking as holiday
  const handleHoliday = () => {
    addAttendanceMutation.mutate({
      date: attendanceDate,
      day_count: 1,
      day_salary: Number(daySalary) || Number(dailySalary) || 0,
      remark: "Holiday",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Attendance</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="space-y-2">
            <Label htmlFor="date">
              Date <span className="text-red-500">*</span>
            </Label>
            <DatePicker date={attendanceDate} setDate={setAttendanceDate} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dayCount">
              Day Count <span className="text-red-500">*</span>
            </Label>
            <Select value={dayCount} onValueChange={setDayCount}>
              <SelectTrigger>
                <SelectValue placeholder="Select day count" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Full Day (1)</SelectItem>
                <SelectItem value="0.5">Half Day (0.5)</SelectItem>
                <SelectItem value="0">Absent (0)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="daySalary">
              Day Salary <span className="text-red-500">*</span>
            </Label>
            <Input
              id="daySalary"
              type="number"
              min="0"
              value={Number(daySalary) * Number(dayCount)}
              onChange={(e) => setDaySalary(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="remark">Remark (Optional)</Label>
            <Input
              id="remark"
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              maxLength={1000}
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                resetForm();
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={addAttendanceMutation.isPending}
            >
              {addAttendanceMutation.isPending ? "Adding..." : "Add Attendance"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1 bg-green-600 text-white hover:bg-green-500 hover:text-white"
              onClick={handleHoliday}
              disabled={addAttendanceMutation.isPending}
            >
              {addAttendanceMutation.isPending
                ? "Marking..."
                : "Mark as Holiday"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
