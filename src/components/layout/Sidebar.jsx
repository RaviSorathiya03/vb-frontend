"use client";

import { useState, useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Store,
  Users,
  Package,
  Wallet,
  BarChart3,
  Box,
  Receipt,
  Settings,
  LogOut,
  Menu,
  Bell,
  Truck,
  FileTextIcon,
  Home,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShoppingCart,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sidebar as SidebarPrimitive,
  SidebarContent,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { useMutation, useQuery } from "@tanstack/react-query";
import { accountLogout, storeList } from "@/services/api";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useHasPermission } from "@/context/PermissionsContext";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";

const menuItems = [
  // {
  //   title: "Dashboard",
  //   icon: Home,
  //   href: "/dashboard",
  //   permission: "default.permission",
  // },
  {
    title: "Clients",
    icon: Users,
    href: "/clients",
    permission: "party.read",
  },
  {
    title: "Orders",
    icon: ShoppingCart,
    href: "/orders",
    permission: "transaction.read",
  },
  {
    title: "Suppliers",
    icon: Users,
    href: "/parties",
    permission: "party.read",
  },
  {
    title: "Stores (Client)",
    icon: Store,
    href: "/storesList",
    permission: "party.read",
  },
  {
    title: "Inventory",
    icon: Box,
    href: "/inventory",
    permission: "inventory.read",
  },
  {
    title: "Bills",
    icon: Receipt,
    href: "/bills",
    permission: "transaction.read",
    submenu: [
      {
        title: "Sale",
        href: "/bills/sale",
      },
      {
        title: "Sale Return",
        href: "/bills/sale_return",
      },
      {
        title: "Purchase",
        href: "/bills/purchase",
      },
      {
        title: "Purchase Return",
        href: "/bills/purchase_return",
      },
    ],
  },
  {
    title: "Stock Transfer",
    icon: Truck,
    href: "/stock-transfer",
    permission: "stockTransfer.read",
  },
  {
    title: "Stock Receiving",
    icon: Truck,
    href: "/stock-receiving",
    permission: "stockTransfer.read",
  },
  {
    title: "Expenses",
    icon: BarChart3,
    href: "/expenses",
    permission: "store.account",
  },
  {
    title: "Reminders",
    icon: Bell,
    href: "/reminders",
    permission: "reminder.read", // Assuming employee management is related to parties
  },
  {
    title: "Notes",
    icon: FileTextIcon,
    href: "/notes",
    permission: "note.read", // Assuming employee management is related to parties
  },
  {
    title: "Product Schema",
    icon: Package,
    href: "/product-schema",
    permission: "productConversion.read",
  },
  {
    title: "Product Convert",
    icon: Package,
    href: "/product-convert",
    permission: "productConversion.read",
  },
  {
    title: "Employees",
    icon: Users,
    href: "/employees",
    permission: "employee.read",
  },
  {
    title: "Attendance",
    icon: Clock,
    href: "/attendance",
    permission: "employee.read",
  },
  {
    title: "Accounts",
    icon: Wallet,
    href: "/accounts",
    permission: "party.read",
  },
  {
    title: "Products",
    icon: Package,
    href: "/products",
    permission: "product.read",
  },
  {
    title: "Raw Products",
    icon: Package,
    href: "/raw-products",
    permission: "product.read",
  },
];

