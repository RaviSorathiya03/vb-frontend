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
    border: "1pt solid #000000",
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
    borderBottom: "1pt solid #000000",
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
    borderBottom: "1pt solid #000000",
    padding: 5,
  },
  invoiceTypeRow: {
    flexDirection: "row",
    borderBottom: "1pt solid #000000",
  },
  invoiceTypeCell: {
    flex: 1,
    padding: 5,
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
    borderRight: "1pt solid #000000",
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
    borderBottom: "1pt solid #000000",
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
    // padding: "3pt 5pt",
    paddingHorizontal: 3,
    paddingVertical: 2,
    fontSize: 7,
    borderRightWidth: 0.5,
    borderRightColor: "#000000",
    borderRightStyle: "solid",
  },
  totalTableCell: {
    padding: "3pt 5pt",
    fontSize: 7,
    borderRightWidth: 0.5,
    borderRightColor: "#000000",
    borderRightStyle: "solid",
  },
  tableLastCell: {
    paddingHorizontal: 3,
    fontSize: 7,
    justifyContent: "center",
    paddingVertical: 2,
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
    width: "50%",
    padding: 5,
    borderRight: "1pt solid #000000",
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
    borderBottom: "1pt solid #000000",
  },
  summaryTableLastRow: {
    flexDirection: "row",
  },
  summaryTableLabel: {
    width: "50%",
    padding: 5,
    borderRight: "1pt solid #000000",
  },
  summaryTableValue: {
    width: "50%",
    padding: 5,
    textAlign: "right",
  },
  additionalChargesContainer: {
    width: "60%",
    padding: 3,
    borderRight: "1px solid #000000",
  },
  previousBalanceContainer: {
    width: "40%",
    padding: 3,
  },
  grandTotalLabel: {
    width: "50%",
    padding: 5,
    borderRight: "1pt solid #000000",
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
    borderTop: "1pt solid #000000",
  },
  footerLeft: {
    width: "50%",
    padding: 5,
    borderRight: "1pt solid #000000",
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
  const formattedDate = dateFormateDDMMYYYY(data.created_at);

  // Helper function to format currency with the Rupee symbol
  const formatCurrency = (amount) => {
    return amount?.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Function to render the header section
  const renderHeader = (cfAmount = 0) => (
    console.log(data.shop_info?.logo),
    (
      <>
        <View style={styles.header}>
          <Image
            src={data.shop_info?.logo || "/placeholder.svg"}
            style={styles.logo}
          />
          <Text style={styles.headerText}>{data.shop_info?.name}</Text>
        </View>
        <View
          style={{
            flexDirection: "column",
            alignItems: "center",
            borderBottom: "1pt solid #000",
            paddingBottom: 4,
            paddingTop: 4,
          }}
        >
          <Text style={{ fontSize: 8, textAlign: "center" }}>
            {data.shop_info?.address}
          </Text>
          <Text style={{ fontSize: 8, textAlign: "center" }}>
            Phone: {data.shop_info?.primary_number}
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            borderBottom: "1pt solid #000",
          }}
        >
          <View
            style={{
              flex: 2,
              padding: 4,
              fontSize: 9,
              fontWeight: "bold",
              textAlign: "center",
            }}
          >
            <Text>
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
        <View style={{ flexDirection: "row", borderBottom: "1pt solid #000" }}>
          <View
            style={{ width: "70%", padding: 4, borderRight: "1pt solid #000" }}
          >
            <Text style={{ fontSize: 8, fontWeight: "bold" }}>
              M/s : {data.party.name || "Utsav busa"}
            </Text>
            <Text style={{ fontSize: 8 }}>
              <Text style={{ fontWeight: "bold" }}>Address : </Text>
              {data.party.address || "-"}
              {data.party.mobile && <>Mo : {data.party.mobile || "-"} </>}
            </Text>
          </View>
          <View style={{ width: "30%", padding: 4 }}>
            <Text style={{ fontSize: 8 }}>
              <Text style={{ fontWeight: "bold" }}>Invoice No. : </Text>
              {data.serial_number}
            </Text>
            <Text style={{ fontSize: 8 }}>
              <Text style={{ fontWeight: "bold" }}>Date : </Text>
              {formattedDate}
            </Text>
            {cfAmount > 0 && (
              <Text style={{ fontSize: 8 }}>
                <Text style={{ fontWeight: "bold" }}>C/F Previous Page : </Text>
                {formatCurrency(cfAmount)}
              </Text>
            )}
          </View>
        </View>
      </>
    )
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
    <View key={index} style={[styles.tableRow]}>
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
      style={{ borderTop: "1pt solid #000", flexDirection: "row", height: 100 }}
    >
      <View
        style={{
          width: "60%",
          borderRight: "1pt solid #000",
          display: "flex",
          flexDirection: "row",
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

  // Function to render the footer
  const renderFooter = () => (
    <View
      style={{ borderTop: "1pt solid #000", flexDirection: "row", height: 56 }}
    >
      <View style={{ width: "60%", padding: 5, borderRight: "1pt solid #000" }}>
        <Text style={{ fontWeight: "bold", fontSize: 8 }}>Remarks :</Text>
        <Text style={{ fontSize: 8 }}>{data.remark}</Text>
      </View>
      <View style={{ width: "40%", padding: 5, alignItems: "flex-end" }}>
        <Text style={{ fontSize: 8, marginBottom: 30, textAlign: "right" }}>
          For {data.shop_info?.name}
        </Text>
        <Text style={{ fontSize: 8, textAlign: "center" }}>
          (Authorised Signatory)
        </Text>
      </View>
    </View>
  );

  const HEADER_HEIGHT = 110;
  const FOOTER_HEIGHT = 56;
  const SUMMARY_HEIGHT = 100;
  const LAST_ROW_HEIGHT = 16;
  const TABLE_HEADER_HEIGHT = 15;
  const A4_HEIGHT = 841.89;
  const PRODUCT_TABLE_BODY_HEIGHT =
    A4_HEIGHT -
    (HEADER_HEIGHT +
      TABLE_HEADER_HEIGHT +
      SUMMARY_HEIGHT +
      LAST_ROW_HEIGHT +
      FOOTER_HEIGHT +
      50);

  // Calculate how many products can fit on a page based on their heights
  const calculateProductsPerPage = (products, startIndex = 0) => {
    let currentHeight = 0;
    let productCount = 0;
    const AVERAGE_PRODUCT_HEIGHT = 11;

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

  // Calculate total pages needed
  // const totalPages = Math.ceil(
  //   data.products.length <= calculateProductsPerPage(data.products).productCount
  //     ? 1
  //     : 1 + (data.products.length - calculateProductsPerPage(data.products).productCount) / calculateProductsPerPage(data.products, calculateProductsPerPage(data.products).productCount).productCount
  // )

  // --- PAGE TOTAL ROW ---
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
  // --- END PAGE TOTAL ROW ---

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
          <Page key={`page-${pageIndex + 1}`} size="A4" style={styles.page}>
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

export default InvoicePDFTemplate;
