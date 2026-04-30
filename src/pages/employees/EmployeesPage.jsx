"use client";

import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Search, Phone, Plus, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import AddEmployeeModal from "@/components/modals/AddEmployeeModal";
import { useQuery } from "@tanstack/react-query";
import { getEmployeeList } from "@/services/api";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { useHasPermission } from "@/context/PermissionsContext";
import { NoPermission } from "@/components/ui/no-permission";

export default function EmployeesPage() {
  // const { employees } = useAppContext()
  const [searchTerm, setSearchTerm] = useState("");
  const { storeId } = useParams();
  const [queryParams, setQueryParams] = useSearchParams();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const isModalOpen = queryParams.get("openModal") === "true" ? true : false;
  const setIsModalOpen = (open) => {
    setQueryParams({ openModal: open });
  };
  const navigate = useNavigate();
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const hasReadPermission = useHasPermission(storeId, "employee.read");
  const hasCreatePermission = useHasPermission(storeId, "employee.create");
  const hasUpdatePermission = useHasPermission(storeId, "employee.update");

  // Add keyboard shortcut
  useKeyboardShortcut({
    shortcuts: [
      { key: "ctrl+a", action: () => setIsModalOpen(true) },
      { key: "meta+a", action: () => setIsModalOpen(true) },
    ],
    enabled: true,
  });

  useSearchShortcut({
    selector: 'input[placeholder*="Search by name, phone or job title"]',
    shortcut: "/",
    enabled: true,
  });

  const { data: employees, isLoading } = useQuery({
    queryKey: ["employees", storeId],
    queryFn: () => getEmployeeList(storeId),
    enabled: hasReadPermission,
  });

  const filteredEmployees =
    employees?.filter(
      (employee) =>
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.phone_number.includes(searchTerm) ||
        employee.job_title?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  useEffect(() => {
    if (filteredEmployees.length > 0) {
      setSelectedIndex(0);
    }
  }, [filteredEmployees]);

  const { selectedIndex: keyboardIndex } = useKeyboardNavigation({
    selector: ".employee-row",
    onNavigate: (element) => {
      const employeeId = element.dataset.employeeId;
      if (employeeId) {
        navigate(employeeId);
      }
    },
    enabled: !isModalOpen && filteredEmployees.length > 0,
    initialIndex: selectedIndex,
    onIndexChange: (index) => {
      setSelectedIndex(index);
    },
  });

  console.log(hasCreatePermission);

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="You don't have permission to view employees"
        description="Please contact your administrator to get access"
      />
    );
  }

  if (isLoading) {
    return (
      <div>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h1 className="text-2xl font-bold">Employees</h1>
          {hasCreatePermission && (
            <Button className="gap-2" onClick={() => setIsModalOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>
                <u>A</u>dd Employee
              </span>
            </Button>
          )}
          <AddEmployeeModal open={isModalOpen} onOpenChange={setIsModalOpen} />
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Job Title</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Opening Balance</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[1, 2, 3].map((i) => (
                <TableRow key={i}>
                  <TableCell className="h-12 animate-pulse bg-muted/50" />
                  <TableCell className="h-12 animate-pulse bg-muted/50" />
                  <TableCell className="h-12 animate-pulse bg-muted/50" />
                  <TableCell className="h-12 animate-pulse bg-muted/50" />
                  <TableCell className="h-12 animate-pulse bg-muted/50" />
                  <TableCell className="h-12 animate-pulse bg-muted/50" />
                  <TableCell className="h-12 animate-pulse bg-muted/50" />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-2">
        <h1 className="text-2xl font-bold">Employees</h1>
        {hasCreatePermission && (
          <Button
            size="sm"
            className="gap-2"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus className="h-5 w-5" />
            <span className="text-xs">
              <u>A</u>dd Employee
            </span>
          </Button>
        )}
        <AddEmployeeModal
          open={isModalOpen}
          onOpenChange={(open) => {
            setIsModalOpen(open);
            if (!open) setSelectedEmployee(null);
          }}
          employee={selectedEmployee}
        />
      </div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center pb-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone or job title... (press / to focus)"
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setSearchTerm("")}
          disabled={searchTerm === ""}
          className="h-9 whitespace-nowrap w-full md:w-auto"
        >
          Clear Filters
        </Button>
      </div>

      <div className="rounded-md border overflow-y-auto h-[calc(100vh-115px)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Job Title</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Opening Balance</TableHead>
              <TableHead>Balance</TableHead>
                {hasUpdatePermission && (
                <TableHead className="text-right">Actions</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <p className="text-lg font-medium">No employees found</p>
                    <p className="text-sm">
                      Try adjusting your search or add a new employee
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {filteredEmployees?.map((employee, index) => (
              <TableRow
                key={employee.id}
                onClick={() => navigate(`${employee.id}`)}
                className={`cursor-pointer hover:bg-blue-200 hover:border-blue-200 employee-row ${
                  index === keyboardIndex ? "bg-muted" : ""
                }`}
                data-employee-id={employee.id}
              >
                <TableCell>
                  <div className="font-medium">{employee.name}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {employee.job_title || "Not Assigned"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div
                    className="flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <Phone className="h-4 w-4" />
                    <a
                      href={`tel:${employee.phone_number}`}
                      className="text-sm text-muted-foreground"
                    >
                      {employee.phone_number}
                    </a>
                  </div>
                </TableCell>
                <TableCell>{employee.address || "Not Provided"}</TableCell>
                <TableCell>₹{employee.opening_balance}</TableCell>
                <TableCell>₹{employee.balance}</TableCell>
                {hasUpdatePermission && (
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsModalOpen(true);
                        setSelectedEmployee(employee);
                      }}
                    >
                      <Edit className="h-4 w-4" /> Edit
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
