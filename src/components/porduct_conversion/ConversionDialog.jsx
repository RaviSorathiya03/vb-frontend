import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import SelectProductSchema from "../shared/select-product-schema";
import { useCreateProductConvert } from "@/hooks/use-product-convert";
import { useProductSchemaDetail } from "@/hooks/use-product-schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

const convertSchema = z.object({
  product_schema_id: z.string().uuid('Product schema is required'),
  quantity: z.string()
    .nonempty("Quantity is required")
    .regex(/^\d*\.?\d*$/, "Please enter a valid number")
    .transform((val) => (val === "" ? "0" : val))
    .refine((val) => parseFloat(val) > 0, {
      message: "Quantity must be greater than zero",
    }),
  remark: z.string().optional().nullable(),
});

export function ConvertProductSchemaDialog({ open, onOpenChange, storeId }) {
  const updateProductSchemaQuery = useCreateProductConvert();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    trigger,
    watch,
  } = useForm({
    resolver: zodResolver(convertSchema),
    defaultValues: {
      product_schema_id: "",
      remark: "",
    },
  });
  const {data: productSchema} = useProductSchemaDetail(watch("product_schema_id"))

  const onSubmit = (data) => {
    updateProductSchemaQuery.mutate({
      product_schema_id: data.product_schema_id,
      store_id: storeId,
      quantity: data.quantity,
      remark: data.remark,
    },{
      onSuccess: () => {
        reset();
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[90vw] md:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Convert Product Schema</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <div className="space-y-2">
            <Label htmlFor="product_schema">Product Schema</Label>
            <SelectProductSchema
              onChange={(value) => setValue("product_schema_id", value.id)}
              onProductSelect={async (value) => {
                setValue("product_schema_id", value.id)
                await trigger("product_schema_id")
              }}
              placeholder="Select a schema"
              className="w-full"
            />
            {errors.product_schema_id && (
              <p className="text-sm text-red-500">
                {errors.product_schema_id.message}
              </p>
            )}
          </div>

          {productSchema?.items && productSchema.items.length > 0 && (
            <Card className="w-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Items ({productSchema.items.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[200px] overflow-y-auto">
                  {productSchema.items.map((item, index) => (
                    <div key={item.product_id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{index + 1}</Badge>
                        <div>
                          <p className="font-medium">{item.product?.name || "Unknown Product"}</p>
                        </div>
                      </div>
                      <Badge variant="outline">Qty: {item.quantity}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              placeholder="0"
              {...register("quantity")}
            />
            {errors.quantity && (
              <p className="text-sm text-red-500">
                {errors.quantity.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="remark">Remark (Optional)</Label>
            <Textarea
              id="remark"
              placeholder="Add any additional notes..."
              {...register("remark")}
            />
            {errors.remark && (
              <p className="text-sm text-red-500">
                {errors.remark.message}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Convert</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}