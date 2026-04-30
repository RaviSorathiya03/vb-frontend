import { getBillById } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";

export default function BillListOfStockTransfer({
  stockTransfer,
  hasReadPermission,
  hasReadPurchasePricePermission,
}) {
  const { storeId } = useParams();
  const navigate = useNavigate();

  return (
    <>
      <div className="mb-6 ">
        <h2 className="text-lg font-medium mb-3">Products </h2>
        <p className="text-sm text-gray-500 mb-3">
          Qty :{" "}
          {stockTransfer?.products?.reduce(
            (acc, product) => acc + product.quantity,
            0
          )}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse mb-6">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left py-2 px-3 border text-sm font-medium">
                  S.No
                </th>
                <th className="text-left py-2 px-3 border text-sm font-medium">
                  Product Code
                </th>
                <th className="text-left py-2 px-3 border text-sm font-medium">
                  Product Name
                </th>
                <th className="text-center py-2 px-3 border text-sm font-medium">
                  Quantity
                </th>
                {hasReadPurchasePricePermission && (
                  <th className="text-right py-2 px-3 border text-sm font-medium">
                    Rate
                  </th>
                )}
                {hasReadPurchasePricePermission && (
                  <th className="text-right py-2 px-3 border text-sm font-medium">
                    Amount
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {stockTransfer?.products?.length > 0 ? (
                stockTransfer?.products?.map((item, index) => (
                  <tr key={item.id || index} className="border-b">
                    <td className="py-2 px-3 border text-sm">{index + 1}</td>
                    <td
                      className="py-2 px-3 border text-sm hover:cursor-pointer hover:text-blue-500"
                      onClick={() => {
                        if (item.id) {
                          navigate(`/stores/${storeId}/inventory/${item.id}`);
                        }
                      }}
                    >
                      {item.code || item.product_code}
                    </td>
                    <td
                      className="py-2 px-3 border text-sm hover:cursor-pointer hover:text-blue-500"
                      onClick={() => {
                        if (item.id) {
                          navigate(`/stores/${storeId}/inventory/${item.id}`);
                        }
                      }}
                    >
                      {item.name || item.product_name}
                    </td>
                    <td className="py-2 px-3 border text-sm text-center">
                      {item.quantity || 1}
                    </td>
                    {hasReadPurchasePricePermission && (
                      <>
                        <td className="py-2 px-3 border text-sm text-right">
                          {(item.rate || item.price || 0).toFixed(2)}
                        </td>
                        <td className="py-2 px-3 border text-sm text-right">
                          {(item.amount || item.total || 0).toFixed(2)}
                        </td>
                      </>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-gray-500">
                    No items found in this bill
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
