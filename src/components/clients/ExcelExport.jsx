import * as XLSX from 'xlsx';
import { dateFormateDDMMYYYY } from '@/utils/customeDateFormate';

const ExcelExport = ({
  clientId,
  storeId,
  clientName,
  dateRange,
  filters,
  getClientTransactionDataForExcelOrPdf,
  formatBillNumber,
  getAccountYear
}) => {
  const exportToExcel = async () => {
    try {
      // Get all transactions without pagination for export
      const params = { store_id: storeId };

      if (dateRange?.from && dateRange?.to) {
        params.from = dateRange.from.toISOString();
        params.to = dateRange.to.toISOString();
      }

      if (filters.type !== "all") {
        params.type = filters.type;
      }
      if (filters.category !== "all") {
        params.category = filters.category;
      }

      const response = await getClientTransactionDataForExcelOrPdf(clientId, params);

      if (response && response.length > 0) {
        // Prepare data for Excel
        const excelData = response.map((transaction, index) => ({
          'Sr. No.': index + 1,
          'Receipt No.': transaction._type === "transaction"
            ? formatBillNumber(transaction)
            : `AT/${getAccountYear(transaction.date || transaction.created_at)}/${transaction.serial_number}`,
          'Date': dateFormateDDMMYYYY(transaction.date),
          'Category': transaction.category?.charAt(0).toUpperCase() + transaction.category?.slice(1),
          'Account': transaction.account?.name || '-',
          'Credit': transaction.type === "credit" ? (transaction.amount || 0) : 0,
          'Debit': transaction.type === "debit" ? (transaction.amount || 0) : 0,
          'Balance': transaction.closing_balance || 0,
          'Status': transaction.status || 'Accepted',
          'Source': transaction.from || 'Web',
          'Description': transaction.description || '-'
        }));

        // Add summary row
        const totalCredit = response.filter(t => t.type === "credit").reduce((sum, t) => sum + (t.amount || 0), 0);
        const totalDebit = response.filter(t => t.type === "debit").reduce((sum, t) => sum + (t.amount || 0), 0);

        excelData.push({
          'Sr. No.': '',
          'Receipt No.': 'TOTAL SUMMARY',
          'Date': '',
          'Category': '',
          'Account': '',
          'Credit': totalCredit,
          'Debit': totalDebit,
          'Balance': '',
          'Source': '',
          'Description': ''
        });

        const ws = XLSX.utils.json_to_sheet(excelData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Transactions");

        // Auto-size columns
        const colWidths = [
          { wch: 8 },   // Sr. No.
          { wch: 20 },  // Receipt No.
          { wch: 12 },  // Date
          { wch: 15 },  // Category
          { wch: 20 },  // Account
          { wch: 15 },  // Credit
          { wch: 15 },  // Debit
          { wch: 15 },  // Balance
          { wch: 12 },  // Status
          { wch: 12 },  // Source
          { wch: 25 }   // Description
        ];
        ws['!cols'] = colWidths;

        XLSX.writeFile(wb, `${clientName}-${dateFormateDDMMYYYY(dateRange?.from || new Date())} - ${dateFormateDDMMYYYY(dateRange?.to || new Date())}.xlsx`);
      }
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Error exporting to Excel. Please try again.');
    }
  };

  return { exportToExcel };
};

export default ExcelExport;
