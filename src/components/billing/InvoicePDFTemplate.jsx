import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from "@react-pdf/renderer";

// Register fonts to ensure proper symbol rendering
Font.register({
  family: "Open Sans",
  fonts: [
    {
      src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-regular.ttf",
    },
    {
      src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-600.ttf",
      fontWeight: 600,
    },
    {
      src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-700.ttf",
      fontWeight: 700,
    },
    {
      src: "https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-italic.ttf",
      fontStyle: "italic",
    },
  ],
});

// Create styles
const styles = StyleSheet.create({
  page: {
    fontFamily: "Open Sans",
    fontSize: 9,
    color: "#000000",
    padding: 0,
  },
  container: {
    border: "1px solid #000000",
    margin: 10,
    height: "98%",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderBottom: "1px solid #000000",
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 10,
  },
  headerText: {
    fontSize: 16,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  addressLine: {
    fontSize: 8,
    textAlign: "center",
    borderBottom: "1px solid #000000",
    padding: 5,
  },
  invoiceTypeRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000000",
  },
  invoiceTypeCell: {
    flex: 1,
    padding: 5,
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
    borderRight: "1px solid #000000",
  },
  invoiceTypeLastCell: {
    flex: 1,
    padding: 5,
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
  },
  infoRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000000",
  },
  infoLeftCell: {
    width: "50%",
    padding: 5,
    // borderRight: "1px solid #000000",
  },
  infoRightCell: {
    width: "50%",
    padding: 5,
  },
  infoLabel: {
    fontWeight: "bold",
    marginRight: 5,
  },
  infoValue: {
    marginLeft: 5,
  },
  infoLine: {
    flexDirection: "row",
    marginBottom: 3,
  },
  tableContainer: {
    flexGrow: 1,
    flexShrink: 1,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    borderBottom: "1px solid #000000",
  },
  tableHeaderCell: {
    padding: "3px 5px",
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
    borderRight: "1px solid #000000",
  },
  tableHeaderLastCell: {
    padding: "3px 5px",
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000000",
    minHeight: 16,
  },
  tableCell: {
    padding: "3px 5px",
    fontSize: 8,
    borderRight: "1px solid #000000",
    justifyContent: "center",
  },
  tableLastCell: {
    padding: "3px 5px",
    fontSize: 8,
    justifyContent: "center",
  },
  srNoCell: {
    width: "5%",
    textAlign: "center",
  },
  productCell: {
    width: "53%",
  },

  qtyCell: {
    width: "10%",
    textAlign: "center",
  },
  priceCell: {
    width: "12%",
    textAlign: "right",
  },
  amountCell: {
    width: "20%",
    textAlign: "right",
  },
  productName: {
    // fontWeight: "bold",
  },
  productRemarks: {
    fontSize: 7,
    color: "#666666",
    marginTop: 1,
  },
  summaryRow: {
    flexDirection: "row",
    borderTop: "1px solid #000000",
  },
  summaryLeftCell: {
    width: "50%",
    padding: 5,
    borderRight: "1px solid #000000",
  },
  summaryRightCell: {
    width: "50%",
    padding: 0,
  },
  summaryTable: {
    width: "100%",
  },
  summaryTableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000000",
  },
  summaryTableLastRow: {
    flexDirection: "row",
  },
  summaryTableLabel: {
    width: "50%",
    padding: 5,
    borderRight: "1px solid #000000",
  },
  summaryTableValue: {
    width: "50%",
    padding: 5,
    textAlign: "right",
  },
  grandTotalLabel: {
    width: "50%",
    padding: 5,
    borderRight: "1px solid #000000",
    fontWeight: "bold",
  },
  grandTotalValue: {
    width: "50%",
    padding: 5,
    textAlign: "right",
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    borderTop: "1px solid #000000",
  },
  footerLeft: {
    width: "50%",
    padding: 5,
    borderRight: "1px solid #000000",
  },
  footerRight: {
    width: "50%",
    padding: 5,
    alignItems: "flex-end",
  },
  signatureText: {
    fontSize: 8,
    marginBottom: 30,
    textAlign: "right",
  },
  signatureLine: {
    fontSize: 8,
    textAlign: "center",
  },
  remarkTitle: {
    fontWeight: "bold",
    marginBottom: 2,
  },
  remarkText: {
    fontSize: 8,
  },
  contactInfo: {
    fontSize: 8,
    marginBottom: 5,
  },
  totalText: {
    fontSize: 8,
    marginBottom: 5,
  },
  pageNumber: {
    position: "absolute",
    fontSize: 8,
    bottom: 15,
    left: 0,
    right: 0,
    textAlign: "center",
    color: "grey",
  },
  continuedText: {
    fontSize: 8,
    textAlign: "center",
    fontStyle: "italic",
    padding: 3,
    color: "grey",
  },
});

