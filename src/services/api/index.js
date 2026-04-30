import { convertToFormData } from "@/utils/formateData";
import axios from "./httpRequest";

// region Auth
// ===================== Auth  =====================
export const getAuthUser = () => {
  const url = `/api/auth/user`;
  return axios({ method: "GET", url });
};
export const verifyOtp = (data) => {
  const url = `/api/verify-login`;
  return axios({ method: "POST", url, data });
};
export const resendOtp = (data) => {
  const url = `/api/resend-login-otp`;
  return axios({ method: "POST", url, data });
};
// region Store/root/Account
// ===================== Account  =====================
export const accountLogin = (data) => {
  const url = `/api/login`;
  return axios({ method: "POST", url, data });
};

export const logoutOtherDevices = (sessionId) => {
  const url = `/api/sessions/${sessionId}`;
  return axios({ method: "DELETE", url });
};

export const accountLogout = () => {
  const url = `/api/logout`;
  return axios({ method: "DELETE", url });
};
// end region

// region Store
// ===================== Store  =====================
export const storeList = () => {
  const url = `/api/stores`;
  return axios({ method: "GET", url });
};
export const storeById = (id) => {
  const url = `/api/stores/${id}`;
  return axios({ method: "GET", url });
};
export const createStore = (data) => {
  const url = `/api/stores`;

  return axios({ method: "POST", url, data });
};

export const LogoutHardFromSystem = () => {
  const url = `api/stores/is-black`;
  return axios({ method: "DELETE", url });
};
export const updateStore = (id, data) => {
  console.log("updateStore", id, data);
  const url = `/api/stores/${id}`;

  return axios({ method: "PUT", url, data });
};
export const deleteStore = (id) => {
  const url = `/api/stores/${id}`;
  return axios({ method: "DELETE", url });
};

export const getPermissions = () => {
  const url = `/api/permissions`;
  return axios({ method: "GET", url });
};
// end region

// region Manager
// ===================== Manager  =====================
export const userList = () => {
  const url = `/api/users`;
  return axios({ method: "GET", url });
};
export const userById = (id) => {
  const url = `/api/users/${id}`;
  return axios({ method: "GET", url });
};
export const createUser = (data) => {
  const url = `/api/users`;
  return axios({ method: "POST", url, data });
};
export const updateUser = (user_id, data) => {
  console.log("updateUser", user_id, data);
  const url = `/api/users/${user_id}`;
  return axios({ method: "PUT", url, data });
};
export const deleteUser = (id) => {
  const url = `/api/users/${id}`;
  return axios({ method: "DELETE", url });
};

export const updateUserPermissions = (user_id, data) => {
  const url = `/api/users/${user_id}/permissions`;
  return axios({ method: "PUT", url, data });
};

// region Clients(parties)
// ===================== Clients(parties)  =====================
export const createClient = (storeId, data) => {
  const url = `/api/stores/${storeId}/parties`;
  return axios({ method: "POST", url, data });
};

export const updateClient = (storeId, id, data) => {
  const url = `/api/parties/${id}`;
  return axios({ method: "PUT", url, data });
};

export const deleteClient = (id) => {
  const url = `/api/parties/${id}`;
  return axios({ method: "DELETE", url });
};

export const clientList = (storeId, params) => {
  const url = `/api/stores/${storeId}/parties`;
  return axios({ method: "GET", url, params });
};

export const clientById = (id) => {
  const url = `/api/parties/${id}`;
  return axios({ method: "GET", url });
};

export const getClientViseCategoryList = (id) => {
  const url = `/api/parties/${id}/category-wise-profit`;
  return axios({ method: "GET", url });
};

export const updatePartyAppAllow = (id, data) => {
  const url = `/api/parties/${id}/app-allow`;
  return axios({ method: "PATCH", url, data });
};
// end region

// region Product
// ===================== Product  =====================
export const createProduct = (data) => {
  const url = `/api/products`;
  return axios({ method: "POST", url, data });
};

