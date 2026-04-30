"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Loader2 } from "lucide-react"
import { useDebounce } from "@/hooks/useDebounce"
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver"
import { billList } from "@/services/api"
import { useNavigate, useParams } from "react-router-dom"
import { useSearchShortcut } from "@/hooks/useSearchShortcut"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation"
import { useHasPermission } from "@/context/PermissionsContext"
import { NoPermission } from "@/components/ui/no-permission"
import { dateFormateDDMMYYYY, formatDateWithTime } from "@/utils/customeDateFormate"

// Function to get account year (April to April)
const getAccountYear = (date) => {
  const billDate = new Date(date)
  const month = billDate.getMonth() // 0-11 (0 is January)
  const year = billDate.getFullYear()

  // If month is before April (0-2), use previous year
  return month < 3 ? year - 1 : year
}



// Function to format bill number
const formatBillNumber = (bill) => {
  const accountYear = getAccountYear(bill.date || bill.created_at)
  const serialNumber = bill.serial_number

  switch (bill.type) {
    case 'purchase':
      return `PI/${accountYear}/${serialNumber}`
    case 'purchase_return':
      return `PRI/${accountYear}/${serialNumber}`
    case 'sale':
      return `SI/${accountYear}/${serialNumber}`
    case 'sale_return':
      return `SRI/${accountYear}/${serialNumber}`
    default:
      return serialNumber
  }
}