const InvoicePDFTemplate = ({ data }) => {
  // Format date
  // const formattedDate = new Date(data.created_at).toLocaleDateString("en-GB")
  const formattedDate = dateFormateDDMMYYYY(data.created_at);

  // Helper function to format currency without using the ₹ symbol
  const formatCurrency = (amount) => {
    return amount.toLocaleString("en-IN");
  };

  // Calculate tax amount
  const taxAmount = (data.total - data.cash_discount) * (data.tax / 100);

  // Function to render the header section
  const renderHeader = () => (
    <>
      <View style={styles.header}>
        <Image
          src={data.shop_info?.logo || "/placeholder.svg"}
          style={styles.logo}
        />
        <Text style={styles.headerText}>{data.shop_info?.name}</Text>
      </View>

      <View style={styles.addressLine}>
        <Text>Hardware & Hardware accessories</Text>
      </View>

      <View style={styles.invoiceTypeRow}>
        <View style={styles.invoiceTypeCell}>
          <Text>
            {data?.fileType === "quotation" ? "QUOTATION" : "TAX INVOICE"}
          </Text>
        </View>
        <View style={styles.invoiceTypeLastCell}>
          <Text>ORIGINAL</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoLeftCell}>
          <View style={styles.infoLine}>
            <Text style={styles.infoLabel}>To :</Text>
            <Text style={styles.infoValue}>{data.party.name}</Text>
          </View>
          <View style={styles.infoLine}>
            <Text style={styles.infoLabel}>Phone :</Text>
            <Text style={styles.infoValue}>{data.party.phone}</Text>
          </View>
        </View>
        {data?.fileType !== "quotation" && (
          <View style={styles.infoRightCell}>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Invoice No.</Text>
              <Text>:</Text>
              <Text style={styles.infoValue}>{data.serial_number}</Text>
            </View>
            <View style={styles.infoLine}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text>:</Text>
              <Text style={styles.infoValue}>{formattedDate}</Text>
            </View>
          </View>
        )}
      </View>
    </>
  );

  // Function to render the table header
  const renderTableHeader = () => (
    <View style={styles.tableHeader}>
      <View style={[styles.tableHeaderCell, styles.srNoCell]}>
        <Text>Sr No.</Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.productCell]}>
        <Text>PRODUCT NAME</Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.qtyCell]}>
        <Text>QTY</Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.priceCell]}>
        <Text>PRICE</Text>
      </View>
      <View style={[styles.tableHeaderLastCell, styles.amountCell]}>
        <Text>AMOUNT</Text>
      </View>
    </View>
  );

  // Function to render a product row
  const renderProductRow = (product, index) => (
    <View key={index} style={styles.tableRow}>
      <View style={[styles.tableCell, styles.srNoCell]}>
        <Text>{index + 1}.</Text>
      </View>
      <View style={[styles.tableCell, styles.productCell]}>
        <Text style={styles.productName}>{product.name}</Text>
      </View>

      <View style={[styles.tableCell, styles.qtyCell]}>
        <Text>{product.quantity}</Text>
      </View>
      <View style={[styles.tableCell, styles.priceCell]}>
        <Text>{formatCurrency(product.price)}</Text>
      </View>
      <View style={[styles.tableLastCell, styles.amountCell]}>
        <Text>{formatCurrency(product.total)}</Text>
      </View>
    </View>
  );

  // Function to render the summary section
  const renderSummary = () => (
    <View style={styles.summaryRow}>
      <View style={styles.summaryLeftCell}>
        <Text style={styles.contactInfo}>Contact Information</Text>
        <Text style={styles.contactInfo}>Name: {data.shop_info?.name}</Text>
        <Text style={styles.contactInfo}>
          Address: {data.shop_info?.address}
        </Text>
        <Text style={styles.contactInfo}>
          Phone: {data.shop_info?.primary_number}
        </Text>
        <Text style={styles.contactInfo}>
          Alt Phone: {data.shop_info?.secondary_number}
        </Text>
      </View>
      <View style={styles.summaryRightCell}>
        <View style={styles.summaryTable}>
          <View style={styles.summaryTableRow}>
            <View style={styles.summaryTableLabel}>
              <Text>Sub Total</Text>
            </View>
            <View style={styles.summaryTableValue}>
              <Text>{formatCurrency(data.sub_total)}</Text>
            </View>
          </View>
          {data.discount > 0 && (
            <View style={styles.summaryTableRow}>
              <View style={styles.summaryTableLabel}>
                <Text>Discount</Text>
              </View>
              <View style={styles.summaryTableValue}>
                <Text>{formatCurrency(data.discount)}</Text>
              </View>
            </View>
          )}
          {data.cash_discount > 0 && (
            <View style={styles.summaryTableRow}>
              <View style={styles.summaryTableLabel}>
                <Text>Cash Discount</Text>
              </View>
              <View style={styles.summaryTableValue}>
                <Text>{formatCurrency(data.cash_discount)}</Text>
              </View>
            </View>
          )}

          {/* Additional Charges */}
          {data.additional_charges &&
            data.additional_charges.length > 0 &&
            data.additional_charges.map((charge, index) => (
              <View key={`charge-${index}`} style={styles.summaryTableRow}>
                <View style={styles.summaryTableLabel}>
                  <Text>{charge.name}</Text>
                </View>
                <View style={styles.summaryTableValue}>
                  <Text>{formatCurrency(charge.amount)}</Text>
                </View>
              </View>
            ))}
          {taxAmount > 0 && (
            <View style={styles.summaryTableRow}>
              <View style={styles.summaryTableLabel}>
                <Text>Tax Amount({data.tax}%)</Text>
              </View>
              <View style={styles.summaryTableValue}>
                <Text>{formatCurrency(taxAmount)}</Text>
              </View>
            </View>
          )}

          <View style={styles.summaryTableLastRow}>
            <View style={styles.grandTotalLabel}>
              <Text>Grand Total</Text>
            </View>
            <View style={styles.grandTotalValue}>
              <Text>{formatCurrency(data.total)}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  // Function to render the footer
  const renderFooter = () => (
    <View style={styles.footer}>
      <View style={styles.footerLeft}>
        <Text style={styles.remarkTitle}>Remarks:</Text>
        <Text style={styles.remarkText}>{data.remark || "-"}</Text>
      </View>
      <View style={styles.footerRight}>
        <Text style={styles.signatureText}>For {data.shop_info?.name}</Text>
        <Text style={styles.signatureLine}>(Authorised Signatory)</Text>
      </View>
    </View>
  );

  // Calculate how many products to show per page
  // First page has less space due to header but can fit more products
  const PRODUCTS_PER_FIRST_PAGE = 34;
  const PRODUCTS_PER_PAGE = 36;

  // Calculate total pages needed
  const totalPages = Math.ceil(
    data.products.length <= PRODUCTS_PER_FIRST_PAGE
      ? 1
      : 1 + (data.products.length - PRODUCTS_PER_FIRST_PAGE) / PRODUCTS_PER_PAGE
  );

  return (
    <Document>
      {/* First page with header */}
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
          {renderHeader()}

          <View style={styles.tableContainer}>
            {renderTableHeader()}

            {/* First page products */}
            {data.products
              .slice(0, PRODUCTS_PER_FIRST_PAGE)
              .map((product, index) => renderProductRow(product, index))}

            {/* Show continued text if there are more pages */}
            {data.products.length > PRODUCTS_PER_FIRST_PAGE && (
              <View style={styles.continuedText}>
                <Text>Continued on next page...</Text>
              </View>
            )}
          </View>

          {/* Only show summary and footer on the last page */}
          {data.products.length <= PRODUCTS_PER_FIRST_PAGE && (
            <>
              {renderSummary()}
              {renderFooter()}
            </>
          )}
        </View>
      </Page>

      {/* Additional pages if needed */}
      {Array.from({
        length: Math.ceil(
          (data.products.length - PRODUCTS_PER_FIRST_PAGE) / PRODUCTS_PER_PAGE
        ),
      }).map((_, pageIndex) => {
        const startIdx =
          PRODUCTS_PER_FIRST_PAGE + pageIndex * PRODUCTS_PER_PAGE;
        const endIdx = Math.min(
          startIdx + PRODUCTS_PER_PAGE,
          data.products.length
        );
        const isLastPage = endIdx === data.products.length;

        return (
          <Page key={`page-${pageIndex + 2}`} size="A4" style={styles.page}>
            <View style={styles.container}>
              {/* Simplified header for continuation pages */}
              <View style={styles.header}>
                <Image
                  src={data.shop_info?.logo || "/placeholder.svg"}
                  style={styles.logo}
                />
                <Text style={styles.headerText}>{data.shop_info?.name}</Text>
              </View>

              <View style={styles.addressLine}>
                <Text>{data.shop_info?.address}</Text>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoLeftCell}>
                  <View style={styles.infoLine}>
                    <Text style={styles.infoLabel}>Invoice No.</Text>
                    <Text>:</Text>
                    <Text style={styles.infoValue}>
                      {data.serial_number} (Continued)
                    </Text>
                  </View>
                </View>
                <View style={styles.infoRightCell}>
                  <View style={styles.infoLine}>
                    <Text style={styles.infoLabel}>Client</Text>
                    <Text>:</Text>
                    <Text style={styles.infoValue}>{data.party.name}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.tableContainer}>
                {renderTableHeader()}

                {/* Products for this page */}
                {data.products
                  .slice(startIdx, endIdx)
                  .map((product, index) =>
                    renderProductRow(product, startIdx + index)
                  )}

                {/* Show continued text if not the last page */}
                {!isLastPage && (
                  <View style={styles.continuedText}>
                    <Text>Continued on next page...</Text>
                  </View>
                )}
              </View>

              {/* Only show summary and footer on the last page */}
              {isLastPage && (
                <>
                  {renderSummary()}
                  {renderFooter()}
                </>
              )}
            </View>
          </Page>
        );
      })}
    </Document>
  );
};

export default InvoicePDFTemplate;