export const productById = (id) => {
  const url = `/api/products/${id}`;
  return axios({ method: "GET", url });
};
export const updateProduct = (id, data) => {
  const url = `/api/products/${id}`;
  return axios({ method: "PUT", url, data });
};
export const productList = (params) => {
  const url = `/api/products`;
  console.log("productList", params);
  return axios({ method: "GET", url, params });
};
export const productDetailsById = (id) => {
  const url = `/api/products/${id}`;
  return axios({ method: "GET", url });
};
export const ProductStockList = (storeId, params) => {
  const url = `/api/stores/${storeId}/inventories`;
  return axios({ method: "GET", url, params });
};
export const deleteProductStock = (id, data) => {
  const url = `/api/products/${id}/inventory`;
  return axios({ method: "DELETE", url, data });
};

export const createProductSchema = (data) => {
  const url = `/api/product-schemas`;
  console.log(data, "data");
  return axios({ method: "POST", url, data });
};

export const getProductSchemaList = (params) => {
  const url = `/api/product-schemas`;
  return axios({ method: "GET", url, params });
};

export const getProductSchemaById = (product_id) => {
  const url = `/api/product-schemas/${product_id}`;
  return axios({ method: "GET", url });
};

export const updateProductSchema = (product_id, data) => {
  const url = `/api/product-schemas/${product_id}`;
  return axios({ method: "PUT", url, data });
};

export const getProductConvertList = (params) => {
  const url = `/api/product-conversions`;
  return axios({ method: "GET", url, params });
};

export const deleteProductSchema = (schema_id) => {
  const url = `/api/product-schemas/${schema_id}`;
  return axios({ method: "DELETE", url });
};

export const getProductConvertById = (product_conversion_id) => {
  const url = `/api/product-conversions/${product_conversion_id}`;
  return axios({ method: "GET", url });
};

export const createProductConvert = (data) => {
  const url = `/api/product-conversions`;
  return axios({ method: "POST", url, data });
};

export const updateProductConvert = (product_conversion_id, data) => {
  const url = `/api/product-conversions/${product_conversion_id}`;
  return axios({ method: "PUT", url, data });
};

export const deleteProductConvert = (product_conversion_id) => {
  const url = `/api/product-conversions/${product_conversion_id}`;
  return axios({ method: "DELETE", url });
};

export const deleteProduct = (id) => {
  const url = `/api/products/${id}`;
  return axios({ method: "DELETE", url });
};

export const uploadProductPhoto = (id, data) => {
  const url = `/api/products/${id}/images`;
  return axios({ method: "POST", url, data });
};

export const deleteProductPhoto = (id, imageId) => {
  const url = `/api/products/${id}/images/${imageId}`;
  return axios({ method: "DELETE", url });
};

export const setProductPriority = (id, data) => {
  const url = `/api/products/${id}/priority`;
  return axios({ method: "PATCH", url, data });
};

// end region

// region Inventory
// ===================== Inventory  =====================
export const addProductStock = (storeId, data) => {
  const url = `/api/stores/${storeId}/inventories`;
  return axios({ method: "POST", url, data });
};
export const inventoryList = (storeId) => {
  const url = `/api/stores/${storeId}/inventories`;
  return axios({ method: "GET", url });
};
export const inventoryById = (id) => {
  const url = `/api/inventories/${id}`;
  return axios({ method: "GET", url });
};
export const createInventory = (data) => {
  const url = `/api/inventories`;
  return axios({ method: "POST", url, data });
};
export const updateInventory = (storeId, data) => {
  const url = `/api/stores/${storeId}/inventories`;
  return axios({ method: "PUT", url, data });
};
export const adjustInventory = (id, data) => {
  const url = `/api/inventory-transactions`;
  return axios({ method: "POST", url, data });
};

export const updateMaxQuantity = (storeId, data) => {
  const url = `/api/stores/${storeId}/inventories/max-quantity`;
  return axios({ method: "PUT", url, data });
};

