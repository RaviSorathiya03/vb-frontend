"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Plus, X } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "../ui/textarea"

const CHARGE_TYPES = [
  "Service Charges",
  "Surcharges",
  "Convenience Fees",
  "Utility Charges",
  "Courier Charges",
  "Packing Charges",
]

export default function BillAdjustments({ register, errors, setValue, watch }) {
  const [chargeType, setChargeType] = useState("")
  const [chargeAmount, setChargeAmount] = useState("")

  // Get the current additional charges from the form
  const additionalCharges = watch("additional_charges") || []
  const cashDiscount = watch("cash_discount") || 0
  const discount = watch("discount") || 0

  // Add a new charge
  const addCharge = () => {
    if (!chargeType || !chargeAmount || isNaN(Number.parseFloat(chargeAmount))) return

    // Create a new array with the existing charges plus the new one
    const updatedCharges = [
      ...additionalCharges,
      {
        name: chargeType,
        amount: Number.parseFloat(chargeAmount),
      },
    ]

    // Update the form value
    setValue("additional_charges", updatedCharges)

    // Reset inputs
    setChargeType("")
    setChargeAmount("")
  }

  // Remove a charge
  const removeCharge = (index) => {
    const updatedCharges = [...additionalCharges]
    updatedCharges.splice(index, 1)
    setValue("additional_charges", updatedCharges)
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="cashDiscount" className="text-xs">
            Cash Discount
          </Label>
          <Input
            id="cashDiscount"
            type="number"
                       
            
            placeholder="0.00"
            className="h-8 text-sm"
            {...register("cash_discount")}
            // value={cashDiscount}
            onChange={(e) => setValue("cash_discount", e.target.value)}
          />
          {errors.cash_discount && <p className="text-xs text-destructive mt-1">{errors.cash_discount.message}</p>}
        </div>
        <div>
          <Label htmlFor="discount" className="text-xs">
            discount Adjustment(%)
          </Label>
          <Input
            id="discount"
            type="number"
            placeholder="0.00"
            className="h-8 text-sm"
            {...register("discount")}
            // value={discount}
            onChange={(e) => setValue("discount", e.target.value)}
          />
          {errors.discount && <p className="text-xs text-destructive mt-1">{errors.discount.message}</p>}
        </div>
      </div>

      {/* Additional Charges Section */}
      <div className="mt-4">
        <Label className="text-xs font-medium">Additional Charges</Label>

        <div className="flex gap-2 mt-1">
          <Select value={chargeType} onValueChange={setChargeType}>
            <SelectTrigger className="h-8 text-sm flex-1">
              <SelectValue placeholder="Select charge type" />
            </SelectTrigger>
            <SelectContent>
              {CHARGE_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="number"
            placeholder="Amount"
            className="h-8 text-sm w-24"
            value={chargeAmount}
            onChange={(e) => setChargeAmount(e.target.value)}
          />

          <Button
            type="button"
            size="sm"
            className="h-8 px-2"
            onClick={addCharge}
            disabled={!chargeType || !chargeAmount || additionalCharges.length >= 5}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {additionalCharges.length >= 5 && (
          <p className="text-xs text-amber-600 mt-1">Maximum of 5 additional charges allowed.</p>
        )}

        {/* Display added charges */}
        {additionalCharges.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {additionalCharges.map((charge, index) => (
              <Badge key={index} variant="secondary" className="px-2 py-1 text-xs">
                {charge.name}: ₹{charge.amount}
                <button
                  type="button"
                  className="ml-1 text-muted-foreground hover:text-destructive"
                  onClick={() => removeCharge(index)}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {/* Hidden input to register the additional charges with react-hook-form */}
        <input type="hidden" {...register("additional_charges")} />

        <div className="mt-4">
          <Label htmlFor="remarks" className="text-xs">
            Remarks
          </Label>
          <Textarea
            id="remarks"
            type="text"
            placeholder="Enter any remarks"
            className="h-20 text-sm"
            rows={4}
            {...register("remark")}
          />
          {errors.remark && <p className="text-xs text-destructive mt-1">{errors.remark.message}</p>}
        </div>
      </div>
    </>
  )
}
