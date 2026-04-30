import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { accountLogout } from "@/services/api";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ConfirmationDialog } from "../ui/confirmation-dialog";
import {
  LayoutDashboard,
  Package,
  Users,
  Tag,
  LogOut,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  Store,
} from "lucide-react";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { FaWhatsapp } from "react-icons/fa";
const navItems = [
  { title: "Dashboard", icon: LayoutDashboard, href: "/" },
  { title: "Store", icon: Store, href: "/admin/store" },
  { title: "Products", icon: Package, href: "/admin/products" },
  { title: "Raw Products", icon: Package, href: "/admin/raw-products" },
  { title: "Managers", icon: Users, href: "/admin/managers" },
  { title: "Categories", icon: Tag, href: "/admin/categories" },
  { title: "Whatsapp", icon: FaWhatsapp, href: "/admin/whatsapp" },
];

function CollapsedSidebar({ isActive, onExpand, onLogout }) {
  const location = useLocation();
  return (
    <div className="flex flex-col h-full border-r border-border/50 items-center">
      {/* Expand bar at the top */}
      <div
        className="h-8 w-full flex items-center justify-center cursor-pointer"
        onClick={onExpand}
        title="Expand sidebar">
        <div className="w-6 h-1 rounded bg-muted" />
      </div>
      <nav className="flex flex-col gap-1 pt-4 flex-1 items-center w-full">
        {navItems.map((item) => {
          const active = isActive(item.href, item.title);
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "group flex h-9 w-9 items-center justify-center rounded-md text-sm transition-all",
                active ? "bg-primary/20 text-primary dark:text-white dark:bg-primary" : "hover:bg-primary/20"
              )}
              title={item.title}>
              <item.icon className="h-5 w-5" />
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border/50 p-2 w-full flex flex-col items-center gap-1">
        <Link
          to="/admin/settings"
          className={cn(
            "group flex h-9 w-9 items-center justify-center rounded-full text-sm transition-all",
            location.pathname.includes("settings") ? "bg-primary/20 text-primary" : "hover:bg-primary/20"
          )}
          title="Settings">
          <Settings className="h-5 w-5 shrink-0" />
        </Link>
        <Button
          variant="ghost"
          className="group flex h-9 w-9 items-center justify-center rounded-full text-red-500 hover:bg-red-100"
          onClick={onLogout}
          title="Log out">
          <LogOut className="h-5 w-5 shrink-0 text-red-500" />
        </Button>
      </div>
    </div>
  );
}

export default function AdminSidebar() {
  const location = useLocation();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();

  // Keyboard navigation
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "meta+arrowup",
        action: () => {
          const newIndex = currentIndex > 0 ? currentIndex - 1 : navItems.length - 1;
          setCurrentIndex(newIndex);
          const item = navItems[newIndex];
          if (item) {
            navigate(item.href);
          }
        },
      },
      {
        key: "meta+arrowdown",
        action: () => {
          const newIndex = currentIndex < navItems.length - 1 ? currentIndex + 1 : 0;
          setCurrentIndex(newIndex);
          const item = navItems[newIndex];
          if (item) {
            navigate(item.href);
          }
        },
      },
      {
        key: "ctrl+arrowup",
        action: () => {
          const newIndex = currentIndex > 0 ? currentIndex - 1 : navItems.length - 1;
          setCurrentIndex(newIndex);
          const item = navItems[newIndex];
          if (item) {
            navigate(item.href);
          }
        },
      },
      {
        key: "ctrl+arrowdown",
        action: () => {
          const newIndex = currentIndex < navItems.length - 1 ? currentIndex + 1 : 0;
          setCurrentIndex(newIndex);
          const item = navItems[newIndex];
          if (item) {
            navigate(item.href);
          }
        },
      },
      {
        key: "meta+l",
        action: () => {
          setLogoutDialogOpen(true);
        },
      },
      {
        key: "ctrl+l",
        action: () => {
          setLogoutDialogOpen(true);
        },
      },
    ],
    enabled: true,
  });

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

  const isActive = (path, title) => {
    // For dashboard, check exact match or if we're at root
    if (path === "/") {
      return location.pathname === "/" || location.pathname === "/admin";
    }
    // For other paths, check if the current path starts with the nav item path
    return location.pathname.startsWith(path);
  };

  const NavLinks = ({ onLinkClick }) => (
    <>
      {navItems.map((item, index) => (
        <Link
          key={item.href}
          to={item.href}
          onClick={() => {
            setCurrentIndex(index);
            onLinkClick?.();
          }}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 transition-colors",
            isActive(item.href, item.title)
              ? "bg-primary/20 text-primary dark:text-white dark:bg-primary"
              : "hover:text-accent-foreground hover:bg-primary/20"
            // currentIndex === index && "ring-2 ring-primary/50"
          )}>
          <item.icon className="h-4 w-4" />
          {!isCollapsed && <span>{item.title}</span>}
        </Link>
      ))}
    </>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden p-2 shadow-2xl bg-white border cursor-pointer border-gray-200 rounded-full w-8 h-8 flex items-center justify-center hover:shadow-lg transitionorder cursor-pointer border-gray-200 rounded-full w-8 h-8 flex items-center justify-center hover:shadow-lg transition`"
        onClick={() => setMobileMenuOpen(true)}>
        <Menu className="h-6 w-6" />
        <span className="sr-only">Open menu</span>
      </Button>
      {/* Mobile Menu */}
      <div className="md:hidden">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            {/* <Button variant="ghost" size="icon" className="md:hidden">
              <span >Toggle menu</span>
            </Button> */}
          </SheetTrigger>
          <SheetContent side="left" className="w-[300px] sm:w-[400px] p-0">
            <div className="flex h-full flex-col">
              <div className="flex-1 overflow-auto py-2">
                <nav className="grid gap-1 px-2">
                  <NavLinks onLinkClick={() => setMobileMenuOpen(false)} />
                </nav>
              </div>
              <div className="mt-auto p-4">
                <Button
                  onClick={() => {
                    setLogoutDialogOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  variant="destructive"
                  className="w-full">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      {isCollapsed ? (
        <div className="relative">
          <CollapsedSidebar
            isActive={isActive}
            onExpand={() => setIsCollapsed(false)}
            onLogout={() => setLogoutDialogOpen(true)}
          />
          {/* Floating expand button */}
          <button
            className="absolute top-2 right-3 z-20 shadow-md bg-white border cursor-pointer border-gray-200 rounded-full w-8 h-8 flex items-center justify-center hover:shadow-lg transition"
            onClick={() => setIsCollapsed(false)}
            aria-label="Expand sidebar">
            <ChevronRight className="h-4 w-4 text-gray-700" />
          </button>
        </div>
      ) : (
        <div className={cn("hidden md:flex h-screen flex-col border-r bg-background w-64 relative")}>
          {/* Floating collapse button */}
          <button
            className="absolute top-2 right-3 z-20 shadow-md bg-white border cursor-pointer border-gray-200 rounded-full w-8 h-8 flex items-center justify-center hover:shadow-lg transition"
            onClick={() => setIsCollapsed(true)}
            aria-label="Collapse sidebar">
            <ChevronLeft className="h-4 w-4 text-gray-700" />
          </button>
          <div
            className="h-8 w-full flex items-center pl-6 py-6 border-b"
            // onClick={() => setIsCollapsed(true)}
            title="Collapse sidebar">
            <div className="text-xl font-bold">Vora Brothers</div>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid gap-1 px-2">
              <NavLinks />
            </nav>
          </div>
          <div className="mt-auto p-4 border-t">
            <Button
              onClick={() => setLogoutDialogOpen(true)}
              variant="outline"
              className="w-full border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        title="Confirm Logout"
        description="Are you sure you want to log out of your account?"
        confirmText="Log out"
        confirmVariant="destructive"
        onConfirm={() => {
          logoutMutation.mutate();
        }}
        isLoading={logoutMutation.isPending}
      />
    </>
  );
}
