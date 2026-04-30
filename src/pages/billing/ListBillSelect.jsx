import { useEffect, useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const billingOptions = [
  {
    title: "Sale",
    href: "sale",
  },
  {
    title: "Sale Return",
    href: "sale-return",
  },
  {
    title: "Purchase",
    href: "purchase",
  },
  {
    title: "Purchase Return",
    href: "purchase-return",
  },
]

export default function Billing() {
  const navigate = useNavigate()
  const location = useLocation()
  const [selectedOption, setSelectedOption] = useState("")

  const handleOptionChange = (value) => {
    setSelectedOption(value)
    navigate(value)
  }

  useEffect(()=>{
    navigate("sale");
  },[])

  return (
    <div className="container mx-auto p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Please select bill type</h1>
        <div className="w-[200px]">
          <Select value={selectedOption} onValueChange={handleOptionChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {billingOptions.map((option) => (
                <SelectItem key={option.href} value={option.href}>
                  {option.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Content will be rendered based on the selected route */}
      <div className="mt-6">
        {/* Your route-specific content will be rendered here */}
      </div>
    </div>
  )
}
