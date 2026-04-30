import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AppProvider } from "./context/AppContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminLayout from "./components/layout/AdminLayout";
import ListStores from "./pages/admin/ListStores";
import ListManagers from "./pages/admin/managers/ListManagers";
import DetailsManager from "./pages/admin/managers/DetailsManager";
import ListProducts from "./pages/admin/products/ListProducts";
import DetailsProduct from "./pages/products/DetailsProduct";
import ListClients from "./pages/clients/ListClients";
import DetailsClient from "./pages/clients/DetailsClient";
import ListInventories from "./pages/inventory/ListInventories";
import ListExpenses from "./pages/expenses/ListExpenses";
import ListAccounts from "./pages/accounts/ListAccounts";
import ListBills from "./pages/bills/ListBills";
import SettingsPage from "./pages/settings/SettingsPage";
import ActiveUsersPage from "./pages/active-users/ActiveUsersPage";
import LoginPage from "./pages/auth/LoginPage";
import EmployeesPage from "./pages/employees/EmployeesPage";
import EmployeeDetailsPage from "./pages/employees/EmployeeDetailsPage";
import AttendancePage from "./pages/attendance/AttendancePage";
import OtpVerificationPage from "./pages/auth/OtpVerificationPage";
import { ReactQueryProvider } from "./lib/react-query";
import ListCategories from "./pages/category/ListCategories";
import StoreLayout from "./components/layout/StoreLayout";
import DetailsInventory from "./pages/inventory/DetailsInventory";
import DetailsAccount from "./pages/accounts/DetailsAccount";
import ListReminders from "./pages/reminder/ListReminders";
import NotFound from "./pages/notfound/NotFound";
import BarcodeScanner from "./pages/try/try";
import DetailsBill from "./pages/bills/DetailsBill";
import EditBill from "./pages/billing/EditBill";
import ListStockTransfers from "./pages/stockTransfer/ListStockTransfers";
import StockReceiving from "./pages/stockReceiving/ListStockReceiving";
import ListNotes from "./pages/notes/ListNotes";
import ListAllTransactions from "./pages/accounts/ListAllTransactions";
import ReceiptByTransaction from "./pages/accounts/ReceiptByTransaction";
import BillGeneratorSalesReturnAndPurchase from "./pages/billing/BillGeneratorForSalesReturnAndPurchase";
import BillGenerator from "./pages/billing/BillGeneratorForSalesAndPurchaseReturn";
import ListBillSelect from "./pages/billing/ListBillSelect";
import CreateStockTransfer from "./pages/stockTransfer/CreateStockTransfer";
import RequestStockTransfer from "./pages/stockReceiving/RequestStcokTransfer";
import StockTransferById from "./pages/stockTransfer/StockTransferById";
import StockReceivingById from "./pages/stockReceiving/StockReceivingById";
import EditStockTransfer from "./pages/stockTransfer/AEditStockTransfer";
import { BillProvider } from "@/context/BillContext";
import { StockTransferProvider } from "@/context/StockTransferContext";
import ListProductSchema from "./pages/product_schema/ListProductSchema";
import AddProductSchema from "./components/products/AddProductSchema";
import DetailsProductSchema from "./pages/product_schema/DetailsProductSchema";
import Dashboard from "./pages/dashboard/Dashboard";
import { ThemeProvider } from "./components/theme-provider";
import ListProductConverts from "./pages/product_convert/ListProductConverts";
import DetailsProductConvert from "./pages/product_convert/DetailsProductConvert";
import ListWhatsappDevices from "./pages/admin/whatsapp/ListWhatsappDevices";
import ScanWhatsappQR from "./pages/admin/whatsapp/ScanWhatsappQR";
import ListRawProducts from "./pages/admin/rawProduct/ListRawProducts";
import AdminDashboard from "./pages/admin/dashboard/Dashboard";
import DayBook from "./pages/accounts/DayBook";
import ClientCollection from "./pages/clients/ClientCollection";
import ListOrders from "./pages/orders/ListOrders";
import DetailsOrder from "./pages/orders/DetailsOrder";
import EditOrder from "./pages/orders/EditOrder";


