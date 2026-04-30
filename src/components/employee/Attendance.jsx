import { useState, useRef, useEffect } from "react";
import { Plus, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import AddAttendance from "@/components/modals/AddAttendace";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { getEmployeeAttendance, deleteAttendance } from "@/services/api";
import { toast } from "react-hot-toast";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useParams } from "react-router-dom";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";

export default function Attendance({ employeeId, dailySalary }) {
  const { companyId } = useParams();
  const [isAddingAttendance, setIsAddingAttendance] = useState(false);
  const [dateRange, setDateRange] = useState({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    isOpen: false,
    date: null,
  });
  const queryClient = useQueryClient();
  const limit = 10;
  const loadMoreRef = useRef(null);

  // Infinite attendance query
  const {
    data: attendancePages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: refetchAttendance,
  } = useInfiniteQuery({
    queryKey: ["employee-attendance", employeeId, dateRange, limit],
    queryFn: ({ pageParam = 0 }) =>
      getEmployeeAttendance(employeeId, {
        from: format(dateRange.from, "yyyy-MM-dd"),
        to: format(dateRange.to, "yyyy-MM-dd"),
        limit,
        offset: pageParam,
      }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === limit ? allPages.flat().length : undefined,
    enabled: !!employeeId,
  });

  useKeyboardShortcut({
    shortcuts: [
      { key: "ctrl+a", action: () => setIsAddingAttendance(true) },
      { key: "meta+a", action: () => setIsAddingAttendance(true) },
    ],
    enabled: true,
  });

  // Delete attendance mutation
  const deleteAttendanceMutation = useMutation({
    mutationFn: (data) => deleteAttendance(employeeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employee-attendance"] });
      queryClient.invalidateQueries({ queryKey: ["employee", employeeId] });
      queryClient.invalidateQueries({
        queryKey: ["attendance"],
      });
      refetchAttendance();
      toast.success("Attendance deleted successfully");
      setDeleteConfirmation({ isOpen: false, date: null });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete attendance");
    },
  });

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    const observer = new window.IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage();
        }
      },
      { threshold: 1 }
    );
    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }
    return () => {
      if (loadMoreRef.current) observer.unobserve(loadMoreRef.current);
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Flatten all attendance records
  const attendanceList = attendancePages?.pages?.flat() || [];

  const handleDeleteClick = (date) => {
    setDeleteConfirmation({
      isOpen: true,
      date,
    });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmation.date) {
      deleteAttendanceMutation.mutate({ date: deleteConfirmation.date });
    }
  };

  return (
    <div className="flex flex-col gap-2 border rounded-md p-2 bg-white mb-2 shadow-md">
      <div className="flex flex-row items-center justify-between">
        <div>Attendance</div>
        <div className="flex items-center gap-4">
          <DateRangePicker value={dateRange} onChange={setDateRange} />
          <Button
            size="sm"
            onClick={() => setIsAddingAttendance(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            <span>
              <u>A</u>dd Attendance
            </span>
          </Button>
        </div>
      </div>
      <div>
        <div className="border rounded-md h-[calc(100vh-320px)] overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Day Count</TableHead>
                <TableHead>Salary</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendanceList.length > 0 ? (
                attendanceList.map((record) => (
                  <TableRow key={record.id} className="hover:bg-blue-200 hover:border-blue-200">
                    <TableCell>
                      {format(new Date(record.date), "dd/MM/yyyy")}
                    </TableCell>
                    <TableCell
                      className={`${
                        record.day_count > 0 ? "text-green-600" : "text-red-600"
                      } `}
                    >
                      {record.day_count}
                    </TableCell>
                    <TableCell
                      className={`${
                        record.day_count > 0 ? "" : "text-red-600"
                      } `}
                    >
                      ₹{record.day_salary}
                      <span>
                        {record.remark === "Holiday" ? (
                          <span className="text-green-600"> ( Holiday )</span>
                        ) : null}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        className="text-red-600 hover:text-red-600"
                        size="icon"
                        onClick={() => handleDeleteClick(record.date)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <p className="text-lg font-medium">
                        No attendance records found
                      </p>
                      <p className="text-sm">
                        Try adjusting your date range or add new attendance
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {isFetchingNextPage && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    Loading more...
                  </TableCell>
                </TableRow>
              )}
              <TableRow ref={loadMoreRef} />
            </TableBody>
          </Table>
        </div>
      </div>

      <AddAttendance
        open={isAddingAttendance}
        onOpenChange={setIsAddingAttendance}
        employeeId={employeeId}
        dailySalary={dailySalary}
      />

      <ConfirmationDialog
        open={deleteConfirmation.isOpen}
        onOpenChange={(isOpen) =>
          setDeleteConfirmation((prev) => ({ ...prev, isOpen }))
        }
        onConfirm={handleConfirmDelete}
        title="Delete Attendance"
        description={`Are you sure you want to delete the attendance record for ${format(
          new Date(deleteConfirmation.date),
          "dd/MM/yyyy"
        )}? This action cannot be undone.`}
        confirmVariant="destructive"
      />
    </div>
  );
}