export const updateMaxOrderQuantityPercent = (storeId, data) => {
  const url = `/api/stores/${storeId}/inventories/max-order-quantity-percent`;
  return axios({ method: "PUT", url, data });
};

export const getInventoryItemById = (id) => {
  const url = `/api/products/${id}`;

  return axios({ method: "GET", url });
};

export const getInventoryTransactions = (storeId, id, params) => {
  const url = `/api/inventory-transactions`;
  const newParams = {
    store_id: storeId,
    product_id: id,
    ...params,
  };
  console.log("newParams", newParams);
  return axios({ method: "GET", url, params: newParams });
};

// region Product category
// ===================== Product category  =====================
export const productCategoryList = () => {
  const url = `/api/product-categories`;
  return axios({ method: "GET", url });
};

export const createProductCategory = (data) => {
  const url = `/api/product-categories`;
  return axios({ method: "POST", url, data });
};

export const updateProductCategory = (id, data) => {
  const url = `/api/product-categories/${id}`;
  return axios({ method: "PUT", url, data });
};

export const deleteProductCategory = (id) => {
  const url = `/api/product-categories/${id}`;
  return axios({ method: "DELETE", url });
};
// end region

// region Bill
// ===================== Bill  =====================
export const billList = (storeId, params) => {
  const url = `/api/stores/${storeId}/transactions`;
  return axios({ method: "GET", url, params });
};

export const saveBill = (id, data) => {
  const url = `/api/stores/${id}/transactions`;
  console.log("saveBill", id, data);
  return axios({ method: "POST", url, data });
};

export const updateBill = (id, data) => {
  const url = `/api/transactions/${id}`;
  return axios({ method: "PUT", url, data });
};

export const getBillById = (id) => {
  const url = `/api/transactions/${id}`;
  return axios({ method: "GET", url });
};

export const deleteBill = (id) => {
  const url = `/api/transactions/${id}`;
  return axios({ method: "DELETE", url });
};

export const acceptTransaction = (id) => {
  const url = `/api/transactions/${id}/accept`;
  return axios({ method: "POST", url });
};

export const rejectTransaction = (id) => {
  const url = `/api/transactions/${id}/reject`;
  return axios({ method: "POST", url });
};

export const generateSaleBill = (id) => {
  const url = `/api/transactions/${id}/generate-sale-bill`;
  return axios({ method: "POST", url });
};

export const updateTransactionStatus = (id, data) => {
  const url = `/api/transactions/${id}/status`;
  return axios({ method: "PUT", url, data });
};

// end region

// region Order
// ===================== Order  =====================
export const orderList = (storeId, params) => {
  const url = `/api/stores/${storeId}/orders`;
  return axios({ method: "GET", url, params });
};

export const createOrder = (storeId, data) => {
  const url = `/api/stores/${storeId}/orders`;
  return axios({ method: "POST", url, data });
};

export const getOrderById = (id) => {
  const url = `/api/orders/${id}`;
  return axios({ method: "GET", url });
};

export const updateOrder = (id, data) => {
  const url = `/api/orders/${id}`;
  return axios({ method: "PUT", url, data });
};

export const acceptOrder = (id) => {
  const url = `/api/orders/${id}/accept`;
  return axios({ method: "POST", url });
};

export const rejectOrder = (id) => {
  const url = `/api/orders/${id}/reject`;
  return axios({ method: "POST", url });
};

export const generateOrderSaleBill = (id) => {
  const url = `/api/orders/${id}/generate-sale-bill`;
  return axios({ method: "POST", url });
};

export const updateOrderStatus = (id, data) => {
  const url = `/api/orders/${id}/status`;
  return axios({ method: "PUT", url, data });
};

// end region

// region Payment
// ===================== Payment  =====================
export const paymentHistoryListByClientId = (id) => {
  const url = `/api/accounts/${id}/transactions`;
  return axios({ method: "GET", url });
};

export const createPayment = (id, data) => {
  const url = `/api/accounts/${id}/transactions`;
  return axios({ method: "POST", url, data });
};

