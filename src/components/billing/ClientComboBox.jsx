"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { clientList } from "@/services/api";
import { useDebounce } from "@/hooks/useDebounce";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { User, X, Loader2, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { DatePicker } from "../ui/date-picker";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function ClientComboBox({
  selectedClient,
  setSelectedClient,
  register,
  setValue,
  watch,
  errors,
  storeId,
  invoiceType,
}) {
  const [clientSearchTerm, setClientSearchTerm] = useState("");
  const [open, setOpen] = useState(false);

  const debouncedClientSearch = useDebounce(clientSearchTerm, 500);

  const { data: clients = [], isLoading: isLoadingClients } = useQuery({
    queryKey: ["clients", storeId, "search", debouncedClientSearch],
    queryFn: () =>
      clientList(storeId, { search: debouncedClientSearch, limit: 10 }),
    enabled: !!storeId && (debouncedClientSearch.length > 1 || open),
  });

  useEffect(() => {
    if (selectedClient) {
      setClientSearchTerm(selectedClient.name);
      setValue("clientName", selectedClient.name);
      setValue("clientPhone", selectedClient.phone_number || "");
      setValue("date", new Date());
      setValue("discount", selectedClient.discount || 0);
    }
  }, [selectedClient, setValue]);

  const handleSelectClient = (client) => {
    setSelectedClient(client);
    setClientSearchTerm(client.name);
    setOpen(false);
    setValue("clientName", client.name);
    setValue("clientPhone", client.phone_number || "");
    setValue("date", new Date());
    setValue("discount", client.discount || 0);
  };

  const clearSelectedClient = () => {
    setSelectedClient(null);
    setClientSearchTerm("");
    setValue("clientName", "");
    setValue("clientPhone", "");
    setValue("date", new Date());
    setValue("discount", 0);
  };

  return (
    <div className="border-b pb-2 mb-3">
      <div className="w-full gap-2">
        <div className="col-span-12 md:col-span-6 w-full">
          <div className="flex flex-col gap-2 w-full mt-2">
            {/* Row 1: Client ComboBox (left), Bill Type (right) */}
            <div className="flex flex-row justify-between items-center w-full gap-2">
              {/* Client ComboBox */}
              <div className="flex-1 min-w-[220px] max-w-[350px] relative">
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="w-full justify-between"
                    >
                      {selectedClient ? (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span className="truncate">
                            {selectedClient.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">
                          Search client...
                        </span>
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command>
                      <CommandInput
                        placeholder="Search clients..."
                        value={clientSearchTerm}
                        onValueChange={setClientSearchTerm}
                      />
                      <CommandList>
                        <CommandEmpty>
                          {isLoadingClients ? (
                            <div className="flex items-center justify-center p-2">
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              <span>Searching...</span>
                            </div>
                          ) : (
                            "No clients found"
                          )}
                        </CommandEmpty>
                        <CommandGroup>
                          {clients.map((client) => (
                            <CommandItem
                              key={client.id}
                              value={client.name}
                              onSelect={() => handleSelectClient(client)}
                            >
                              <div className="flex items-center justify-between w-full">
                                <div className="flex items-center">
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      selectedClient?.id === client.id
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  <User className="h-3 w-3 mr-2 text-muted-foreground" />
                                  <span>{client.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-muted-foreground">
                                    {client.phone_number || "No phone"}
                                  </span>
                                  <Badge
                                    variant={
                                      client.balance < 0
                                        ? "destructive"
                                        : "outline"
                                    }
                                    className="text-xs"
                                  >
                                    {formatCurrency(client.balance || 0)}
                                  </Badge>
                                </div>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                {selectedClient && (
                  <button
                    type="button"
                    className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground"
                    onClick={clearSelectedClient}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}

                <input
                  type="hidden"
                  {...register("clientName")}
                  value={selectedClient?.name || clientSearchTerm}
                />
                {errors.clientName && (
                  <p className="text-xs text-destructive mt-0.5">
                    {errors.clientName.message}
                  </p>
                )}
                {errors.clientPhone && (
                  <p className="text-xs text-destructive mt-0.5">
                    {errors.clientPhone.message}
                  </p>
                )}
              </div>

              {/* Bill Type */}
              <div className="flex items-center gap-2 min-w-[180px] justify-end">
                <span className="text-sm text-muted-foreground font-medium">
                  Bill Type:
                </span>
                <Input
                  type="text"
                  value={invoiceType}
                  readOnly
                  className="h-8 w-[100px] bg-muted-foreground/10"
                />
              </div>
            </div>

            {/* Row 2: Phone, Balance, Discount (left), Date (right) */}
            {selectedClient && (
              <div className="flex flex-row justify-between items-center w-full gap-2">
                {/* Left: Phone, Balance, Discount */}
                <div className="flex flex-row flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground font-medium">
                      Phone:
                    </span>
                    <span className="font-mono text-base px-2 py-1 rounded bg-slate-100 border border-slate-200">
                      {selectedClient?.phone_number || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground font-medium">
                      Balance:
                    </span>
                    <Badge
                      variant={
                        selectedClient?.balance < 0 ? "destructive" : "outline"
                      }
                      className="text-xs"
                    >
                      {formatCurrency(selectedClient?.balance || 0)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground font-medium">
                      Discount:
                    </span>
                    <Badge variant="secondary">
                      {selectedClient.discount
                        ? `${selectedClient.discount}%`
                        : "0%"}
                    </Badge>
                  </div>
                </div>
                {/* Right: Date */}
                <div className="flex items-center gap-2 min-w-[180px] justify-end">
                  <span className="text-sm text-muted-foreground font-medium">
                    Date:
                  </span>
                  <DatePicker
                    date={watch("date")}
                    setDate={(date) => setValue("date", date)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