export default function ClientBills() {
  const { storeId } = useParams();
  const [dateRange, setDateRange] = useState({ from: null, to: null })
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("")
  const [serialNumber, setSerialNumber] = useState("")
  const [sortBy, setSortBy] = useState("")
  const [sortOrder, setSortOrder] = useState("")
  const navigate = useNavigate()
  const [isFiltered, setIsFiltered] = useState(false)

  const { selectedIndex } = useKeyboardNavigation({
    selector: '.bill-row',
    onNavigate: (element) => {
      const billId = element.dataset.billId
      if (billId) {
        navigate(`${billId}`)
      }
    },
    enabled: true
  })


  const hasReadPermission = useHasPermission(storeId, "transaction.read")
  const hasGeneratePermission = useHasPermission(storeId, "transaction.create")

  const { typeOfBill } = useParams();
  useEffect(() => {
    if (typeOfBill !== "sale" && typeOfBill !== "sale_return" && typeOfBill !== "purchase" && typeOfBill !== "purchase_return") {
      navigate(-1)
    }
    if (typeOfBill) {
      setTypeFilter(typeOfBill)
    }
  }, [typeOfBill])

  // add cmd + g to generate bill
  useKeyboardShortcut({
    shortcuts: [
      { key: 'ctrl+g', action: () => navigate(`/stores/${storeId}/bills/Generate_${typeOfBill}`) },
      { key: 'meta+g', action: () => navigate(`/stores/${storeId}/bills/Generate_${typeOfBill}`) }
    ],
    enabled: true
  })

  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder="Search bills..."]',
    shortcut: '/',
    enabled: true
  })



  const debouncedSearch = useDebounce(searchQuery, 500)
  const debouncedSerialNumber = useDebounce(serialNumber, 500)

  const loadMoreRef = useRef(null)

  // Build query parameters
  const buildQueryParams = useCallback(() => {
    const params = {
      limit: 100,
    }

    if (dateRange.from) {
      params.from = dateRange.from.toISOString();
    }
    if (dateRange.to) {
      params.to = dateRange.to.toISOString();
    }

    if (debouncedSearch) {
      params.search = debouncedSearch
    }

    if (typeFilter) {
      params.type = typeFilter
    }

    if (debouncedSerialNumber) {
      params.serial_number = parseInt(debouncedSerialNumber)
    }

    // Add sorting parameters
    if (sortBy && sortOrder) {
      params.order = {
        [sortBy]: sortOrder
      }
    }

    return params
  }, [dateRange, debouncedSearch, typeFilter, debouncedSerialNumber, sortBy, sortOrder])

  // Check if filters are applied
  useEffect(() => {
    setIsFiltered(!!(dateRange.from || dateRange.to || searchQuery || serialNumber || sortBy))
  }, [dateRange, searchQuery, serialNumber, sortBy])

  // Fetch bills with infinite query
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status, error, refetch } = useInfiniteQuery({
    queryKey: ["bills", storeId, dateRange.from, dateRange.to, debouncedSearch, typeFilter, debouncedSerialNumber],
    queryFn: ({ pageParam = 0 }) => {
      const params = buildQueryParams()
      params.offset = pageParam
      return billList(storeId, params)
    },
    getNextPageParam: (lastPage, allPages) => {
      // If the last page has fewer items than the limit, there are no more pages
      const bills = lastPage?.data || lastPage || []
      return bills.length === 100 ? allPages.length * 100 : undefined
    },
    enabled: !!storeId && hasReadPermission,
  })

  // Setup intersection observer for infinite scrolling
  const onIntersect = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  useIntersectionObserver(loadMoreRef, onIntersect)

  // Clear filters
  const clearFilters = () => {
    setDateRange({ from: null, to: null })
    setSearchQuery("")
    setTypeFilter(typeOfBill)
    setSerialNumber("")
    setSortBy("")
    setSortOrder("")
  }

  // Handle sort change
  const handleSortChange = (field) => {
    if (sortBy === field) {
      // Toggle order if same field is clicked
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      // Set new field and default to ascending
      setSortBy(field)
      setSortOrder("asc")
    }
  }

  // Flatten all pages of bills data
  const bills = data?.pages?.flatMap((page) => page?.data || page || []) || []

  if (!hasReadPermission) {
    return (
      <NoPermission
        title="Bills"
        description="You don't have permission to view this page"
      />
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <CardTitle>Bills History</CardTitle>
        {hasGeneratePermission && (
          <Button
            onClick={() => navigate(`/stores/${storeId}/bills/Generate_${typeOfBill}`)}
            className="flex items-center gap-2"
          >
            <span><u>G</u>enerate {typeOfBill === 'sale' ? 'Sale' :
              typeOfBill === 'purchase' ? 'Purchase' :
                typeOfBill === 'sale_return' ? 'Sale Return' :
                  'Purchase Return'} Bill</span>
          </Button>
        )}
      </div>
      <div className="flex flex-row items-center gap-2 w-full">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search bills... (Press / or space to search)"
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-row items-center gap-2">
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
          />
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sale">Sale</SelectItem>
              <SelectItem value="purchase">Purchase</SelectItem>
              <SelectItem value="sale_return">Sale Return</SelectItem>
              <SelectItem value="purchase_return">Purchase Return</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={clearFilters}
            disabled={!isFiltered}
            className="border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {status === "loading" && !isFetchingNextPage ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : status === "error" ? (
        <div className="text-center py-8 text-red-500">
          Error loading bills: {error.message}
          <Button variant="outline" size="sm" className="ml-2" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : bills.length > 0 ? (
        <>
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-blue-200 hover:border-blue-200"
                    onClick={() => handleSortChange("serial_number")}
                  >
                    Bill No {sortBy === "serial_number" && (sortOrder === "asc" ? "↑" : "↓")}
                  </TableHead>
                  <TableHead>Client Name</TableHead>
                  <TableHead>Client Number</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Bill Type</TableHead>
                  <TableHead
                    className="text-right"
                  // onClick={() => handleSortChange("grand_total")}
                  >
                    Amount
                    {/* Amount {sortOrder === "asc" ? "↑" : "↓"} */}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bills.map((bill, index) => (
                  <TableRow key={bill.id}
                    className={`cursor-pointer bill-row hover:bg-blue-200 hover:border-blue-200 ${selectedIndex === index ? "bg-slate-100" : ""}`}
                    data-bill-id={bill.id}
                    onClick={() => {
                      navigate(bill.id);
                    }}>
                    <TableCell>{formatBillNumber(bill)}</TableCell>
                    <TableCell>{bill.party?.name}</TableCell>
                    <TableCell>{bill.party?.phone_number}</TableCell>
                    <TableCell>{formatDateWithTime(bill.created_at || bill.date)}</TableCell>
                    <TableCell>{bill.type}</TableCell>
                    <TableCell className="text-right">₹{bill.amount || bill.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Infinite scroll trigger */}
          <div ref={loadMoreRef} className="py-2 flex justify-center">
            {isFetchingNextPage && (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading more...</span>
              </div>
            )}
            {!hasNextPage && bills.length > 0 && (
              <span className="text-sm text-muted-foreground">No more bills to load</span>
            )}
          </div>
        </>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          {isFiltered ? "No bills found matching your filters." : "No bills found for this client."}
        </div>
      )}

    </div>
  )
}