export const updatePayment = (id, data) => {
  const url = `/api/accounts/${id}`;
  return axios({ method: "PUT", url, data });
};

export const deletePayment = (id) => {
  const url = `/api/accounts/${id}`;
  return axios({ method: "DELETE", url });
};
// end region

// region Notes
// ===================== Notes  =====================
export const noteList = (storeId) => {
  const url = `/api/stores/${storeId}/notes`;
  return axios({ method: "GET", url });
};

export const createNote = (storeId, data) => {
  const url = `/api/stores/${storeId}/notes`;
  return axios({ method: "POST", url, data });
};

export const noteById = (id) => {
  const url = `/api/notes/${id}`;
  return axios({ method: "GET", url });
};

export const updateNote = (id, data) => {
  const url = `/api/notes/${id}`;
  return axios({ method: "PUT", url, data });
};

export const deleteNote = (id) => {
  const url = `/api/notes/${id}`;
  return axios({ method: "DELETE", url });
};
// end region

//region Bank Account
export const createBankAccount = (storeId, data) => {
  const url = `/api/stores/${storeId}/accounts`;
  return axios({ method: "POST", url, data });
};

export const listBankAccount = (storeId) => {
  const url = `/api/stores/${storeId}/accounts`;
  return axios({ method: "GET", url });
};

export const getAllTransactions = (storeId, params) => {
  const url = `/api/stores/${storeId}/all-transactions`;
  return axios({ method: "GET", url, params });
};

export const getTransactionById = (id) => {
  const url = `/api/account-transactions/${id}`;
  return axios({ method: "GET", url });
};

export const makeTransactionInBankAccount = (accountId, data) => {
  const url = `/api/accounts/${accountId}`;
  return axios({ method: "POST", url, data });
};

export const getAccountTransactions = (params) => {
  console.log(params, "params");
  const url = `/api/account-transactions`;
  return axios({ method: "GET", url, params });
};

export const addClientTransaction = (partyId, data) => {
  const url = `/api/parties/${partyId}/transactions`;
  return axios({ method: "POST", url, data });
};
export const getClientTransactionById = (partyId, params) => {
  const url = `/api/parties/${partyId}/transactions`;
  return axios({ method: "GET", url, params });
};
export const getClientTransactionDataForExcelOrPdf = (partyId, params) => {
  const url = `/api/parties/${partyId}/transactions-data-for-excel-or-pdf`;
  return axios({ method: "GET", url, params });
};
export const getAccountById = (accountId) => {
  const url = `/api/accounts/${accountId}`;
  return axios({ method: "GET", url });
};
export const getTransactionsByAccountId = (accountId, params) => {
  const url = `/api/accounts/${accountId}/transactions`;
  return axios({ method: "GET", url, params });
};

export const addTransactionsDirectAccount = (accountId, data) => {
  const url = `/api/accounts/${accountId}/transactions`;
  return axios({ method: "POST", url, data });
};

export const updateBankAccount = (accountId, data) => {
  const url = `/api/accounts/${accountId}`;
  return axios({ method: "PUT", url, data });
};

export const getDayBookTransactions = (storeId, params) => {
  const url = `/api/stores/${storeId}/day-book`;
  return axios({ method: "GET", url, params });
};

export const deleteTransaction = (id) => {
  const url = `/api/account-transactions/${id}`;
  return axios({ method: "DELETE", url });
};
// end region

// region Reminder

export const createReminder = (storeId, data) => {
  const url = `/api/stores/${storeId}/reminders`;
  return axios({ method: "POST", url, data });
};
export const updateReminder = (id, data) => {
  const url = `/api/reminders/${id}`;
  return axios({ method: "PUT", url, data });
};
export const deleteReminder = (id) => {
  const url = `/api/reminders/${id}`;
  return axios({ method: "DELETE", url });
};
export const getReminderById = (id) => {
  const url = `/api/reminders/${id}`;
  return axios({ method: "GET", url });
};
export const listReminders = (storeId) => {
  const url = `/api/stores/${storeId}/reminders`;
  return axios({ method: "GET", url });
};

