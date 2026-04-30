"use client";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  deleteAttendance,
  getDailyAttendance,
  multipleAttendance,
  postAttendance,
} from "@/services/api";
import { toast } from "react-hot-toast";
import { DatePicker } from "@/components/ui/date-picker";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { format } from "date-fns";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";

export default function AttendancePage() {
  const { storeId } = useParams();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const hasReadPermission = useHasPermission(storeId, "employee.read");

  const [attendanceData, setAttendanceData] = useState({});
  const [selectAll, setSelectAll] = useState(false);
  const navigate = useNavigate();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    isOpen: false,
    employeeId: null,
    date: null,
  });

  // Fetch daily attendance
  const { data: dailyAttendance = [], isLoading: isLoadingAttendance } =
    useQuery({
      queryKey: ["attendance", storeId, selectedDate],
      queryFn: () => getDailyAttendance(storeId, selectedDate),
      enabled: !!storeId && !!selectedDate && hasReadPermission,
      onSuccess: (data) => {
        const initialData = {};
        data.forEach((employee) => {
          initialData[employee.id] = {
            count: employee.attendance?.day_count || 0,
            daily_charges: employee.daily_salary,
            remark: employee.attendance?.remark || "",
          };
        });
        setAttendanceData(initialData);
      },
    });

  const notMarkedEmployees = dailyAttendance.filter(
    (employee) => !employee.attendance
  );

  // Save attendance mutation
  const saveMutation = useMutation({
    mutationFn: (data) => multipleAttendance(data),
    onSuccess: () => {
      toast.success("Attendance saved successfully");
      queryClient.invalidateQueries({
        queryKey: ["attendance", storeId, selectedDate],
      });
      queryClient.invalidateQueries({ queryKey: ["employee-attendance"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to save attendance");
    },
  });

  const saveAttendanceMutationForOneEmployee = useMutation({
    mutationFn: (data) =>
      postAttendance(data.employee_id, {
        date: data.date,
        day_count: data.day_count,
        remark: data.remark,
        day_salary: data.day_salary,
      }),
    onSuccess: () => {
      toast.success("Attendance saved successfully");
      queryClient.invalidateQueries({
        queryKey: ["attendance", storeId, selectedDate],
      });
      queryClient.invalidateQueries({ queryKey: ["employee-attendance"] });
    },
  });

  const deleteAttendanceMutation = useMutation({
    mutationFn: (data) =>
      deleteAttendance(data.employee_id, { date: data.date }),
    onSuccess: () => {
      setDeleteConfirmation({ isOpen: false, date: null });
      queryClient.invalidateQueries({
        queryKey: ["attendance", storeId, selectedDate],
      });
      queryClient.invalidateQueries({ queryKey: ["employee-attendance"] });
      toast.success("Attendance deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete attendance");
    },
  });

  const handleMarkAllAbsent = () => {
    setAttendanceData((prev) => {
      const newData = { ...prev };
      Object.keys(newData).forEach((employeeId) => {
        newData[employeeId] = {
          ...newData[employeeId],
          count: 0,
        };
      });
      return newData;
    });
    setSelectAll(false);
    saveMutation.mutate({
      employee_ids: notMarkedEmployees.map((employee) => employee.id),
      date: selectedDate,
      day_count: 0,
      remark: "Absent",
    });
  };

  const handleMarkAllPresent = () => {
    setAttendanceData((prev) => {
      const newData = { ...prev };
      Object.keys(newData).forEach((employeeId) => {
        newData[employeeId] = {
          ...newData[employeeId],
          count: 1,
        };
      });
      return newData;
    });
    setSelectAll(true);

    saveMutation.mutate({
      employee_ids: notMarkedEmployees.map((employee) => employee.id),
      date: selectedDate,
      day_count: 1,
      remark: "Present",
    });
  };

  const handleMarkHoliday = () => {
    setAttendanceData((prev) => {
      const newData = { ...prev };
      Object.keys(newData).forEach((employeeId) => {
        newData[employeeId] = {
          ...newData[employeeId],
          count: 0,
        };
      });
      return newData;
    });
    setSelectAll(false);
    saveMutation.mutate({
      employee_ids: dailyAttendance.map((employee) => employee.id),
      date: selectedDate,
      day_count: 1,
      remark: "Holiday",
    });
  };

  const { selectedIndex: keyboardIndex } = useKeyboardNavigation({
    selector: ".attendance-row",
    onNavigate: (element) => {
      const employeeId = element.dataset.employeeId;
      if (employeeId) {
        navigate(`/companies/${storeId}/employees/${employeeId}`);
      }
    },
    enabled: dailyAttendance.length > 0,
    initialIndex: selectedIndex,
    onIndexChange: (index) => {
      setSelectedIndex(index);
    },
  });

  const handleDeleteClick = (employeeId, date) => {
    setDeleteConfirmation({
      isOpen: true,
      employeeId,
      date,
    });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmation.employeeId && deleteConfirmation.date) {
      deleteAttendanceMutation.mutate({
        employee_id: deleteConfirmation.employeeId,
        date: deleteConfirmation.date,
      });
    }
  };

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Attendance Management"
        description="You don't have permission to view this page"
      />
    );
  }

  if (isLoadingAttendance) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-2">
        <h1 className="text-2xl font-bold">Attendance Management</h1>
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center">
            <DatePicker
              date={selectedDate}
              className="w-auto"
              setDate={setSelectedDate}
            />
          </div>
          <Button
            onClick={handleMarkAllPresent}
            disabled={notMarkedEmployees.length === 0}
          >
            <CheckCircle2 className="mr-2 h-4 w-4" />
            Mark All Present
          </Button>
          <Button
            variant="outline"
            onClick={handleMarkAllAbsent}
            disabled={notMarkedEmployees.length === 0}
          >
            <XCircle className="mr-2 h-4 w-4 text-red-600" />
            Mark All Absent
          </Button>
          <Button
            variant="outline"
            onClick={handleMarkHoliday}
            disabled={notMarkedEmployees.length !== dailyAttendance.length}
          >
            <XCircle className="mr-2 h-4 w-4" />
            Mark Holiday
          </Button>
        </div>
      </div>

      <div className=" p-2">
        <div className="text-lg font-bold">Daily Attendance</div>
        <div className="text-sm text-gray-500">
          {" "}
          {dailyAttendance.find((employee) => employee.attendance?.remark)
            ?.attendance?.remark === "Holiday" ? (
            <>
              Remarks : <span className="text-green-600">Holiday</span>{" "}
            </>
          ) : (
            <>
              {" "}
              Remarks : <span className="text-blue-600">Normal Day</span>{" "}
            </>
          )}
        </div>
      </div>
      <div className="overflow-x-auto overflow-y-auto md:h-[calc(100vh-175px)] lg:h-[calc(100vh-135px)] bg-white rounded-md p-2">
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee Name</TableHead>
                <TableHead>Phone Number</TableHead>
                <TableHead>Daily Salary</TableHead>
                <TableHead>Attendance</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dailyAttendance.map((employee, index) => {
                return (
                  <TableRow
                    key={employee.id}
                    className={`cursor-pointer attendance-row hover:bg-blue-200 hover:border-blue-200 ${
                      keyboardIndex === index ? "bg-muted" : ""
                    }`}
                    data-employee-id={employee.id}
                  >
                    <TableCell
                      className="font-medium"
                      onClick={() => {
                        navigate(
                          `/companies/${storeId}/employees/${employee.id}`
                        );
                      }}
                    >
                      {employee.name}
                    </TableCell>
                    <TableCell
                      onClick={() => {
                        navigate(
                          `/companies/${storeId}/employees/${employee.id}`
                        );
                      }}
                    >
                      {employee.phone_number}
                    </TableCell>
                    <TableCell
                      onClick={() => {
                        navigate(
                          `/companies/${storeId}/employees/${employee.id}`
                        );
                      }}
                    >
                      ₹{employee.daily_salary}
                    </TableCell>
                    <TableCell>
                      {employee.attendance?.day_count > 0 ? (
                        <span className="text-sm text-green-600">
                          Marked({employee.attendance?.day_count})
                        </span>
                      ) : employee.attendance?.day_count === 0 ? (
                        <span className="text-sm text-red-600">Absent</span>
                      ) : (
                        <>
                          <Select
                            // value={attendanceData[employee.id]?.count?.toString() || "0"}
                            onValueChange={(value) => {
                              saveAttendanceMutationForOneEmployee.mutate({
                                employee_id: employee.id,
                                date: selectedDate,
                                day_count: value,
                                remark:
                                  value === "0"
                                    ? "Absent"
                                    : value === "0.5"
                                    ? "Half Day"
                                    : "Present",
                                day_salary: employee.daily_salary * value,
                              });
                            }}
                          >
                            <SelectTrigger className="w-[120px]">
                              Mark Attendance
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">Present</SelectItem>
                              <SelectItem value="0.5">Half Day</SelectItem>
                              <SelectItem value="0">Absent</SelectItem>
                            </SelectContent>
                          </Select>
                        </>
                      )}
                    </TableCell>
                    {employee.attendance?.day_count >= 0 ? (
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(employee.id, selectedDate);
                          }}
                        >
                          <Trash2 className="h-3 w-3 text-red-600" />
                        </Button>
                      </TableCell>
                    ) : (
                      <TableCell></TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        <div className="mt-2 flex justify-end">
          {/* <Button 
              onClick={handleSaveAttendance}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? "Saving..." : "Save Attendance"}
            </Button> */}
        </div>
      </div>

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
