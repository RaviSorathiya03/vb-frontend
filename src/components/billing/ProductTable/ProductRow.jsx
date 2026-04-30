"use client"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"
import { Search, Trash2, X } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Product row component for the product table
 */
export default function ProductRow({
  index,
  field,
  register,
  setValue,
  getValues,
  errors,
  isOutOfStock,
  onProductSearch,
  onProductCodeSearch,
  onRemove,
  onFocus,
  onKeyDown,
  onQuantityChange,
  onRateChange,
  onClearProduct,
  setProductInputRef,
}) {
  return (
    <TableRow
      className={cn("border-b", isOutOfStock && "bg-red-50", getValues(`items.${index}.id`) && "bg-slate-50/50")}
    >
      <TableCell className="font-medium py-1">{index + 1}</TableCell>
      <TableCell className="py-1">
        <Input
          placeholder="Code"
          className="h-8"
          {...register(`items.${index}.code`)}
          onChange={(e) => {
            setValue(`items.${index}.code`, e.target.value)
          }}
          onBlur={(e) => {
            onProductCodeSearch(index, e.target.value)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              onProductCodeSearch(index, e.target.value)
            }
          }}
        />
      </TableCell>
      <TableCell className="relative py-1">
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              {...register(`items.${index}.name`)}
              placeholder="Search products..."
              className={cn("pl-9 pr-8", errors.items?.[index]?.name && "border-red-500")}
              ref={(el) => setProductInputRef(index, el)}
              onFocus={() => onFocus(index)}
              onChange={(e) => {
                setValue(`items.${index}.name`, e.target.value)
                onProductSearch(e.target.value, index)
              }}
              onKeyDown={(e) => onKeyDown(e, index)}
            />
            {getValues(`items.${index}.name`) && (
              <button
                type="button"
                className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600"
                onClick={() => onClearProduct(index)}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <input type="hidden" {...register(`items.${index}.id`)} />
        </div>
      </TableCell>
      <TableCell className="text-center py-1">
        <Input
          id={`quantity-${index}`}
          type="number"
                       
          min="1"
          {...register(`items.${index}.quantity`, {
            onChange: (e) => onQuantityChange(index, e.target.value),
          })}
          className="h-8 text-center"
        />
        {isOutOfStock && <div className="text-xs text-red-600 font-medium mt-1">Out of stock!</div>}
      </TableCell>
      <TableCell className="text-right py-1">
        <Input
          id={`rate-${index}`}
          type="number"
                       
          
          {...register(`items.${index}.rate`, {
            onChange: (e) => onRateChange(index, e.target.value),
          })}
          className="h-8 text-right"
        />
      </TableCell>
      <TableCell className="text-right py-1">
        <Input
          type="text"
          {...register(`items.${index}.amount`)}
          className="h-8 text-right bg-slate-50 font-medium"
          readOnly
        />
      </TableCell>
      <TableCell className="py-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(index)}
          disabled={index === 0 && getValues("items").length === 1}
          className="h-9 w-9 text-slate-400 hover:text-red-500"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  )
}