const CollapsedSidebar = ({ storeId, location, filteredMenuItems }) => {
  return (
    <div className="flex flex-col h-full border-r border-border/50">
      <ScrollArea className="flex-1 py-2">
        {/* <Button variant="ghost" size="icon"
          className="z-20 shadow-md ml-2 bg-white border cursor-pointer border-gray-200 rounded-full w-8 h-8 flex items-center justify-center hover:shadow-lg transition"
          onClick={() => toggleSidebar("expanded")}>
          <ChevronRight className="h-4 w-4" />
        </Button> */}
        <nav className="flex flex-col gap-1 pl-2">
          {filteredMenuItems.map((item) => {
            const isActive =
              location.pathname.includes(item.href) ||
              location.pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                to={`/stores/${storeId}${item.href}`}
                className={cn(
                  "group flex h-8 w-8 items-center justify-center rounded-md text-sm  transition-all mr-2",
                  isActive
                    ? "bg-primary/20 text-primary dark:text-white dark:bg-primary"
                    : "text- hover:bg-primary/20 hover:"
                )}
                title={item.title}
              >
                <item.icon className="h-4 w-4" />
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      <div className="border-t border-border/50 p-2">
        <div className="flex flex-col gap-1">
          <Link
            to={`/stores/${storeId}/settings`}
            className={cn(
              "group flex h-9 w-9 items-center justify-center rounded-md text-sm transition-all",
              location.pathname.includes("settings")
                ? "bg-primary/20 text-primary"
                : " hover:bg-primary/20 hover:"
            )}
            title="Settings"
          >
            <Settings className="h-4 w-4 shrink-0" />
          </Link>

          {localStorage.getItem("isRootUser") === "true" ? (
            <Link
              to="/admin"
              className="group flex h-9 w-9 items-center justify-center rounded-md text-sm text-primary hover:bg-primary/20"
              title="Admin Dashboard"
            >
              <Store className="h-4 w-4 shrink-0 text-primary" />
            </Link>
          ) : (
            <Button
              variant="ghost"
              className="group flex h-9 w-9 items-center justify-center rounded-md text-sm  text-red-500 hover:bg-red-100"
              onClick={() => setLogoutDialogOpen(true)}
              title="Log out"
            >
              <LogOut className="h-4 w-4 shrink-0 text-red-500" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default function Sidebar() {
  const { storeId } = useParams();
  const [currentStore, setCurrentStore] = useState(storeId);
  const location = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const [sidebarState, setSidebarState] = useState(state);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const navigate = useNavigate();
  const [currentTabIndex, setCurrentTabIndex] = useState(0);
  const [currentSubmenuIndex, setCurrentSubmenuIndex] = useState(-1);
  const [openSubmenuIndex, setOpenSubmenuIndex] = useState(-1);
  const [doubleClick, setDoubleClick] = useState(false);

  const { data: companies } = useQuery({
    queryKey: ["companies"],
    queryFn: storeList,
  });

  const FindStore = companies?.filter((e) => {
    return e.has_permission === true;
  });

  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+l",
        action: () => {
          setLogoutDialogOpen(true);
        },
      },
      {
        key: "meta+l",
        action: () => {
          setLogoutDialogOpen(true);
        },
      },
    ],
    enabled: true,
  });

  const filteredMenuItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (!item.permission) return true;
      return useHasPermission(storeId, item.permission);
    });
  }, [storeId, useHasPermission]);

  // Add keyboard shortcuts for navigation
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "meta+arrowup",
        action: () => {
          const currentItem = filteredMenuItems[currentTabIndex];

          // If we're in a submenu, navigate up within the submenu
          if (currentItem?.submenu && openSubmenuIndex === currentTabIndex) {
            const newSubIndex =
              currentSubmenuIndex > 0 ? currentSubmenuIndex - 1 : -1;
            if (newSubIndex === -1) {
              // If we're at the top of submenu, close it and move to previous main item
              setOpenSubmenuIndex(-1);
              setCurrentSubmenuIndex(-1);
              const newIndex =
                currentTabIndex > 0
                  ? currentTabIndex - 1
                  : filteredMenuItems.length - 1;
              setCurrentTabIndex(newIndex);
              const prevItem = filteredMenuItems[newIndex];
              if (prevItem) {
                if (prevItem.submenu) {
                  setOpenSubmenuIndex(newIndex);
                  setCurrentSubmenuIndex(prevItem.submenu.length - 1);
                  const subItem = prevItem.submenu[prevItem.submenu.length - 1];
                  navigate(`/stores/${storeId}${subItem.href}`);
                } else {
                  navigate(`/stores/${storeId}${prevItem.href}`);
                }
              }
              return;
            }
            setCurrentSubmenuIndex(newSubIndex);
            const subItem = currentItem.submenu[newSubIndex];
            if (subItem) {
              navigate(`/stores/${storeId}${subItem.href}`);
            }
            return;
          }

          // Otherwise navigate up in main menu
          const newIndex =
            currentTabIndex > 0
              ? currentTabIndex - 1
              : filteredMenuItems.length - 1;
          setCurrentTabIndex(newIndex);
          setCurrentSubmenuIndex(-1);
          const item = filteredMenuItems[newIndex];
          if (item) {
            if (item.submenu) {
              setOpenSubmenuIndex(newIndex);
              setCurrentSubmenuIndex(item.submenu.length - 1);
              const subItem = item.submenu[item.submenu.length - 1];
              navigate(`/stores/${storeId}${subItem.href}`);
            } else {
              navigate(`/stores/${storeId}${item.href}`);
            }
          }
        },
      },
      {
        key: "meta+arrowdown",
        action: () => {
          const currentItem = filteredMenuItems[currentTabIndex];

          // If we're in a submenu, navigate down within the submenu
          if (currentItem?.submenu && openSubmenuIndex === currentTabIndex) {
            const newSubIndex =
              currentSubmenuIndex < currentItem.submenu.length - 1
                ? currentSubmenuIndex + 1
                : -1;
            if (newSubIndex === -1) {
              // If we're at the bottom of submenu, close it and move to next main item
              setOpenSubmenuIndex(-1);
              setCurrentSubmenuIndex(-1);
              const newIndex =
                currentTabIndex < filteredMenuItems.length - 1
                  ? currentTabIndex + 1
                  : 0;
              setCurrentTabIndex(newIndex);
              const nextItem = filteredMenuItems[newIndex];
              if (nextItem) {
                if (nextItem.submenu) {
                  setOpenSubmenuIndex(newIndex);
                  setCurrentSubmenuIndex(0);
                  const subItem = nextItem.submenu[0];
                  navigate(`/stores/${storeId}${subItem.href}`);
                } else {
                  navigate(`/stores/${storeId}${nextItem.href}`);
                }
              }
              return;
            }
            setCurrentSubmenuIndex(newSubIndex);
            const subItem = currentItem.submenu[newSubIndex];
            if (subItem) {
              navigate(`/stores/${storeId}${subItem.href}`);
            }
            return;
          }

          // Otherwise navigate down in main menu
          const newIndex =
            currentTabIndex < filteredMenuItems.length - 1
              ? currentTabIndex + 1
              : 0;
          setCurrentTabIndex(newIndex);
          setCurrentSubmenuIndex(-1);
          const item = filteredMenuItems[newIndex];
          if (item) {
            if (item.submenu) {
              setOpenSubmenuIndex(newIndex);
              setCurrentSubmenuIndex(0);
              const subItem = item.submenu[0];
              navigate(`/stores/${storeId}${subItem.href}`);
            } else {
              navigate(`/stores/${storeId}${item.href}`);
            }
          }
        },
      },
      {
        key: "meta+enter",
        action: () => {
          const currentItem = filteredMenuItems[currentTabIndex];
          if (currentItem?.submenu) {
            setOpenSubmenuIndex(
              openSubmenuIndex === currentTabIndex ? -1 : currentTabIndex
            );
            if (openSubmenuIndex !== currentTabIndex) {
              setCurrentSubmenuIndex(0);
              const subItem = currentItem.submenu[0];
              navigate(`/stores/${storeId}${subItem.href}`);
            }
          }
        },
      },
      {
        key: "ctrl+arrowup",
        action: () => {
          const currentItem = filteredMenuItems[currentTabIndex];

          // If we're in a submenu, navigate up within the submenu
          if (currentItem?.submenu && openSubmenuIndex === currentTabIndex) {
            const newSubIndex =
              currentSubmenuIndex > 0 ? currentSubmenuIndex - 1 : -1;
            if (newSubIndex === -1) {
              // If we're at the top of submenu, close it and move to previous main item
              setOpenSubmenuIndex(-1);
              setCurrentSubmenuIndex(-1);
              const newIndex =
                currentTabIndex > 0
                  ? currentTabIndex - 1
                  : filteredMenuItems.length - 1;
              setCurrentTabIndex(newIndex);
              const prevItem = filteredMenuItems[newIndex];
              if (prevItem) {
                if (prevItem.submenu) {
                  setOpenSubmenuIndex(newIndex);
                  setCurrentSubmenuIndex(prevItem.submenu.length - 1);
                  const subItem = prevItem.submenu[prevItem.submenu.length - 1];
                  navigate(`/stores/${storeId}${subItem.href}`);
                } else {
                  navigate(`/stores/${storeId}${prevItem.href}`);
                }
              }
              return;
            }
            setCurrentSubmenuIndex(newSubIndex);
            const subItem = currentItem.submenu[newSubIndex];
            if (subItem) {
              navigate(`/stores/${storeId}${subItem.href}`);
            }
            return;
          }

          // Otherwise navigate up in main menu
          const newIndex =
            currentTabIndex > 0
              ? currentTabIndex - 1
              : filteredMenuItems.length - 1;
          setCurrentTabIndex(newIndex);
          setCurrentSubmenuIndex(-1);
          const item = filteredMenuItems[newIndex];
          if (item) {
            if (item.submenu) {
              setOpenSubmenuIndex(newIndex);
              setCurrentSubmenuIndex(item.submenu.length - 1);
              const subItem = item.submenu[item.submenu.length - 1];
              navigate(`/stores/${storeId}${subItem.href}`);
            } else {
              navigate(`/stores/${storeId}${item.href}`);
            }
          }
        },
      },
      {
        key: "ctrl+arrowdown",
        action: () => {
          const currentItem = filteredMenuItems[currentTabIndex];

          // If we're in a submenu, navigate down within the submenu
          if (currentItem?.submenu && openSubmenuIndex === currentTabIndex) {
            const newSubIndex =
              currentSubmenuIndex < currentItem.submenu.length - 1
                ? currentSubmenuIndex + 1
                : -1;
            if (newSubIndex === -1) {
              // If we're at the bottom of submenu, close it and move to next main item
              setOpenSubmenuIndex(-1);
              setCurrentSubmenuIndex(-1);
              const newIndex =
                currentTabIndex < filteredMenuItems.length - 1
                  ? currentTabIndex + 1
                  : 0;
              setCurrentTabIndex(newIndex);
              const nextItem = filteredMenuItems[newIndex];
              if (nextItem) {
                if (nextItem.submenu) {
                  setOpenSubmenuIndex(newIndex);
                  setCurrentSubmenuIndex(0);
                  const subItem = nextItem.submenu[0];
                  navigate(`/stores/${storeId}${subItem.href}`);
                } else {
                  navigate(`/stores/${storeId}${nextItem.href}`);
                }
              }
              return;
            }
            setCurrentSubmenuIndex(newSubIndex);
            const subItem = currentItem.submenu[newSubIndex];
            if (subItem) {
              navigate(`/stores/${storeId}${subItem.href}`);
            }
            return;
          }

          // Otherwise navigate down in main menu
          const newIndex =
            currentTabIndex < filteredMenuItems.length - 1
              ? currentTabIndex + 1
              : 0;
          setCurrentTabIndex(newIndex);
          setCurrentSubmenuIndex(-1);
          const item = filteredMenuItems[newIndex];
          if (item) {
            if (item.submenu) {
              setOpenSubmenuIndex(newIndex);
              setCurrentSubmenuIndex(0);
              const subItem = item.submenu[0];
              navigate(`/stores/${storeId}${subItem.href}`);
            } else {
              navigate(`/stores/${storeId}${item.href}`);
            }
          }
        },
      },
      {
        key: "ctrl+enter",
        action: () => {
          const currentItem = filteredMenuItems[currentTabIndex];
          if (currentItem?.submenu) {
            setOpenSubmenuIndex(
              openSubmenuIndex === currentTabIndex ? -1 : currentTabIndex
            );
            if (openSubmenuIndex !== currentTabIndex) {
              setCurrentSubmenuIndex(0);
              const subItem = currentItem.submenu[0];
              navigate(`/stores/${storeId}${subItem.href}`);
            }
          }
        },
      },
    ],
    enabled: true,
  });

  // Update currentTabIndex and submenu state when location changes
  useEffect(() => {
    const currentIndex = filteredMenuItems.findIndex((item) => {
      // Check if current path matches main menu item
      const isMainMatch =
        location.pathname.includes(item.href) ||
        location.pathname.startsWith(`${item.href}/`);

      // Check if current path matches any submenu item
      const isSubMatch = item.submenu?.some(
        (subItem) =>
          location.pathname === `/stores/${storeId}${subItem.href}` ||
          location.pathname.startsWith(`/stores/${storeId}${subItem.href}/`)
      );

      return isMainMatch || isSubMatch;
    });

    if (currentIndex !== -1) {
      setCurrentTabIndex(currentIndex);
      const currentItem = filteredMenuItems[currentIndex];
      if (currentItem?.submenu) {
        const subIndex = currentItem.submenu.findIndex(
          (subItem) =>
            location.pathname === `/stores/${storeId}${subItem.href}` ||
            location.pathname.startsWith(`/stores/${storeId}${subItem.href}/`)
        );
        if (subIndex !== -1) {
          setOpenSubmenuIndex(currentIndex);
          setCurrentSubmenuIndex(subIndex);
        }
      }
    }
  }, [location.pathname, filteredMenuItems, storeId]);

  useEffect(() => {
    if (FindStore?.length > 0 && !currentStore) {
      const firstStore = FindStore[0];
      setCurrentStore(firstStore.id);
    }
  }, [FindStore, currentStore, setCurrentStore, navigate]);

  const logoutMutation = useMutation({
    mutationFn: accountLogout,
    onSuccess: () => {
      localStorage.clear();
      navigate("/login");
    },
    onError: (error) => {
      console.error("Logout failed:", error);
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const SidebarNavigation = ({ isMobile = false }) => {
    const NavLink = ({ item }) => {
      const [submenuOpen, setSubmenuOpen] = useState(false);
      const isActive =
        location.pathname.includes(item.href) ||
        location.pathname.startsWith(`${item.href}/`);
      const isCollapsed = !isMobile && state === "collapsed";

      // Handle submenu
      if (item.submenu) {
        return (
          <div className="space-y-1">
            <button
              onClick={() => setSubmenuOpen(!submenuOpen)}
              className={cn(
                "group flex py-2 w-full items-center justify-between gap-x-3 rounded-md px-3 text-sm  transition-all",
                isActive
                  ? "bg-primary/20 dark:bg-primary text-primary dark:text-white"
                  : " hover:bg-primary/20 hover:cursor-pointer "
              )}
            >
              <div className="flex items-center gap-x-3">
                <item.icon className="h-4 w-4 shrink-0" />
                <span
                  className={cn(
                    "transition-all duration-200",
                    isCollapsed && "opacity-0 w-0"
                  )}
                >
                  {item.title}
                </span>
              </div>
              {(submenuOpen || isActive) && !isCollapsed ? (
                <ChevronUp className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" />
              )}
            </button>

            {(submenuOpen || isActive) && !isCollapsed && (
              <div className="pl-9 space-y-1">
                {item.submenu.map((subItem) => {
                  const isSubItemActive =
                    location.pathname === `/stores/${storeId}${subItem.href}` ||
                    location.pathname.startsWith(
                      `/stores/${storeId}${subItem.href}/`
                    );

                  return (
                    <Link
                      key={subItem.href}
                      to={`/stores/${storeId}${subItem.href}`}
                      className={cn(
                        "flex h-8 items-center rounded-md px-3 text-sm  transition-all",
                        isSubItemActive
                          ? "bg-primary/20 text-primary "
                          : " hover:bg-primary/20 hover:cursor-pointer hover:"
                      )}
                      onClick={() => {
                        if (isMobile) {
                          setIsMobileOpen(false);
                        }
                        // Keep submenu open when item is selected
                        setSubmenuOpen(true);
                      }}
                    >
                      {subItem.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      }

      // Regular link without submenu
      return (
        <Link
          to={`/stores/${storeId}${item.href}`}
          className={cn(
            "group flex py-2 w-full items-center gap-x-3 rounded-md px-3 text-sm  transition-all",
            isActive
              ? "bg-primary/20 text-primary dark:text-white dark:bg-primary"
              : " hover:bg-primary/20 hover:cursor-pointer hover:dark:text-white"
          )}
          onClick={() => isMobile && setIsMobileOpen(false)}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          <span
            className={cn(
              "transition-all duration-200",
              isCollapsed && "opacity-0 w-0"
            )}
          >
            {item.title}
          </span>
        </Link>
      );
    };

    return (
      <>
        <SidebarContent>
          <div
            className={cn(
              "border-b border-border/50 px-3 pt-3",
              !isMobile && state === "collapsed" && "hidden"
            )}
          >
            {doubleClick ? (
              <Select
                value={currentStore || FindStore?.[0]?.id}
                onValueChange={(value) => {
                  setCurrentStore(value);
                  const segments = location.pathname.split("/");
                  if (segments[1] === "stores" && segments.length > 2) {
                    const entity = segments[3];
                    if (!entity) {
                      navigate(`/stores/${value}`);
                    } else {
                      const newPath = `/stores/${value}/${entity}`;
                      navigate(newPath);
                    }
                  } else {
                    navigate(`/stores/${value}`);
                  }
                  setDoubleClick(false);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {FindStore?.find((store) => store.id === currentStore)
                      ?.name || "Select store"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {FindStore?.map((store) => (
                    <SelectItem
                      key={store.id}
                      value={store.id}
                      onPointerDown={() => {
                        setDoubleClick(false);
                        setCurrentStore(store.id);
                        const segments = location.pathname.split("/");
                        if (segments[1] === "stores" && segments.length > 2) {
                          const entity = segments[3];
                          if (!entity) {
                            navigate(`/stores/${store.id}`);
                          } else {
                            const newPath = `/stores/${store.id}/${entity}`;
                            navigate(newPath);
                          }
                        } else {
                          navigate(`/stores/${store.id}`);
                        }
                        setDoubleClick(false);
                      }}
                    >
                      {store.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div
                className="text-md font-bold cursor-pointer text-primary flex items-center pl-3 gap-x-2 "
                onDoubleClick={() => setDoubleClick(true)}
              >
                <Store className="h-4 w-4 shrink-0 text-primary mr-1" />
                {FindStore?.find((store) => store.id === currentStore)?.name ||
                  "Select store"}
              </div>
            )}

            <span
              className="absolute top-2 -right-1 bg-transparent cursor-pointer flex items-center justify-center"
              onClick={() => toggleSidebar()}
            >
              <ChevronLeft className="h-6 w-6" />
            </span>
          </div>

          <ScrollArea className="flex-1 py-2 pt-0">
            <nav className="flex flex-col gap-1 px-3">
              {filteredMenuItems.map((item) => (
                <NavLink key={item.href} item={item} />
              ))}
            </nav>
          </ScrollArea>

          {/* Footer */}
          <div className="border-t border-border/50 px-2 py-1">
            <div className="flex flex-col gap-1">
              {/* <Link
                to={`/stores/${storeId}/settings`}
                className={cn(
                  "group flex h-10 w-full items-center gap-x-3 rounded-md px-3 text-sm  transition-all",
                  location.pathname.includes("settings")
                    ? "bg-primary/20 text-primary "
                    : " hover:bg-primary/20 hover:cursor-pointer hover:",
                )}
                onClick={() => isMobile && setIsMobileOpen(false)}
              >
                <Settings className="h-4 w-4 shrink-0" />
                <span className={cn("transition-all duration-200", !isMobile && state === "collapsed" && "opacity-0 w-0")}>
                  Settings
                </span>
              </Link> */}

              {localStorage.getItem("isRootUser") === "true" ? (
                <Button
                  variant="ghost"
                  className={cn(
                    "group flex h-10 w-full items-center justify-start gap-x-3 rounded-md px-3 text-sm  text-primary transition-all hover:bg-primary/20 hover:cursor-pointer"
                  )}
                  onClick={() => navigate("/admin")}
                >
                  <Store className="h-4 w-4 shrink-0 text-primary " />
                  <span
                    className={cn(
                      "transition-all duration-200 text-primary",
                      !isMobile && state === "collapsed" && "opacity-0 w-0"
                    )}
                  >
                    Admin Dashboard
                  </span>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className={cn(
                    "w-full border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
                  )}
                  onClick={() => setLogoutDialogOpen(true)}
                >
                  <LogOut className="h-4 w-4 " />
                  Log out
                </Button>
              )}
            </div>
            {/* <div className="mt-2">
              <Select value={theme} onValueChange={setTheme}>
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {theme === "light" ? (
                      <span className="flex items-center gap-2"><Sun className="h-4 w-4" /> Light</span>
                    ) : theme === "dark" ? (
                      <span className="flex items-center gap-2"><Moon className="h-4 w-4" /> Dark</span>
                    ) : (
                      <span className="flex items-center gap-2"><Monitor className="h-4 w-4" /> System</span>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">
                    <span className="flex items-center gap-2"><Sun className="h-4 w-4" /> Light</span>
                  </SelectItem>
                  <SelectItem value="dark">
                    <span className="flex items-center gap-2"><Moon className="h-4 w-4" /> Dark</span>
                  </SelectItem>
                  <SelectItem value="system">
                    <span className="flex items-center gap-2"><Monitor className="h-4 w-4" /> System</span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div> */}
          </div>
        </SidebarContent>
      </>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <SidebarPrimitive
        collapsible="icon"
        className="fixed left-0 top-0 z-40 hidden h-full border-r border-border/50 md:flex"
      >
        {state === "collapsed" ? (
          <CollapsedSidebar
            storeId={storeId}
            currentStore={currentStore}
            FindStore={FindStore}
            setCurrentStore={setCurrentStore}
            navigate={navigate}
            location={location}
            filteredMenuItems={filteredMenuItems}
          />
        ) : (
          <SidebarNavigation />
        )}
        <SidebarRail />
      </SidebarPrimitive>

      {/* Mobile Sidebar */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="fixed left-4 top-4 z-40 md:hidden"
          >
            <Menu className="h-4 w-4" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0 h-full">
          <div className="h-full overflow-y-auto">
            <SidebarNavigation isMobile />
          </div>
        </SheetContent>
      </Sheet>

      {/* Logout Confirmation Dialog */}
      <ConfirmationDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        title="Confirm Logout"
        description="Are you sure you want to log out of your account?"
        confirmText="Log out"
        confirmVariant="destructive"
        onConfirm={handleLogout}
        isLoading={logoutMutation.isPending}
      />
    </>
  );
}
