"use client";

import {
  Phone,
  MapPin,
  Wallet,
  Star,
  DollarSign,
  Calendar,
} from "lucide-react";

export default function ClientOverview({ client }) {
  return (
    <div className="rounded-lg border shadow-sm bg-background border-gray">
      <div className="p-4 space-y-4">
        {/* Row 1: Name */}
        <div className="font-medium text-2xl">{client?.name}</div>

        {/* Row 2: Three columns of info */}
        <div className="grid grid-cols-3 gap-x-6 gap-y-3">
          {/* Column 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 dark:bg-blue-900 p-1.5 rounded-full">
                <Phone className="h-3.5 w-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-muted-foreground">Mobile</div>
                <div className="font-medium text-sm">
                  {client?.phone_number || "Not provided"}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  {client?.numbers && client.numbers.length > 0 && client.numbers.map((n) => (
                    <span
                      key={n.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                    >
                      <Phone className="h-2.5 w-2.5" />
                      {n.name && <span className="font-medium">{n.name}:</span>}
                      {n.number}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {client?.address && (
              <div className="flex items-start gap-3">
                <div className="bg-blue-100 dark:bg-blue-900 p-1.5 rounded-full mt-0.5">
                  <MapPin className="h-3.5 w-3.5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Address</div>
                  <div className="font-medium text-sm">{client?.address}</div>
                </div>
              </div>
            )}
          </div>

          {/* Column 2 */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Wallet className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-xs text-muted-foreground">Opening Balance</div>
                <div
                  className={`font-medium text-sm ${client.opening_balance < 0
                    ? "text-red-500"
                    : "text-green-600"
                    }`}
                >
                  {client?.opening_balance.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-blue-100 dark:bg-blue-900 p-1.5 rounded-full">
                <Star className="h-3.5 w-3.5" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Priority</div>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${client.priority_type === "a"
                    ? "bg-red-100 text-red-700"
                    : client.priority_type === "b"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-700"
                    }`}
                >
                  {client.priority_type === "a"
                    ? "A - High"
                    : client.priority_type === "b"
                      ? "B - Medium"
                      : "C - Low"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-lg font-medium text-muted-foreground w-4 text-center">%</span>
              <div>
                <div className="text-xs text-muted-foreground">Discount</div>
                <div className="font-medium text-sm">{client.discount}%</div>
              </div>
            </div>
          </div>

          {/* Column 3 */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Wallet className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-xs text-muted-foreground">Current Balance</div>
                <div
                  className={`font-medium text-sm ${client.balance < 0 ? "text-red-500" : "text-green-600"
                    }`}
                >
                  {client.balance.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-blue-100 dark:bg-blue-900 p-1.5 rounded-full">
                <Calendar className="h-3.5 w-3.5" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Due Days</div>
                <div className="font-medium text-sm">
                  {client.due_days || 0} days
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-blue-100 dark:bg-blue-900 p-1.5 rounded-full">
                <DollarSign className="h-3.5 w-3.5" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Due Limit</div>
                <div className="font-medium text-sm">
                  ₹
                  {(client.due_limit || 0).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
