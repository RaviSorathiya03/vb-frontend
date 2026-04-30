"use client";

import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { getEmployeeById } from "@/services/api";
import AddEmployeeModal from "@/components/modals/AddEmployeeModal";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import PersonalInformation from "@/components/employee/PersonalInformation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import AccountSalary from "@/components/employee/AccountSalary";
import Attendance from "@/components/employee/Attendance";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";

export default function EmployeeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { storeId } = useParams();

  const hasReadPermission = useHasPermission(storeId, "employee.read");
  const hasUpdatePermission = useHasPermission(storeId, "employee.update");

  const { data: employee, isLoading } = useQuery({
    queryKey: ["employee", id],
    queryFn: () => getEmployeeById(id),
    enabled: !!id && hasReadPermission,
  });

  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+e",
        action: () => setIsEditModalOpen(true),
      },
      {
        key: "meta+e",
        action: () => setIsEditModalOpen(true),
      },
      {
        key: "backspace",
        action: () => navigate(-1),
      },
    ],
    enabled: true,
  });
  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Employee Details"
        description="You don't have permission to view this employee details"
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Loading...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Employee not found</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-2">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">{employee.name}</h1>
          <Badge variant="outline" className="text-xs bg-muted-100">
            {employee.job_title || "Not Assigned"}
          </Badge>
        </div>
        {hasUpdatePermission && (
          <>
            <div>
              <Button
                size="sm"
                className="gap-2"
                onClick={() => setIsEditModalOpen(true)}
              >
                <Edit className="h-4 w-4" />
                <span className="text-xs">
                  <u>E</u>dit
                </span>
              </Button>
            </div>
            <AddEmployeeModal
              employee={employee}
              open={isEditModalOpen}
              onOpenChange={setIsEditModalOpen}
            />
          </>
        )}
      </div>

      <PersonalInformation employee={employee} />
      <Tabs defaultValue="attendance">
        <TabsList>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="salary">Attendance Salary</TabsTrigger>
        </TabsList>
        <TabsContent value="attendance">
          <Attendance employeeId={id} dailySalary={employee.daily_salary} />
        </TabsContent>
        <TabsContent value="salary">
          <AccountSalary employeeId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
