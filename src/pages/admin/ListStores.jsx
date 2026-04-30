"use client";

import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Plus,
  Loader2,
  Edit,
  MapPin,
  Phone,
  StoreIcon,
  ArrowRight,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { storeList } from "@/services/api";
import StoreModal from "@/components/modals/AddEditStoreModal";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { serverDetails } from "@/config";

export default function AdminDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStore, setSelectedStore] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const isModalOpen = searchParams.get("openModal") === "true";
  const setIsModalOpen = (open) => {
    setSearchParams({ openModal: open });
  };

  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder*="Search stores"]',
    shortcut: "/",
    enabled: true,
  });

  // Add keyboard shortcut for adding store
  useKeyboardShortcut({
    shortcuts: [
      {
        key: "ctrl+a",
        action: () => {
          setSelectedStore(null);
          setIsModalOpen(true);
        },
      },
      {
        key: "meta+a",
        action: () => {
          setSelectedStore(null);
          setIsModalOpen(true);
        },
      },
    ],
    enabled: true,
  });

  // Fetch stores data
  const {
    data: stores,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["stores"],
    queryFn: storeList,
  });

  // Filter stores based on search query
  const filteredStores = stores ? stores : [];

  // Handle add new store
  const handleAddStore = () => {
    setSelectedStore(null);
    setIsModalOpen(true);
  };

  // Handle edit store
  const handleEditStore = (store) => {
    setSelectedStore(store);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-2">
      {/* Store Management Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold ml-10 md:ml-0">Stores</h1>

          <Button onClick={handleAddStore} className="whitespace-nowrap">
            <Plus className="mr-2 h-5 w-5" />{" "}
            <span>
              <u>A</u>dd Store
            </span>
          </Button>
        </div>

        {/* <div className="flex items-center space-x-2">
        <div className="relative flex-1 flex items-center gap-2">
          <Search className="absolute left-2 top-2.5 h-5 w-5 text-muted-foreground" />
          <Input
                ref={searchInputRef}
                placeholder="Search stores... (Press / or space to search)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
        </div>
        <Button variant="outline" onClick={() => setSearchQuery("")} className="mx-auto border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white" disabled={!searchQuery}>
          Clear Filters
        </Button>
        </div> */}

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading stores...</span>
          </div>
        ) : isError ? (
          <div className="p-4 border border-destructive/50 bg-destructive/10 rounded-md text-destructive">
            Error loading stores: {error?.message || "Unknown error"}
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <StoreIcon className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-medium">No stores found</h3>
            <p className="text-muted-foreground mt-1">
              "Add your first store to get started"
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {filteredStores.map((store) => (
              <StoreCard
                key={store?.id}
                store={store}
                onEdit={() => handleEditStore(store)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Store Modal */}
      <StoreModal
        store={selectedStore}
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </div>
  );
}

function StoreCard({ store, onEdit }) {
  const logo = serverDetails.serverProxyURL + "files/" + store?.logo;
  const navigate = useNavigate();
  const [isLogoOpen, setIsLogoOpen] = useState(false);

  return (
    <>
      {/* Fullscreen logo modal */}
      {isLogoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setIsLogoOpen(false)}
        >
          <img
            src={logo}
            alt="Store Logo Fullscreen"
            className="max-h-[90vh] max-w-[90vw] rounded shadow-lg border-4 border-white"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute top-6 right-6 text-white bg-black/60 rounded-full p-2 hover:bg-black/80"
            onClick={() => setIsLogoOpen(false)}
            aria-label="Close"
          >
            ×
          </button>
        </div>
      )}
      <Card
        className="overflow-hidden transition-all hover:shadow-xl hover:border-blue-300 cursor-pointer group relative rounded-xl border border-slate-200 bg-white"
        onClick={() => {
          navigate(`/stores/${store?.id}`);
        }}
      >
        {/* Visual indicator for clickable card */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
          <ArrowRight className="h-5 w-5 text-primary" />
        </div>
        <CardHeader className="pb-2 border-b">
          <div className="flex justify-between items-start">
            <div className="flex items-start">
              <div className="bg-blue-100 rounded-full p-2 mr-2">
                {store?.logo ? (
                  <img
                    src={logo}
                    alt="logo"
                    className="w-10 h-10 rounded-full cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsLogoOpen(true);
                    }}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <StoreIcon className="h-6 w-6 text-blue-600" />
                  </div>
                )}
              </div>
              <CardTitle className="text-xl font-bold text-slate-800 break-words">
                {store?.name}
              </CardTitle>
            </div>
            <Badge
              variant="outline"
              className="ml-2 bg-blue-50 text-primary border-blue-200"
            >
              Store
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="py-5 px-4">
          <div className="space-y-4 text-base">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5 font-medium">
                  Address
                </p>
                <p className="text-sm font-semibold text-slate-700">
                  {store?.address}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                <Phone className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5 font-medium">
                  Phone
                </p>
                <p className="text-sm font-semibold text-slate-700">
                  {store?.phone_number}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-green-50 flex items-center justify-center">
                <FaWhatsapp className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5 font-medium">
                  Whatsapp
                </p>
                <p className="text-sm font-semibold text-slate-700">
                  {store?.whatsapp_id ? store?.whatsapp?.name : "N/A"}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
        <div className="border-t border-slate-100" />
        <CardFooter className="pt-4 pb-4 bg-slate-50">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="w-full flex items-center justify-center hover:bg-blue-50 hover:text-primary hover:border-blue-200 transition-colors font-semibold"
          >
            <Edit className="h-5 w-5 mr-2" /> Edit Store
          </Button>
        </CardFooter>
      </Card>
    </>
  );
}
