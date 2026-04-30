import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { dateFormateDDMMYYYY } from '@/utils/customeDateFormate';
import { IndianRupee } from 'lucide-react';

// Register fonts
Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/helveticaneue/v70/1Ptsg8zYS_SKggPNyC0IT4ttDfA.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/helveticaneue/v70/1Ptsg8zYS_SKggPNyC0IT4ttDfB.ttf', fontWeight: 'bold' }
  ]
});

const PDFExport = ({
  clientId,
  storeId,
  clientName,
  dateRange,
  filters,
  getClientTransactionDataForExcelOrPdf,
  formatBillNumber,
  getAccountYear,
  setIsPDFExporting
}) => {
  const [transactions, setTransactions] = React.useState([]);
  const [showPDF, setShowPDF] = React.useState(false);

  const fetchData = async () => {
    try {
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
      setTransactions(response || []);
    } catch (error) {
      console.error('Error fetching data for PDF:', error);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, [clientId, dateRange, filters]);

  // Create PDF document component
  const PDFDocument = () => {
    // Helper function to format numbers consistently with proper alignment
    const formatCurrency = (amount) => {
      if (amount === 0 || amount === null || amount === undefined) {
        return '₹0.00';
      }
      const formatted = amount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      return `₹${formatted}`;
    };

    // Helper function to format numbers without currency symbol for consistent alignment
    const formatNumber = (amount) => {
      if (amount === 0 || amount === null || amount === undefined) {
        return '0.00';
      }
      return amount.toLocaleString('en-IN');
    };

    // Prepare table data with exact same format as Excel
    const tableData = transactions.map((transaction, index) => {
      // Sr. No.
      const srNo = index + 1;

      // Receipt No. - exact same format as Excel
      const receiptNo = transaction._type === "transaction"
        ? formatBillNumber(transaction)
        : `AT/${getAccountYear(transaction.date || transaction.created_at)}/${transaction.serial_number}`;

      // Date - exact same format as Excel
      const date = dateFormateDDMMYYYY(transaction.date);

      // Category - exact same format as Excel
      const category = transaction.category?.charAt(0).toUpperCase() + transaction.category?.slice(1) || '-';

      // Account - exact same format as Excel
      const account = transaction.account?.name || '-';

      // Credit - exact same format as Excel (clean number)
      const credit = transaction.type === "credit" ? (transaction.amount || 0) : 0;

      // Debit - exact same format as Excel (clean number)
      const debit = transaction.type === "debit" ? (transaction.amount || 0) : 0;

      // Balance - exact same format as Excel (clean number)
      const balance = transaction.closing_balance || 0;

      // Description - exact same format as Excel
      const description = transaction.description || '-';

      return {
        srNo,
        receiptNo,
        date,
        category,
        account,
        credit,
        debit,
        balance,
        status: transaction.status || 'Accepted',
        from: transaction.from || 'Web',
        description
      };
    });

    // Add summary row - exact same format as Excel
    const totalCredit = transactions.filter(t => t.type === "credit").reduce((sum, t) => sum + (t.amount || 0), 0);
    const totalDebit = transactions.filter(t => t.type === "debit").reduce((sum, t) => sum + (t.amount || 0), 0);

    // Split data into pages with max 18 records per page
    const recordsPerPage = 40;
    const pages = [];

    for (let i = 0; i < tableData.length; i += recordsPerPage) {
      const pageData = tableData.slice(i, i + recordsPerPage);
      const isLastPage = i + recordsPerPage >= tableData.length;

      pages.push({
        data: pageData,
        isLastPage,
        pageNumber: Math.floor(i / recordsPerPage) + 1,
        startIndex: i + 1,
        endIndex: Math.min(i + recordsPerPage, tableData.length)
      });
    }

    const styles = StyleSheet.create({
      page: {
        flexDirection: 'column',
        backgroundColor: '#ffffff',
        padding: 20,
        fontFamily: 'Helvetica',
      },
      header: {
        marginBottom: 20,
      },
      title: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
      },
      filters: {
        marginBottom: 15,
        fontSize: 10,
      },
      filterText: {
        marginBottom: 5,
      },
      pageInfo: {
        marginBottom: 10,
        fontSize: 10,
        textAlign: 'right',
        fontStyle: 'italic',
      },
      table: {
        display: 'table',
        width: 'auto',
        borderStyle: 'solid',
        borderWidth: 1,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderColor: '#000',
      },
      tableRow: {
        margin: 'auto',
        flexDirection: 'row',
        pageBreakInside: 'avoid',
        pageBreakAfter: 'auto',
      },
      tableColHeader: {
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: '#000',
        backgroundColor: '#2980b9',
        padding: 3,
        pageBreakInside: 'avoid',
      },
      tableCol: {
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: '#000',
        padding: 3,
        pageBreakInside: 'avoid',
      },
      tableCellHeader: {
        margin: 'auto',
        marginTop: 3,
        fontSize: 7,
        fontWeight: 'bold',
        color: '#ffffff',
        textAlign: 'center',
      },
      tableCell: {
        margin: 'auto',
        marginTop: 3,
        fontSize: 7,
        textAlign: 'left',
      },
      tableCellCenter: {
        margin: 'auto',
        marginTop: 3,
        fontSize: 7,
        textAlign: 'center',
      },
      tableCellRight: {
        margin: 'auto',
        marginTop: 3,
        fontSize: 7,
        fontFamily: 'Courier',
        letterSpacing: 0.5,
      },
      summaryRow: {
        backgroundColor: '#f0f0f0',
        fontWeight: 'bold',
      },
      summaryCell: {
        margin: 'auto',
        marginTop: 3,
        fontSize: 7,
        fontWeight: 'bold',
        textAlign: 'center',
      },
      summaryCellRight: {
        margin: 'auto',
        marginTop: 3,
        fontSize: 7,
        fontWeight: 'bold',
        fontFamily: 'Courier',
        letterSpacing: 0.5,
      },
    });

    // Function to render table rows
    const renderTableRows = (pageData, startIndex) => {
      return pageData.map((row, index) => (
        <View key={`row-${startIndex + index}`} style={styles.tableRow}>
          <View style={[styles.tableCol, { width: '5%' }]}>
            <Text style={styles.tableCellCenter}>{startIndex + index}</Text>
          </View>
          <View style={[styles.tableCol, { width: '15%' }]}>
            <Text style={styles.tableCell}>{row.receiptNo}</Text>
          </View>
          <View style={[styles.tableCol, { width: '10%' }]}>
            <Text style={styles.tableCellCenter}>{row.date}</Text>
          </View>
          <View style={[styles.tableCol, { width: '10%' }]}>
            <Text style={styles.tableCell}>{row.category}</Text>
          </View>
          <View style={[styles.tableCol, { width: '10%' }]}>
            <Text style={styles.tableCell}>{row.account}</Text>
          </View>
          <View style={[styles.tableCol, { width: '10%' }]}>
            <Text style={styles.tableCell}>{row.status}</Text>
          </View>
          <View style={[styles.tableCol, { width: '10%' }]}>
            <Text style={styles.tableCell}>{row.from}</Text>
          </View>
          <View style={[styles.tableCol, { width: '10%' }]}>
            <Text style={styles.tableCellRight}>
              {formatNumber(Number(row.credit))}
            </Text>
          </View>
          <View style={[styles.tableCol, { width: '10%' }]}>
            <Text style={styles.tableCellRight}>
              {formatNumber(Number(row.debit))}
            </Text>
          </View>
          <View style={[styles.tableCol, { width: '10%' }]}>
            <Text style={styles.tableCellRight}>
              {formatNumber(Number(row.balance))}
            </Text>
          </View>
        </View>
      ));
    };

    return (
      <Document>
        {pages.map((page, pageIndex) => (
          <Page key={pageIndex} size="A4" style={styles.page}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>{clientName}-Transactions Report</Text>

              <View style={styles.filters}>
                {filters.type !== "all" && (
                  <Text style={styles.filterText}>Type: {filters.type}</Text>
                )}
                {filters.category !== "all" && (
                  <Text style={styles.filterText}>Category: {filters.category}</Text>
                )}
                {dateRange?.from && dateRange?.to && (
                  <Text style={styles.filterText}>
                    Date Range: {dateFormateDDMMYYYY(dateRange.from)} - {dateFormateDDMMYYYY(dateRange.to)}
                  </Text>
                )}
              </View>
            </View>

            {/* Table */}
            <View style={[styles.table, { pageBreakBefore: 'auto' }]}>
              {/* Header Row */}
              <View style={styles.tableRow}>
                <View style={[styles.tableColHeader, { width: '5%' }]}>
                  <Text style={styles.tableCellHeader}>Sr. No.</Text>
                </View>
                <View style={[styles.tableColHeader, { width: '15%' }]}>
                  <Text style={styles.tableCellHeader}>Receipt No.</Text>
                </View>
                <View style={[styles.tableColHeader, { width: '10%' }]}>
                  <Text style={styles.tableCellHeader}>Date</Text>
                </View>
                <View style={[styles.tableColHeader, { width: '10%' }]}>
                  <Text style={styles.tableCellHeader}>Category</Text>
                </View>
                <View style={[styles.tableColHeader, { width: '10%' }]}>
                  <Text style={styles.tableCellHeader}>Account</Text>
                </View>
                <View style={[styles.tableColHeader, { width: '10%' }]}>
                  <Text style={styles.tableCellHeader}>Status</Text>
                </View>
                <View style={[styles.tableColHeader, { width: '10%' }]}>
                  <Text style={styles.tableCellHeader}>Source</Text>
                </View>
                <View style={[styles.tableColHeader, { width: '10%' }]}>
                  <Text style={styles.tableCellHeader}>Credit </Text>
                </View>
                <View style={[styles.tableColHeader, { width: '10%' }]}>
                  <Text style={styles.tableCellHeader}>Debit </Text>
                </View>
                <View style={[styles.tableColHeader, { width: '10%' }]}>
                  <Text style={styles.tableCellHeader}>Balance </Text>
                </View>
              </View>

              {/* Data Rows */}
              {renderTableRows(page.data, page.startIndex - 1)}

              {/* Summary Row - Only on last page */}
              {page.isLastPage && (
                <View style={[styles.tableRow, styles.summaryRow]}>
                  <View style={[styles.tableCol, { width: '5%' }]}>
                    <Text style={styles.summaryCell}></Text>
                  </View>
                  <View style={[styles.tableCol, { width: '15%' }]}>
                    <Text style={styles.summaryCell}>TOTAL SUMMARY</Text>
                  </View>
                  <View style={[styles.tableCol, { width: '10%' }]}>
                    <Text style={styles.summaryCell}></Text>
                  </View>
                  <View style={[styles.tableCol, { width: '10%' }]}>
                    <Text style={styles.summaryCell}></Text>
                  </View>
                  <View style={[styles.tableCol, { width: '10%' }]}>
                    <Text style={styles.summaryCell}></Text>
                  </View>
                  <View style={[styles.tableCol, { width: '10%' }]}>
                    <Text style={styles.summaryCell}></Text>
                  </View>
                  <View style={[styles.tableCol, { width: '10%' }]}>
                    <Text style={styles.summaryCell}></Text>
                  </View>
                  <View style={[styles.tableCol, { width: '10%' }]}>
                    <Text style={styles.summaryCellRight}>
                      {formatNumber(totalCredit)}
                    </Text>
                  </View>
                  <View style={[styles.tableCol, { width: '10%' }]}>
                    <Text style={styles.summaryCellRight}>
                      {formatNumber(totalDebit)}
                    </Text>
                  </View>
                  <View style={[styles.tableCol, { width: '10%' }]}>
                    <Text style={styles.summaryCell}></Text>
                  </View>
                </View>
              )}
            </View>
          </Page>
        ))}
      </Document>
    );
  };

  // Export function that generates PDF with exact same format as Excel
  const exportToPDF = async () => {
    try {
      console.log('Starting PDF export...');
      setIsPDFExporting(true);
      setShowPDF(true);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
      setIsPDFExporting(false);
    }
  };

  return {
    exportToPDF,
    showPDF,
    setShowPDF,
    PDFDocument,
    setIsPDFExporting
  };
};

export default PDFExport;