// end region

// region Barcode
// ===================== Barcode  =====================
export const generateBarcode = (data) => {
  const url = `/api/barcodes`;
  return axios({ method: "POST", url, data });
};

export const getBarcodeById = (storeId, id) => {
  const url = `/api/barcodes/${id}`;
  const params = {
    store_id: storeId,
  };
  return axios({ method: "GET", url, params });
};

export const deleteBarcode = (id) => {
  const url = `/api/barcodes/${id}`;
  return axios({ method: "DELETE", url });
};

export const listBarcodes = (productId) => {
  const url = `/api/barcodes`;
  const params = {
    product_id: productId,
  };
  return axios({ method: "GET", url, params });
};

// end region

// region Expense
// ===================== Expense  =====================
export const getExpenseList = (storeId, params) => {
  const url = `/api/stores/${storeId}/expenses`;
  return axios({ method: "GET", url, params });
};
// end region

// region Stock Transfer
export const createStockTransfer = (storeId, data) => {
  const url = `/api/stores/${storeId}/stock-transfers`;
  return axios({ method: "POST", url, data });
};
export const listStockTransfer = (storeId) => {
  const url = `/api/stores/${storeId}/stock-transfers`;
  return axios({ method: "GET", url });
};
export const getStockTransferById = (id) => {
  const url = `/api/stock-transfers/${id}`;
  return axios({ method: "GET", url });
};

export const updateStockTransferStatus = (id, data) => {
  const url = `/api/stock-transfers/${id}`;
  return axios({ method: "POST", url, data });
};

export const updateStockTransfer = (id, data) => {
  const url = `/api/stock-transfers/${id}`;
  return axios({ method: "PUT", url, data });
};

export const deleteStockTransferById = (id) => {
  const url = `/api/stock-transfers/${id}`;
  return axios({ method: "DELETE", url });
};
// end region

// region Whatsapp
// ===================== Whatsapp  =====================
export const getWhatsappList = () => {
  const url = `/api/whatsapp`;
  return axios({ method: "GET", url });
};
export const activeWhatsapp = (id) => {
  const url = `/api/whatsapp/${id}/activate`;
  return axios({ method: "POST", url });
};
export const inactiveWhatsapp = (id) => {
  const url = `/api/whatsapp/${id}`;
  return axios({ method: "D", url });
};
export const addWhatsapp = (data) => {
  const url = `/api/whatsapp`;
  return axios({ method: "POST", url, data });
};

export const updateWhatsapp = (id, data) => {
  const url = `/api/whatsapp/${id}`;
  return axios({ method: "PUT", url, data });
};
export const sendWhatsappFile = (id, data) => {
  const url = `/api/parties/${id}/send-file`;
  const headers = {
    "Content-Type": "multipart/form-data",
  };
  return axios({
    method: "POST",
    url,
    data,
    headers,
    data: convertToFormData(data),
  });
};
export const sendWhatsappMessage = (id, data) => {
  const url = `/api/parties/${id}/send-message`;
  return axios({ method: "POST", url, data });
};
export const deleteWhatsapp = (id) => {
  const url = `/api/whatsapp/${id}`;
  return axios({ method: "DELETE", url });
};
// end region

// region meta
export const partySearch = (params) => {
  const url = `/api/meta/search-all-store-parties`;
  return axios({ method: "GET", url, params });
};

// end region

// region fileLogo

export const uploadFileLogo = (data) => {
  const url = `/api/files/uploads`;

  return axios({ method: "POST", url, data });
};

