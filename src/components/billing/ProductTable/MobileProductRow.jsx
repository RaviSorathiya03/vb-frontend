"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Mobile product row component for the product table
 */
export default function MobileProductRow({
  index,
  field,
  register,
  setValue,
  getValues,
  isOutOfStock,
  onProductSearch,
  onProductCodeSearch,
  onRemove,
  onFocus,
  onKeyDown,
  onQuantityChange,
  onRateChange,
  setProductInputRef,
}) {
  return (
    <div
      className={cn(
        "p-3 border-b space-y-2",
        isOutOfStock && "bg-red-50",
        getValues(`items.${index}.id`) && "bg-slate-50/50",
      )}
    >
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <div className="h-6 w-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-medium mr-2">
            {index + 1}
          </div>
          <h4 className="font-medium truncate max-w-[180px]">{getValues(`items.${index}.name`) || "Select product"}</h4>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(index)}
          disabled={index === 0 && getValues("items").length === 1}
          className="h-8 w-8 text-slate-400 hover:text-red-500"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          {...register(`items.${index}.name`)}
          placeholder="Search products..."
          className="pl-9"
          ref={(el) => setProductInputRef(index, el)}
          onFocus={() => onFocus(index)}
          onChange={(e) => {
            setValue(`items.${index}.name`, e.target.value)
            onProductSearch(e.target.value, index)
          }}
          onKeyDown={(e) => onKeyDown(e, index)}
        />
        <input type="hidden" {...register(`items.${index}.id`)} />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <div className="text-xs font-medium text-slate-500 mb-1">Code</div>
          <Input
            placeholder="Code"
            {...register(`items.${index}.code`)}
            onChange={(e) => {
              setValue(`items.${index}.code`, e.target.value)
            }}
            onBlur={(e) => {
              onProductCodeSearch(index, e.target.value)
            }}
          />
        </div>
        <div>
          <div className="text-xs font-medium text-slate-500 mb-1">Quantity</div>
          <Input
            id={`quantity-mobile-${index}`}
            type="number"
                       
            min="1"
            {...register(`items.${index}.quantity`, {
              onChange: (e) => onQuantityChange(index, e.target.value),
            })}
          />
        </div>
        <div>
          <div className="text-xs font-medium text-slate-500 mb-1">Rate</div>
          <Input
            id={`rate-mobile-${index}`}
            type="number"
                       
            
            {...register(`items.${index}.rate`, {
              onChange: (e) => onRateChange(index, e.target.value),
            })}
          />
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div>
          {isOutOfStock && (
            <Badge variant="destructive" className="text-xs">
              Out of stock!
            </Badge>
          )}
        </div>
        <div className="flex items-center">
          <span className="text-xs font-medium text-slate-500 mr-2">Amount:</span>
          <span className="font-medium">₹{getValues(`items.${index}.amount`) || "0.00"}</span>
        </div>
      </div>
    </div>
  )
}
