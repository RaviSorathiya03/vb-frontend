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

// Register fonts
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

// Create styles for A5 landscape size with optimized layout
const styles = StyleSheet.create({
  page: {
    fontFamily: "Open Sans",
    fontSize: 8, // Slightly smaller base font
    color: "#000000",
    padding: 0,
  },
  container: {
    border: "1pt solid #000000",
    margin: 8, // Reduced margin
    height: "98%",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between", // Changed to space-between
    backgroundColor: "#f0f0f0",
    padding: 6, // Reduced padding
    borderBottom: "1pt solid #000000",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  headerRight: {
    flex: 1,
    alignItems: "flex-end",
  },
  logo: {
    width: 30,
    height: 30,
    marginRight: 8,
  },
  headerText: {
    fontSize: 12, // Smaller header text
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  addressLine: {
    fontSize: 7,
    textAlign: "center",
    borderBottom: "1pt solid #000000",
    padding: 3,
  },
  infoRow: {
    flexDirection: "row",
    borderBottom: "1pt solid #000000",
  },
  infoLeftCell: {
    width: "60%",
    padding: 3,
  },
  infoRightCell: {
    borderLeft: "1pt solid #000000",
    width: "40%",
    padding: 3,
    display: "flex",
    flexDirection: "row",
    gap: 5,
  },
  infoLabel: {
    fontWeight: "bold",
    marginRight: 3,
    fontSize: 7,
  },
  infoValue: {
    marginLeft: 3,
    fontSize: 7,
  },
  infoLine: {
    flexDirection: "row",
    marginBottom: 2,
  },
  tableContainer: {
    flexGrow: 1,
    flexShrink: 1,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    borderBottom: "1pt solid #000000",
  },
  tableHeaderCell: {
    padding: "3pt 5pt",
    fontSize: 7,
    fontWeight: "bold",
    textAlign: "center",
    borderRight: "1pt solid #000000",
  },
  tableHeaderLastCell: {
    padding: "3pt 5pt",
    fontSize: 7,
    fontWeight: "bold",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#000000",
    borderBottomStyle: "solid",
  },
  tableCell: {
    paddingHorizontal: 3,
    fontSize: 7,
    borderRightWidth: 0.5,
    borderRightColor: "#000000",
    borderRightStyle: "solid",
  },
  totalTableCell: {
    paddingHorizontal: 5,
    fontSize: 7,
    borderRightWidth: 0.5,
    borderRightColor: "#000000",
    borderRightStyle: "solid",
  },
  tableLastCell: {
    paddingHorizontal: 3,
    fontSize: 7,
    justifyContent: "center",
  },
  srNoCell: {
    width: "4%",
    textAlign: "center",
  },
  productCell: {
    width: "26%",
    wordBreak: "break-word",
  },

  qtyCell: {
    width: "6%",
    textAlign: "right",
  },
  priceCell: {
    width: "9%",
    textAlign: "right",
  },
  amountCell: {
    width: "9%",
    textAlign: "right",
  },
  productName: {
    // fontWeight: "bold",
  },
  summaryRow: {
    flexDirection: "row",
    borderTop: "1pt solid #000000",
  },
  summaryLeftCell: {
    width: "60%",
    padding: 3,
    borderRight: "1pt solid #000000",
  },
  summaryRightCell: {
    width: "40%",
    padding: 3,
  },
  bankLeftCell: {
    width: "60%",
    padding: 3,
    borderRight: "1pt solid #000000",
  },
  bankRightCell: {
    width: "40%",
    padding: 3,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryTable: {
    width: "100%",
  },
  summaryTableRow: {
    flexDirection: "row",
    borderBottom: "1pt solid #000000",
  },
  summaryTableLastRow: {
    flexDirection: "row",
  },
  summaryTableLabel: {
    width: "50%",
    padding: 3,
    borderRight: "1pt solid #000000",
  },
  summaryTableValue: {
    width: "50%",
    padding: 3,
    textAlign: "right",
  },
  grandTotalLabel: {
    width: "50%",
    padding: 3,
    borderRight: "1pt solid #000000",
    fontWeight: "bold",
  },
  grandTotalValue: {
    width: "50%",
    padding: 3,
    textAlign: "right",
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    borderTop: "1pt solid #000000",
  },
  footerLeft: {
    width: "50%",
    padding: 3,
    borderRight: "1pt solid #000000",
  },
  footerRight: {
    width: "50%",
    padding: 3,
    alignItems: "flex-end",
  },
  signatureText: {
    fontSize: 7,
    marginBottom: 15,
    textAlign: "right",
  },
  signatureLine: {
    fontSize: 7,
    textAlign: "center",
  },
  remarkTitle: {
    fontWeight: "bold",
    marginBottom: 2,
  },
  remarkText: {
    fontSize: 7,
  },
  contactInfo: {
    marginBottom: 3,
  },
  totalText: {
    fontSize: 7,
    marginBottom: 3,
  },
  pageNumber: {
    position: "absolute",
    fontSize: 7,
    bottom: 10,
    left: 0,
    right: 0,
    textAlign: "center",
    color: "grey",
  },
  continuedText: {
    fontSize: 7,
    textAlign: "center",
    fontStyle: "italic",
    padding: 2,
    color: "grey",
  },
  bankDetails: {
    marginTop: 2,
  },
  bankText: {
    marginBottom: 1,
  },
  bankLabel: {
    fontWeight: "bold",
  },
  qrCode: {
    width: 80,
    height: 80,
  },
  imageContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
  },
});

const InvoicePDFA5Template = ({ data }) => {
  // Add default bank details if not provided

  // Format date
  const formattedDate = dateFormateDDMMYYYY(data.created_at);

  // Helper function to format currency
  const formatCurrency = (amount) => {
    return amount.toLocaleString("en-IN");
  };

  // Function to render the header section
  const renderHeader = (cfAmount = 0) => (
    <>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image
            src={data.shop_info?.logo || "/placeholder.svg"}
            style={styles.logo}
          />
          <Text style={styles.headerText}>{data.shop_info?.name}</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.headerText}>
            {data?.type === "sale"
              ? "Sale"
              : data?.type === "purchase"
              ? "Purchase"
              : data?.type === "sale_return"
              ? "Sale Return"
              : data?.type === "purchase_return" && "Purchase Return"}
            &nbsp; Invoice
          </Text>
        </View>
      </View>

      <View style={styles.addressLine}>
        <Text>
          {data?.shop_info?.address} Mo: {data?.shop_info?.primary_number}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoLeftCell}>
          <View style={styles.infoLine}>
            <Text style={styles.infoLabel}>To :</Text>
            <Text style={styles.infoValue}>{data.party.name}</Text>
          </View>
          <View style={styles.infoLine}>
            <Text style={styles.infoLabel}>Address :</Text>
            <Text style={styles.infoValue}>
              {data.party.address} Mo: {data?.party?.phone_number}
            </Text>
          </View>
        </View>
        <View style={styles.infoRightCell}>
          <View
            style={{
              width: "50%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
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
          {cfAmount > 0 && (
            <View
              style={{
                width: "50%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <Text>
                {" "}
                <Text style={styles.infoLabel}>C/F Amount:</Text>
                {formatCurrency(cfAmount)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </>
  );

  // Function to render the table header
  const renderTableHeader = () => (
    <View style={[styles.tableHeader]}>
      <View style={[styles.tableHeaderCell, { width: "4%" }]}>
        <Text>Sr.</Text>
      </View>
      <View style={[styles.tableHeaderCell, { width: "11%" }]}>
        <Text>Code</Text>
      </View>
      <View style={[styles.tableHeaderCell, { width: "59%" }]}>
        <Text>PRODUCT</Text>
      </View>
      <View style={[styles.tableHeaderCell, { width: "6%" }]}>
        <Text>QTY</Text>
      </View>
      <View style={[styles.tableHeaderCell, { width: "10%" }]}>
        <Text>PRICE</Text>
      </View>
      <View style={[styles.tableHeaderLastCell, { width: "10%" }]}>
        <Text>Amount</Text>
      </View>
    </View>
  );

  // Function to render a product row
  const renderProductRow = (product, index) => (
    <View key={index} style={styles.tableRow}>
      <View style={[styles.tableCell, { width: "4%" }]}>
        <Text>{index + 1}</Text>
      </View>
      <View style={[styles.tableCell, { width: "11%", textAlign: "left" }]}>
        <Text>{product.code || "-"}</Text>
      </View>
      <View style={[styles.tableCell, { width: "59%" }]}>
        <Text>{product.name}</Text>
      </View>
      <View style={[styles.tableCell, { width: "6%", textAlign: "right" }]}>
        <Text>{product.quantity}</Text>
      </View>
      <View style={[styles.tableCell, { width: "10%", textAlign: "right" }]}>
        <Text>{formatCurrency(product.price)}</Text>
      </View>
      <View
        style={[styles.tableLastCell, { width: "10%", textAlign: "right" }]}
      >
        <Text>{formatCurrency(product.total)}</Text>
      </View>
    </View>
  );

  // Function to render the summary section
  const renderSummary = (isTheLastPage = false) => (
    <View
      style={{ borderTop: "1pt solid #000", flexDirection: "row", height: 80 }}
    >
      <View
        style={{
          width: "60%",
          borderRight: "1pt solid #000",
          display: "flex",
          flexDirection: "row",
          gap: "20",
        }}
      >
        <View style={styles.additionalChargesContainer}>
          <View style={{ flexDirection: "column", gap: 2, padding: 5 }}>
            <Text style={{ fontSize: 8 }}>
              <Text style={{ fontWeight: "bold" }}>Additional Charges</Text>
            </Text>
            {data?.additional_charges?.map((charge) => (
              <Text style={{ fontSize: 8, marginLeft: 10 }}>
                <Text style={{ fontWeight: "bold" }}>{charge.name} : </Text>
                {formatCurrency(charge.amount)}
              </Text>
            ))}
          </View>
        </View>
        <View style={styles.previousBalanceContainer}>
          <View style={{ flexDirection: "column", gap: 2, padding: 5 }}>
            <Text style={{ fontSize: 8, fontWeight: "bold" }}>Balance</Text>
            <Text style={{ fontSize: 8, marginLeft: 5 }}>
              <Text style={{ fontWeight: "bold" }}> Previous : </Text>
              {formatCurrency(data.previous_balance || 0)}
            </Text>
            <Text style={{ fontSize: 8, marginLeft: 5 }}>
              <Text style={{ fontWeight: "bold" }}> Current : </Text>
              {formatCurrency(data.current_balance || 0)}
            </Text>
            <Text style={{ fontSize: 8, marginLeft: 5 }}>
              <Text style={{ fontWeight: "bold" }}> Closing : </Text>
              {formatCurrency(data.closing_balance || 0)}
            </Text>
          </View>
        </View>
      </View>
      <View
        style={{
          width: "40%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <View
          style={{
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 5,
          }}
        >
          {isTheLastPage && (
            <>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontSize: 8 }}>Sub Total</Text>
                <Text style={{ fontSize: 8 }}>
                  {formatCurrency(data.sub_total)}
                </Text>
              </View>
              {data.discount > 0 && (
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontSize: 8 }}>Discount</Text>
                  <Text style={{ fontSize: 8 }}>
                    {formatCurrency((data.discount / 100) * data.sub_total)}
                  </Text>
                </View>
              )}
              {data.additional_charges?.length > 0 && (
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontSize: 8 }}>Add. Charges</Text>
                  <Text style={{ fontSize: 8 }}>
                    {formatCurrency(
                      data.additional_charges?.reduce(
                        (a, c) => a + c.amount,
                        0
                      ) || 0
                    )}
                  </Text>
                </View>
              )}
              {data.cash_discount > 0 && (
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontSize: 8 }}>Cash Discount</Text>
                  <Text style={{ fontSize: 8 }}>
                    {formatCurrency(data.cash_discount)}
                  </Text>
                </View>
              )}
            </>
          )}
          {!isTheLastPage && (
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={{ fontSize: 8 }}>C / F Next Page </Text>
            </View>
          )}
        </View>
        {isTheLastPage && (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              fontWeight: "bold",
              borderTop: "1pt solid #000",
              marginTop: 2,
              padding: 5,
              backgroundColor: "#f0f0f0",
            }}
          >
            <Text style={{ fontSize: 9, fontWeight: "bold" }}>Grand Total</Text>
            <Text style={{ fontSize: 9, fontWeight: "bold" }}>
              {formatCurrency(data.total)}
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderFooter = () => (
    <View
      style={{ borderTop: "1pt solid #000", flexDirection: "row", height: 40 }}
    >
      <View style={{ width: "60%", padding: 5, borderRight: "1pt solid #000" }}>
        <Text style={{ fontWeight: "bold", fontSize: 8 }}>Remarks :</Text>
        <Text style={{ fontSize: 8 }}>{data.remark}</Text>
      </View>
      <View style={{ width: "40%", padding: 5, alignItems: "flex-end" }}>
        <Text style={{ fontSize: 8, textAlign: "center" }}>
          (Authorised Signatory)
        </Text>
      </View>
    </View>
  );

  const HEADER_HEIGHT = 100;
  const FOOTER_HEIGHT = 40;
  const SUMMARY_HEIGHT = 80;
  const LAST_ROW_HEIGHT = 10;
  const TABLE_HEADER_HEIGHT = 15;
  const A5_HEIGHT = 595.28;
  const PRODUCT_TABLE_BODY_HEIGHT =
    A5_HEIGHT -
    (HEADER_HEIGHT +
      TABLE_HEADER_HEIGHT +
      SUMMARY_HEIGHT +
      LAST_ROW_HEIGHT +
      FOOTER_HEIGHT +
      150);

  // Calculate how many products can fit on a page based on their heights
  const calculateProductsPerPage = (products, startIndex = 0) => {
    let currentHeight = 0;
    let productCount = 0;
    const AVERAGE_PRODUCT_HEIGHT = 11; // Updated: Base height for a single line product

    for (let i = startIndex; i < products.length; i++) {
      const productHeight = AVERAGE_PRODUCT_HEIGHT;

      if (currentHeight + productHeight <= PRODUCT_TABLE_BODY_HEIGHT) {
        currentHeight += productHeight;
        productCount++;
      } else {
        break;
      }
    }
    return {
      productCount,
      remainingHeight: PRODUCT_TABLE_BODY_HEIGHT - currentHeight,
    };
  };

  // Function to render empty rows
  const renderEmptyRows = (remainingHeight) => {
    return (
      <View
        key={`empty-`}
        style={[styles.tableRow, { height: remainingHeight }]}
      >
        <View style={[styles.tableCell, { width: "4%" }]}>
          <Text></Text>
        </View>
        <View style={[styles.tableCell, { width: "11%" }]}>
          <Text></Text>
        </View>
        <View style={[styles.tableCell, { width: "59%" }]}>
          <Text></Text>
        </View>
        <View style={[styles.tableCell, { width: "6%", textAlign: "right" }]}>
          <Text></Text>
        </View>
        <View style={[styles.tableCell, { width: "10%" }]}>
          <Text></Text>
        </View>
        <View style={[styles.tableLastCell, { width: "10%" }]}>
          <Text></Text>
        </View>
      </View>
    );
  };

  const renderPageTotals = (products) => {
    // Calculate totals for the current page
    const totalQty = products.reduce(
      (sum, p) => sum + (Number(p.quantity) || 0),
      0
    );
    const totalNet = products.reduce(
      (sum, p) => sum + (Number(p.total) || 0),
      0
    );
    return (
      <View
        style={[
          styles.tableRow,
          { backgroundColor: "#f0f0f0", borderTop: "1pt solid #000" },
        ]}
      >
        <View style={[styles.totalTableCell, { width: "4%" }]}>
          <Text></Text>
        </View>
        <View style={[styles.tableCell, { width: "11%" }]}>
          <Text></Text>
        </View>
        <View style={[styles.totalTableCell, { width: "59%" }]}>
          <Text style={{ fontWeight: "bold" }}></Text>
        </View>
        <View
          style={[styles.totalTableCell, { width: "6%", textAlign: "right" }]}
        >
          <Text style={{ fontWeight: "bold" }}>{totalQty}</Text>
        </View>
        <View style={[styles.totalTableCell, { width: "10%" }]}>
          <Text></Text>
        </View>
        <View
          style={[styles.totalTableCell, { width: "10%", textAlign: "right" }]}
        >
          <Text style={{ fontWeight: "bold" }}>{formatCurrency(totalNet)}</Text>
        </View>
      </View>
    );
  };

  function getPageRanges(products) {
    const ranges = [];
    let start = 0;
    while (start < products.length) {
      const { productCount } = calculateProductsPerPage(products, start);
      const end = Math.min(start + productCount, products.length);
      ranges.push({ start, end });
      start = end;
    }
    return ranges;
  }

  function getPageSubtotals(products, pageRanges) {
    return pageRanges.map(({ start, end }) => {
      const pageProducts = products.slice(start, end);
      return pageProducts.reduce((sum, p) => sum + (Number(p.total) || 0), 0);
    });
  }

  const pageRanges = getPageRanges(data.products);
  const pageSubtotals = getPageSubtotals(data.products, pageRanges);
  let cfAmount = 0;
  return (
    <Document>
      {pageRanges.map(({ start, end }, pageIndex) => {
        const isFirstPage = pageIndex === 0;
        const isLastPage = pageIndex === pageRanges.length - 1;
        const pageProducts = data.products.slice(start, end);
        // For page 1, cfAmount is 0; for others, it's the previous page's subtotal
        cfAmount = isFirstPage ? 0 : pageSubtotals[pageIndex - 1] + cfAmount;

        return (
          <Page
            key={`page-${pageIndex + 1}`}
            size="A5"
            orientation="landscape"
            style={styles.page}
          >
            <View style={styles.container}>
              {renderHeader(cfAmount)}
              <View style={styles.tableContainer}>
                {renderTableHeader()}
                {pageProducts.map((product, idx) =>
                  renderProductRow(product, start + idx)
                )}
                {isLastPage &&
                  renderEmptyRows(
                    calculateProductsPerPage(data.products, start)
                      .remainingHeight
                  )}
              </View>
              {renderPageTotals(pageProducts)}
              {renderSummary(isLastPage)}
              {renderFooter()}
            </View>
          </Page>
        );
      })}
    </Document>
  );
};

export default InvoicePDFA5Template;
