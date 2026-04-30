import { clientList } from "@/services/api";
import {
  User,
  Phone,
  Tag,
  Wallet,
  Home,
  Package,
  Box,
  Users,
  FileText,
  Wallet2,
  BarChart3,
  Settings,
  Bell,
  Plus,
  File,
  Truck,
  TruckIcon,
  UserPlus,
  FilePlus,
  PackagePlus,
  BellPlus,
  Search,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { useState, useMemo, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useHasPermission } from "@/context/PermissionsContext";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function StoreSpotlight({ storeId, open, setOpen }) {
  const [searchValue, setSearchValue] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const hasReadPermission = useHasPermission(storeId, "party.read");
  const itemRefs = useRef([]);

  const debouncedSearch = useDebounce(searchValue, 500);

  // Focus input when dialog opens
  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
      setSelectedIndex(-1);
    }
  }, [open]);

  // Fetch clients with debounced search filter
  const { data: allClients = [] } = useQuery({
    queryKey: ["clients", storeId, debouncedSearch],
    queryFn: () =>
      clientList(storeId, {
        limit: 100,
        search: debouncedSearch,
      }),
    enabled:
      !!storeId && !!localStorage.getItem("token") && !!hasReadPermission,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const navigationItems = useMemo(
    () => [
      {
        name: "Dashboard",
        path: `/stores/${storeId}/dashboard`,
        icon: Home,
        group: "Main",
      },
      {
        name: "Day Book",
        path: `/stores/${storeId}/accounts/day-book`,
        icon: BarChart3,
        group: "Finance",
      },
      {
        name: "Products",
        path: `/stores/${storeId}/products`,
        icon: Package,
        group: "Inventory",
      },
      {
        name: "Raw Products",
        path: `/stores/${storeId}/raw-products`,
        icon: Package,
        group: "Inventory",
      },
      {
        name: "Inventory",
        path: `/stores/${storeId}/inventory`,
        icon: Box,
        group: "Inventory",
      },
      {
        name: "Clients",
        path: `/stores/${storeId}/clients`,
        icon: Users,
        group: "Customers",
      },
      {
        name: "Store List",
        path: `/stores/${storeId}/storesList`,
        icon: Users,
        group: "Customers",
      },
      {
        name: "Sale Bills",
        path: `/stores/${storeId}/bills/sale`,
        icon: File,
        group: "Sales",
      },
      {
        name: "Purchase Bills",
        path: `/stores/${storeId}/bills/purchase`,
        icon: File,
        group: "Sales",
      },
      {
        name: "Sale Return Bills",
        path: `/stores/${storeId}/bills/sale_return`,
        icon: File,
        group: "Sales",
      },
      {
        name: "Purchase Return Bills",
        path: `/stores/${storeId}/bills/purchase_return`,
        icon: File,
        group: "Sales",
      },
      {
        name: "Create Sales",
        path: `/stores/${storeId}/bills/Generate_sale`,
        icon: FilePlus,
        group: "Generate Bills",
      },
      {
        name: " Create Sales Return",
        path: `/stores/${storeId}/bills/Generate_sale_return`,
        icon: FilePlus,
        group: "Generate Bills",
      },
      {
        name: "Create Purchase",
        path: `/stores/${storeId}/bills/Generate_purchase`,
        icon: FilePlus,
        group: "Generate Bills",
      },
      {
        name: "Create Purchase Return",
        path: `/stores/${storeId}/bills/Generate_purchase_return`,
        icon: FilePlus,
        group: "Generate Bills",
      },
      {
        name: "Stock Transfer",
        path: `/stores/${storeId}/stock-transfer`,
        icon: Truck,
        group: "Stock Transfer",
      },
      {
        name: "Stock Receiving",
        path: `/stores/${storeId}/stock-receiving`,
        icon: TruckIcon,
        group: "Stock Transfer",
      },
      {
        name: "Create Stock Transfer",
        path: `/stores/${storeId}/stock-transfer/create`,
        icon: TruckIcon,
        group: "Stock Transfer",
      },
      {
        name: "Create Stock Receiving",
        path: `/stores/${storeId}/stock-receiving/request`,
        icon: TruckIcon,
        group: "Stock Transfer",
      },
      {
        name: "Accounts",
        path: `/stores/${storeId}/accounts`,
        icon: Wallet2,
        group: "Finance",
      },
      {
        name: "All Transactions",
        path: `/stores/${storeId}/accounts/all-transactions`,
        icon: BarChart3,
        group: "Finance",
      },
      {
        name: "Expenses",
        path: `/stores/${storeId}/expenses`,
        icon: BarChart3,
        group: "Finance",
      },
      {
        name: "Settings",
        path: `/stores/${storeId}/settings`,
        icon: Settings,
        group: "General",
      },
      {
        name: "Notes",
        path: `/stores/${storeId}/notes`,
        icon: FileText,
        group: "General",
      },
      {
        name: "Reminders",
        path: `/stores/${storeId}/reminders`,
        icon: Bell,
        group: "General",
      },
      {
        name: "Add Clients",
        path: `/stores/${storeId}/clients?openModal=true`,
        icon: UserPlus,
        group: "Add",
      },
      {
        name: "Add Notes",
        path: `/stores/${storeId}/notes?openModal=true`,
        icon: FilePlus,
        group: "Add",
      },
      {
        name: "Add Products",
        path: `/stores/${storeId}/products?openModal=true`,
        icon: PackagePlus,
        group: "Add",
      },
      {
        name: "Add Expenses",
        path: `/stores/${storeId}/expenses?openModal=true`,
        icon: Plus,
        group: "Add",
      },
      {
        name: "Add Accounts",
        path: `/stores/${storeId}/accounts?openModal=true`,
        icon: FilePlus,
        group: "Add",
      },
      {
        name: "Add Reminders",
        path: `/stores/${storeId}/reminders?openModal=true`,
        icon: BellPlus,
        group: "Add",
      },
      {
        name: "Add Raw Products",
        path: `/stores/${storeId}/raw-products?openModal=true`,
        icon: PackagePlus,
        group: "Add",
      },
    ],
    [storeId]
  );

  // Filter clients based on API result
  const clientItems = allClients.map((client) => ({
    name: client.name,
    path: `/stores/${storeId}/clients/${client.id}`,
    icon: "user",
    group: "Clients",
    phoneNumber: client.phone_number || "No phone",
    discount: client.discount || 0,
    balance: client.balance || 0,
    active: client.active,
  }));

  // Filter navigation items based on searchValue (not debounced)
  const filteredNavigationItems = useMemo(() => {
    if (!searchValue) return navigationItems;
    const searchLower = searchValue.toLowerCase();
    return navigationItems.filter((item) =>
      item.name.toLowerCase().includes(searchLower)
    );
  }, [navigationItems, searchValue]);

  // Combine filtered navigation items with client items
  const allNavigationItems = useMemo(() => {
    return [...filteredNavigationItems, ...clientItems];
  }, [filteredNavigationItems, clientItems]);

  // Group navigation items by category
  const groupedItems = useMemo(() => {
    return allNavigationItems.reduce((acc, item) => {
      if (!acc[item.group]) {
        acc[item.group] = [];
      }
      acc[item.group].push(item);
      return acc;
    }, {});
  }, [allNavigationItems]);

  // Flatten items for keyboard navigation
  const flattenedItems = useMemo(() => {
    return Object.values(groupedItems).flat();
  }, [groupedItems]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => {
          if (prev <= 0) return flattenedItems.length - 1;
          return prev - 1;
        });
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => {
          if (prev >= flattenedItems.length - 1) return 0;
          return prev + 1;
        });
      } else if (e.key === "Enter" && selectedIndex >= 0) {
        e.preventDefault();
        const item = flattenedItems[selectedIndex];
        if (item) {
          handleSelect(item.path);
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, selectedIndex, flattenedItems, setOpen]);

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && itemRefs.current[selectedIndex]) {
      itemRefs.current[selectedIndex].scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const handleSelect = (path) => {
    navigate(path);
    setSearchValue("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[600px] p-0 gap-0">
        <div className="flex items-center border-b px-3 py-2 ">
          <Search className="h-4 w-4 text-muted-foreground mr-2" />
          <Input
            ref={inputRef}
            placeholder="Type a command or search..."
            value={searchValue}
            onChange={(e) => {
              setSelectedIndex(0);
              setSearchValue(e.target.value);
            }}
            className="border-0 focus-visible:ring-0 bg-transparent"
          />
        </div>
        <ScrollArea className="h-[400px]">
          {Object.entries(groupedItems).map(([group, items]) => (
            <div key={group} className="py-2">
              <div className="px-3 py-1.5 text-sm font-medium text-muted-foreground">
                {group}
              </div>
              {items.map((item) => {
                const itemIndex = flattenedItems.findIndex(
                  (i) => i.path === item.path
                );
                return (
                  <button
                    key={item.path}
                    ref={(el) => (itemRefs.current[itemIndex] = el)}
                    data-path={item.path}
                    onClick={() => handleSelect(item.path)}
                    className={cn(
                      "w-full px-3 py-2 text-sm flex items-center hover:bg-muted/50",
                      item.active === false && "opacity-60",
                      selectedIndex === itemIndex && "bg-muted/90"
                    )}
                  >
                    {group === "Clients" ? (
                      <div className="flex flex-col w-full">
                        <div className="flex items-center">
                          <User
                            className={cn(
                              "h-3.5 w-3.5 mr-2",
                              item.active === false
                                ? "text-gray-400"
                                : "text-black"
                            )}
                          />
                          <span className="font-medium">{item.name}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-black mt-1 ml-6">
                          <div className="flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            <span>{item.phoneNumber}</span>
                          </div>
                          <div className="flex items-center mx-2">
                            <Tag className="h-3 w-3 mr-1" />
                            <span>{item.discount}% off</span>
                          </div>
                          <div className="flex items-center">
                            <Wallet className="h-3 w-3 mr-1" />
                            <span
                              className={item.balance < 0 ? "text-red-500" : ""}
                            >
                              {formatCurrency(item.balance)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="mr-2 flex h-4 w-4 items-center justify-center">
                          <item.icon className="h-3 w-3" />
                        </div>
                        {item.name}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
          {Object.keys(groupedItems).length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No results found.
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
