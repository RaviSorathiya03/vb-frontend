import { Building2, Phone, MapPin, Calendar, Wallet } from "lucide-react";

export default function PersonalInformation({ employee }) {
  return (
    <div className="flex flex-col gap-2 border rounded-md p-2 bg-white mb-2 shadow-md">
      <div className="text-lg font-bold">Personal Information</div>
      <div className="flex justify-between items-start gap-2 p-2">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span>Job Title: {employee.job_title || "Not Assigned"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span>Mobile: {employee.phone_number}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
            <span>Address: {employee.address || "Not Provided"}</span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>Daily Salary: ₹{employee.daily_salary}</span>
          </div>
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-muted-foreground" />
            <span>Opening Balance : ₹{employee.opening_balance}</span>
          </div>
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-muted-foreground" />
            <span>Balance : ₹{employee.balance}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
