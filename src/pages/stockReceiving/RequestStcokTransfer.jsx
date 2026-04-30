import { useState, useEffect, useRef } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { useParams, useNavigate } from "react-router-dom"
import { Loader2, X, Plus, Search, Package, Trash2, ShoppingCart, ArrowLeft } from "lucide-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { storeList, ProductStockList, getBarcodeById, createStockTransfer } from "@/services/api"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { useDebounce } from "@/hooks/useDebounce"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useStockTransfer } from "@/context/StockTransferContext"

// Validation schema
const stockTransferSchema = z.object({
  to_store_id: z.string().min(1, "Please select a store"),
  items: z.array(
    z.object({
      id: z.string().optional(),
      code: z.string().min(1, "Product code is required"),
      name: z.string().optional(),
      quantity: z.string().optional(),
      rate: z.string().optional(),
      amount: z.string().optional(),
      remarks: z.string().optional(),
    })
  ).min(1, "At least one product is required"),
  tax: z.string().optional(),
  remark: z.string().optional(),
})

export default function RequestStockTransfer() {
  const { storeId } = useParams()
  const { requestItems, updateRequestItems, resetRequestItems } = useStockTransfer()
  const [productSearchTerm, setProductSearchTerm] = useState("")
  const [showProductDropdown, setShowProductDropdown] = useState(false)
  const [activeItemIndex, setActiveItemIndex] = useState(null)
  const [selectedDropdownIndex, setSelectedDropdownIndex] = useState(0)
  const [scannerInput, setScannerInput] = useState("")
  const [isScannedProductLoading, setIsLoadingScannedProduct] = useState(false)
  const scannerInputRef = useRef(null)
  const productDropdownRef = useRef(null)
  const productInputRefs = useRef({})

  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const debouncedProductSearch = useDebounce(productSearchTerm, 300)

  const form = useForm({
    resolver: zodResolver(stockTransferSchema),
    defaultValues: {
      to_store_id: "",
      items: requestItems, // Initialize with request items from context
      tax: "0",
      remark: "",
    },
  })

  // Update context when form values change
  useEffect(() => {
    const subscription = form.watch((value) => {
      if (value.items) {
        updateRequestItems(value.items)
      }
    })
    return () => subscription.unsubscribe()
  }, [form.watch, updateRequestItems])

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  })

  const createTransferMutation = useMutation({
    mutationFn: (transferData) => createStockTransfer(storeId, transferData),
    onSuccess: () => {
      toast.success("Stock transfer request created successfully")
      resetRequestItems() // Reset request items in context
      form.reset({
        to_store_id: "",
        items: [],
        tax: "0",
        remark: "",
      })
      navigate(-1)
      queryClient.invalidateQueries(["stockTransfers", storeId])
    },
    onError: (error) => {
      toast.error(`Failed to create transfer request: ${error.message || "Unknown error"}`)
    },
  })

  return (
    <div className="space-y-2">
      <div className="flex justify-end gap-2">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => {
            resetRequestItems()
            form.reset({
              to_store_id: "",
              items: [],
              tax: "0",
              remark: "",
            })
            navigate(-1)
          }}
        >
          Clear
        </Button>
        <Button 
          type="submit" 
          disabled={createTransferMutation.isPending}
        >
          {createTransferMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Request...
            </>
          ) : (
            "Create Request"
          )}
        </Button>
      </div>
    </div>
  )
}