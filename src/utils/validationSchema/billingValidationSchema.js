import { z } from "zod";

const billItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Item name is required"),
  code: z.string().min(1, "Item code is required"),
  rate: z.string().min(1, "Item rate is required"),
  quantity: z.union([
    z.string().min(1, "Quantity is required").regex(/^\d+(\.\d+)?$/, "Must be a valid number"),
    z.number().nonnegative("Must be a valid number")
  ]),
  rate: z.union([
    z.string().regex(/^\d+(\.\d+)?$/, "Must be a valid price"),
    z.number().nonnegative("Must be a valid price")
  ]),
  amount: z.string().optional(),
});


const additionalChargeSchema = z.object({
  name: z.string().min(1, "Charge name is required"),
  amount: z.union([
    z.string().regex(/^\d+(\.\d{1,2})?$/, "Must be a valid amount"),
    z.number().nonnegative("Must be a valid amount")
  ])
});

const billSchema = z.object({
  clientName: z.string().min(2, "Client name is required"),
  clientPhone: z.string().min(10, "Valid phone number is required"),
  type: z.enum(["sale", "sale_return", "purchase", "purchase_return"]),
  items: z.array(billItemSchema).min(1, "At least one item is required"),
  cashDiscount: z
    .string()
    .regex(/^-?\d+(\.\d{1,2})?$/, "Must be a valid amount")
    .default("0"),
  taxAdjustment: z
    .string()
    .regex(/^-?\d+(\.\d{1,2})?$/, "Must be a valid amount")
    .default("0"),
  additional_charges: z.array(additionalChargeSchema).default([]),
  expenses: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Must be a valid amount")
    .default("0"),
  expenseNote: z.string().optional().default(""),
  remark: z.string().optional().default(""),
  status: z.enum(["pending", "accept", "reject", "out_for_delivery", "delivered", "cancelled"]).optional(),
  date: z.date().optional(),
});


export default billSchema;