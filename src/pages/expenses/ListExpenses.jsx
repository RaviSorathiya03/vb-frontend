"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { Search, Edit, Trash, X, Loader2, Plus, Receipt } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import AddExpenseModal from "@/components/modals/AddExpenseModal"
import { useInView } from "react-intersection-observer"
import { getExpenseList } from "@/services/api"
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut"
import { useSearchShortcut } from "@/hooks/useSearchShortcut"
import {DateRangePicker} from "@/components/ui/date-range-picker"
import { useParams, useSearchParams } from "react-router-dom"
import { useHasPermission } from "@/context/PermissionsContext"
import { NoPermission } from "@/components/ui/no-permission"
import { useDebounce } from "@/hooks/useDebounce"
import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate"

export default function ExpensesPage() {
  const { storeId } = useParams()
  const [searchTerm, setSearchTerm] = useState("")

  const searchQuery = useDebounce(searchTerm, 300)
  const [date, setDate] = useState()
  const [isFilterActive, setIsFilterActive] = useState(false)
  const { ref, inView } = useInView()
  const searchInputRef = useRef(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const isModalOpen = searchParams.get("openModal") === "true"

  const hasCreatePermission = useHasPermission(storeId, "store.account")
  const setIsModalOpen =(open)=>{
    setSearchParams({ openModal: open })
  }

  // Use search shortcut hook
  useSearchShortcut({
    selector: 'input[placeholder*="Search expenses"]',
    shortcut: '/',
    enabled: true
  })

  // Add keyboard shortcut for adding expenses
  useKeyboardShortcut({
    shortcuts: [
      { 
        key: 'ctrl+a', 
        action: () => {
          setIsModalOpen(true)
        }
      },
      { 
        key: 'meta+a', 
        action: () => {
          setIsModalOpen(true)
        }
      }
    ],
    enabled: true
  })

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["expenses", storeId , "search", searchQuery],
    queryFn: ({ pageParam = 0 }) => {
      const params = {
        search: searchQuery,
        limit: 10,
        offset: pageParam * 10,
      }
      return getExpenseList(storeId, params)
    },
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.length < 10) return undefined
      return pages.length
    },
    enabled: !!storeId && hasCreatePermission,
  })

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage()
    }
  }, [inView, hasNextPage, fetchNextPage])

  // Clear date filters
  const clearDateFilter = () => {
    setDate(undefined)
    setIsFilterActive(false)
    setSearchTerm("")
  }

  // Filter expenses based on date range
  const filteredExpenses = useMemo(() => {
    if (!data?.pages) return []
    
    const allExpenses = data.pages.flat()
    
    if (!date?.from && !date?.to) return allExpenses

    return allExpenses.filter(expense => {
      const expenseDate = new Date(expense.date)
      if (date?.from && !date?.to) {
        return expenseDate >= date.from
      }
      if (!date?.from && date?.to) {
        return expenseDate <= date.to
      }
      return expenseDate >= date.from && expenseDate <= date.to
    })
  }, [data, date])

  if(!hasCreatePermission){
    return (
      <NoPermission
        title="Expense Access Restricted"
        message="You don't have permission to view this expense. Please contact your administrator if you believe this is an error."
      />
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold">Expenses</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border-red-200"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            <span><u>A</u>dd Expense</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-2 gap-y-2 md:flex-nowrap md:items-center w-full">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            placeholder="Search expenses... (Press / or space to search)"
            className="pl-8"
            value={searchTerm}
            onChange={(e) => {setSearchTerm(e.target.value); setIsFilterActive(true)}}
          />
        </div>
        <div className="flex items-center min-w-[220px] gap-2">
          <DateRangePicker
            value={{from: date?.from, to: date?.to}}
            onChange={(range) => {
              setDate(range);
              setIsFilterActive(!!(range?.from || range?.to));
            }}
          />
            <Button
              variant="outline"
              onClick={clearDateFilter}
              title="Clear date filter"
              disabled={!isFilterActive}
              className="border-red-500 text-red-500 focus-visible:border-none  focus-visible:ring-red-500  hover:bg-red-500 hover:text-white"
            >
              Clear Filters
            </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Account</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {status === "loading" ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                </TableCell>
              </TableRow>
            ) : status === "error" ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-red-500">
                  Error: {error.message}
                </TableCell>
              </TableRow>
            ) : filteredExpenses.length > 0 ? (
              <>
                {filteredExpenses.map((expense) => (
                  <TableRow key={expense.id} className="hover:bg-blue-200 hover:border-blue-200">
                    <TableCell>{dateFormateDDMMYYYY(expense.date)}</TableCell>
                    <TableCell>{expense.description || "—"}</TableCell>
                    <TableCell>{expense.category}</TableCell>
                    <TableCell>{expense.account?.name || "—"}</TableCell>
                    <TableCell className="text-right">₹{expense.amount}</TableCell>
                  </TableRow>
                ))}
                <TableRow ref={ref}>
                  <TableCell colSpan={6} className="h-24 text-center">
                    {isFetchingNextPage ? (
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                    ) : hasNextPage ? (
                      "Load more"
                    ) : (
                      "No more expenses"
                    )}
                  </TableCell>
                </TableRow>
              </>
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-64 align-middle">
                  <div className="flex flex-col items-center justify-center w-full h-full">
                    <Receipt className="h-10 w-10 text-muted-foreground mb-2" />
                    <h3 className="text-lg font-medium mb-1">No expenses found</h3>
                    <p className="text-muted-foreground mb-3 text-sm">
                      {isFilterActive 
                        ? "No expenses match your search criteria. Try adjusting your filters."
                        : "You haven't added any expenses yet. Add your first expense to get started."}
                    </p>
                    {isFilterActive ? (
                      <Button variant="outline" size="sm" onClick={clearDateFilter} className="mx-auto">
                        <X className="h-4 w-4 mr-2" />
                        Clear Filters
                      </Button>
                    ) : (
                      <Button 
                        onClick={() => setIsModalOpen(true)}
                        className="mx-auto"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Expense
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <AddExpenseModal 
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </div>
  )
}