// region Employee
// ===================== Employee  =====================
export const getEmployeeList = (storeId) => {
  const url = `/api/stores/${storeId}/employees`;
  return axios({ method: "GET", url });
};
export const createEmployee = (storeId, data) => {
  const url = `/api/stores/${storeId}/employees`;
  return axios({ method: "POST", url, data });
};
export const updateEmployee = (id, data) => {
  const url = `/api/employees/${id}`;
  return axios({ method: "PUT", url, data });
};
export const getEmployeeById = (id) => {
  const url = `/api/employees/${id}`;
  return axios({ method: "GET", url });
};
export const getEmployeeAttendance = (id, params) => {
  const url = `/api/employees/${id}/attendance`;
  return axios({ method: "GET", url, params });
};
export const postAttendance = (id, data) => {
  const url = `/api/employees/${id}/attendance`;
  return axios({ method: "POST", url, data });
};

export const deleteAttendance = (id, data) => {
  const url = `/api/employees/${id}/attendance`;
  return axios({ method: "DELETE", url, data });
};

export const getEmployeeTransactions = (id, params) => {
  const url = `/api/employees/${id}/transactions`;
  return axios({ method: "GET", url, params });
};

export const getPartyCsvList = (storeId, params) => {
  const url = `/api/stores/${storeId}/export-party-csv`;
  return axios({ method: "GET", url, params });
};
// end region

// region Attendance
// ===================== Attendance  =====================
export const getAttendanceList = (storeId) => {
  const url = `/api/stores/${storeId}/attendances`;
  return axios({ method: "GET", url });
};
export const saveAttendance = (storeId, data) => {
  const url = `/api/stores/${storeId}/attendances`;
  return axios({ method: "POST", url, data });
};

export const multipleAttendance = (data) => {
  const url = `/api/employees/multiple-attendance`;
  return axios({ method: "POST", url, data });
};

export const getDailyAttendance = (storeId, date) => {
  const params = {
    store_id: storeId,
    date: date,
  };
  const url = `/api/employees/daily-attendance`;
  return axios({ method: "GET", url, params });
};
// end region

// region Admin Analytics
export const getAdminAnalyticsMeta = () => {
  const url = `/api/analytics/meta`;
  return axios({ method: "GET", url });
};

export const getTopProducts = () => {
  const url = `/api/analytics/top-products`;
  return axios({ method: "GET", url });
};

export const getTopMonthlyProducts = (params) => {
  const url = `/api/analytics/top-monthly-products`;
  return axios({ method: "GET", url, params });
};

// end region

// region Store Dashboard
export const getStoreMeta = (storeId) => {
  const url = `/api/stores/${storeId}/analytics/meta`;
  return axios({ method: "GET", url });
};

export const getStoreMonthlyMeta = (params) => {
  const url = `/api/stores/${params.storeId}/analytics/monthly-meta`;
  delete params.storeId;
  return axios({ method: "GET", url, params });
};

export const getStoreTopProducts = (params) => {
  const url = `/api/stores/${params.storeId}/analytics/top-products`;
  delete params.storeId;
  return axios({ method: "GET", url });
};

export const getStoreTopMonthlyProducts = (params) => {
  const url = `/api/stores/${params.storeId}/analytics/monthly-top-products`;
  delete params.storeId;
  return axios({ method: "GET", url, params });
};

export const getStoreTopClients = (params) => {
  const url = `/api/stores/${params.storeId}/analytics/top-parties`;
  delete params.storeId;
  return axios({ method: "GET", url });
};

export const getStoreTopMonthlyClients = (params) => {
  const url = `/api/stores/${params.storeId}/analytics/monthly-top-parties`;
  delete params.storeId;
  return axios({ method: "GET", url, params });
};

export const getStoreCategorySales = (params) => {
  const url = `/api/stores/${params.storeId}/analytics/category-sales`;
  delete params.storeId;
  return axios({ method: "GET", url });
};
// endregion
// region Arrival
// ===================== Arrival  =====================
export const createArrival = (storeId, data) => {
  const url = `/api/arrivals/${storeId}`;
  return axios({ method: "POST", url, data });
};

export const quickArrival = (storeId, data) => {
  const url = `/api/arrivals/quick/${storeId}`;
  return axios({ method: "POST", url, data });
};
// end region