function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify-otp" element={<OtpVerificationPage />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="store" element={<ListStores />} />
        <Route path="products" element={<ListProducts admin={true} />} />
        <Route
          path="products/:productId"
          element={<DetailsProduct admin={true} />}
        />

        <Route path="managers" element={<ListManagers />} />
        <Route path="managers/:id" element={<DetailsManager />} />
        <Route path="categories" element={<ListCategories />} />
        <Route path="whatsapp" element={<ListWhatsappDevices />} />
        <Route path="whatsapp/:whatsAppId" element={<ScanWhatsappQR />} />
        <Route path="raw-products" element={<ListRawProducts />} />
        <Route path="raw-products/:productId" element={<DetailsProduct />} />
      </Route>


      {/* Store Selection Page
      <Route path="/stores" element={<ListAccounts />} /> */}
      <Route path="/stores/:storeId" element={<StoreLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="clients" element={<ListClients type="customer" />} />
        <Route path="parties" element={<ListClients type="supplier" />} />
        <Route path="collections" element={<ClientCollection />} />
        <Route path="orders" element={<ListOrders />} />
        <Route path="orders/add" element={<EditOrder />} />
        <Route path="orders/:orderId" element={<DetailsOrder />} />
        <Route path="orders/edit/:orderId" element={<EditOrder />} />


        <Route
          path="parties/:clientId"
          element={<DetailsClient type="supplier" />}
        />
        <Route
          path="clients/:clientId"
          element={<DetailsClient type="customer" />}
        />

        <Route path="storesList" element={<ListClients type="store" />} />
        <Route
          path="storesList/:clientId"
          element={<DetailsClient type="store" />}
        />
        <Route path="accounts" element={<ListAccounts />} />
        <Route
          path="accounts/all-transactions"
          element={<ListAllTransactions />}
        />
        <Route
          path="accounts/all-transactions/:transactionId"
          element={<ReceiptByTransaction />}
        />
        <Route path="accounts/:accountId" element={<DetailsAccount />} />
        <Route path="accounts/day-book" element={<DayBook />} />
        <Route path="products" element={<ListProducts admin={false} />} />
        <Route
          path="products/:productId"
          element={<DetailsProduct admin={false} />}
        />
        <Route path="product-schema" element={<ListProductSchema />} />
        <Route path="product-schema/add" element={<AddProductSchema />} />
        <Route path="product-schema/:id/edit" element={<AddProductSchema />} />
        <Route
          path="product-schema/:productId"
          element={<DetailsProductSchema />}
        />

        <Route path="product-convert" element={<ListProductConverts />} />
        <Route
          path="product-convert/:product_conversion_id"
          element={<DetailsProductConvert />}
        />

        <Route path="bills" element={<ListBillSelect />} />
        <Route
          path="bills/Generate_sale"
          element={<BillGenerator invoiceType="sale" />}
        />
        <Route
          path="bills/Generate_sale_return"
          element={
            <BillGeneratorSalesReturnAndPurchase invoiceType="sale_return" />
          }
        />
        <Route
          path="bills/Generate_purchase"
          element={
            <BillGeneratorSalesReturnAndPurchase invoiceType="purchase" />
          }
        />
        <Route
          path="bills/Generate_purchase_return"
          element={<BillGenerator invoiceType="purchase_return" />}
        />
        <Route
          path="bills/edit/:transactionId"
          element={<EditBill invoiceType="bill" />}
        />
        <Route path="bills/:typeOfBill" element={<ListBills />} />
        <Route
          path="bills/:typeOfBill/:transactionId"
          element={<DetailsBill />}
        />

        <Route path="inventory" element={<ListInventories />} />
        <Route path="inventory/:inventoryId" element={<DetailsInventory />} />
        <Route path="inventory/stock-count/:inventoryId" element={<DetailsInventory stockCount={true} />} />

        <Route path="reminders" element={<ListReminders />} />
        <Route path="notes" element={<ListNotes />} />
        <Route path="expenses" element={<ListExpenses />} />
        <Route path="settings" element={<SettingsPage />} />
        {/* <Route path="active-users" element={<ActiveUsersPage />} /> */}
        <Route path="employees" element={<EmployeesPage />} />
        <Route path="employees/:id" element={<EmployeeDetailsPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="try" element={<BarcodeScanner />} />
        <Route path="stock-transfer" element={<ListStockTransfers />} />
        <Route
          path="stock-transfer/:stockTransferId"
          element={<StockTransferById />}
        />

        <Route path="stock-transfer/create" element={<CreateStockTransfer />} />
        <Route
          path="stock-transfer/request"
          element={<CreateStockTransfer flag="request" />}
        />
        <Route
          path="stock-transfer/edit/:stockTransferId"
          element={<EditStockTransfer />}
        />

        <Route path="stock-receiving" element={<StockReceiving />} />
        <Route
          path="stock-receiving/:stockReceivingId"
          element={<StockReceivingById />}
        />
        <Route
          path="stock-receiving/request"
          element={<RequestStockTransfer />}
        />

        <Route path="raw-products" element={<ListRawProducts />} />
        <Route path="raw-products/:productId" element={<DetailsProduct isRaw={true} />} />
      </Route>
      <Route path="*" element={<NotFound />} />

      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <StockTransferProvider>
      <BillProvider>

        <ReactQueryProvider>
          <ThemeProvider defaultTheme="light">
            <AppProvider>
              <Router>
                <SidebarProvider defaultOpen={true}>
                  <Toaster position="top-center" />
                  <AppRoutes />
                </SidebarProvider>
              </Router>
            </AppProvider>
          </ThemeProvider>
        </ReactQueryProvider>
      </BillProvider>
    </StockTransferProvider>
  );
}
