import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

// Minimal A4 template for Stock Transfer Items list
// Props:
// - data: {
//     transferNo: string,
//     date: string, // ISO or displayable
//     fromStore: string,
//     toStore: string,
//     totalAmount: number,
//     products: Array<{ code?: string, name: string, quantity: number, rate?: number, amount?: number }>,
//   }
// - showPrices: boolean (controls visibility of Rate/Amount columns)

const styles = StyleSheet.create({
  page: {
    fontSize: 9,
    color: "#000000",
    padding: 10,
    fontFamily: "Helvetica",
  },
  container: {
    border: "1pt solid #000000",
    height: "100%",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    borderBottom: "1pt solid #000000",
    backgroundColor: "#f0f0f0",
    padding: 8,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: 700,
    textTransform: "uppercase",
  },
  infoRow: {
    flexDirection: "row",
    borderBottom: "1pt solid #000000",
  },
  infoCell: {
    width: "50%",
    padding: 6,
  },
  infoLine: {
    flexDirection: "row",
    marginBottom: 2,
  },
  infoLabel: {
    fontWeight: 700,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    borderBottom: "1pt solid #000000",
  },
  th: {
    paddingVertical: 3,
    paddingHorizontal: 4,
    fontSize: 8,
    fontWeight: 700,
    borderRight: "1pt solid #000000",
    textAlign: "center",
  },
  thLast: {
    paddingVertical: 3,
    paddingHorizontal: 4,
    fontSize: 8,
    fontWeight: 700,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#000000",
    borderBottomStyle: "solid",
  },
  td: {
    paddingVertical: 2,
    paddingHorizontal: 4,
    fontSize: 8,
    borderRightWidth: 0.5,
    borderRightColor: "#000000",
    borderRightStyle: "solid",
  },
  tdLast: {
    paddingVertical: 2,
    paddingHorizontal: 4,
    fontSize: 8,
  },
  footer: {
    marginTop: 6,
    borderTop: "1pt solid #000000",
    padding: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  continuedText: {
    fontSize: 8,
    textAlign: "center",
    fontStyle: "italic",
    padding: 3,
    color: "grey",
  },
  pageNumber: {
    position: "absolute",
    fontSize: 8,
    bottom: 10,
    left: 0,
    right: 0,
    textAlign: "center",
    color: "grey",
  },
});

const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const StockTransferItemsPDFTemplate = ({ data, showPrices = true }) => {
  const products = Array.isArray(data?.products) ? data.products : [];

  // Pagination constants (approximate) for A4 portrait
  const HEADER_HEIGHT = 110;
  const TABLE_HEADER_HEIGHT = 16;
  const FOOTER_HEIGHT = 40;
  const A4_HEIGHT = 841.89;
  const EXTRA_ALLOWANCE = 50;
  const PRODUCT_TABLE_BODY_HEIGHT =
    A4_HEIGHT - (HEADER_HEIGHT + TABLE_HEADER_HEIGHT + FOOTER_HEIGHT + EXTRA_ALLOWANCE);
  const AVERAGE_PRODUCT_ROW_HEIGHT = 12;

  const calculateProductsPerPage = (list, startIndex = 0) => {
    let currentHeight = 0;
    let count = 0;
    for (let i = startIndex; i < list.length; i++) {
      if (currentHeight + AVERAGE_PRODUCT_ROW_HEIGHT <= PRODUCT_TABLE_BODY_HEIGHT) {
        currentHeight += AVERAGE_PRODUCT_ROW_HEIGHT;
        count += 1;
      } else {
        break;
      }
    }
    return { productCount: count };
  };

  const getPageRanges = (list) => {
    const ranges = [];
    let start = 0;
    while (start < list.length) {
      const { productCount } = calculateProductsPerPage(list, start);
      const end = Math.min(start + Math.max(productCount, 1), list.length);
      ranges.push({ start, end });
      start = end;
    }
    return ranges;
  };

  const pageRanges = getPageRanges(products);

  const renderHeader = () => (
    <>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Stock Transfer</Text>
      </View>
      <View style={styles.infoRow}>
        <View style={[styles.infoCell, { borderRight: "1pt solid #000" }]}>
          <View style={styles.infoLine}>
            <Text style={styles.infoLabel}>Transfer No: </Text>
            <Text>{data?.transferNo || "-"}</Text>
          </View>
          <View style={styles.infoLine}>
            <Text style={styles.infoLabel}>Date: </Text>
            <Text>{data?.date || "-"}</Text>
          </View>
        </View>
        <View style={styles.infoCell}>
          <View style={styles.infoLine}>
            <Text style={styles.infoLabel}>From: </Text>
            <Text>{data?.fromStore || "-"}</Text>
          </View>
          <View style={styles.infoLine}>
            <Text style={styles.infoLabel}>To: </Text>
            <Text>{data?.toStore || "-"}</Text>
          </View>
        </View>
      </View>
    </>
  );

  const renderTableHeader = () => (
    <View style={styles.tableHeader}>
      <View style={[styles.th, { width: "6%" }]}>
        <Text>Sr.</Text>
      </View>
      <View style={[styles.th, { width: showPrices ? "46%" : "58%" }]}>
        <Text>Product</Text>
      </View>
      <View style={[styles.th, { width: showPrices ? "16%" : "20%" }]}>
        <Text>Code</Text>
      </View>
      <View style={[styles.th, { width: "10%" }]}>
        <Text>Qty</Text>
      </View>
      {showPrices && (
        <>
          <View style={[styles.th, { width: "11%" }]}>
            <Text>Rate</Text>
          </View>
          <View style={[styles.thLast, { width: "11%" }]}>
            <Text>Amount</Text>
          </View>
        </>
      )}
      {!showPrices && (
        <View style={[styles.thLast, { width: "6%" }]}>
          <Text></Text>
        </View>
      )}
    </View>
  );

  const renderRow = (p, srNo) => (
    <View style={styles.row}>
      <View style={[styles.td, { width: "6%", textAlign: "center" }]}>
        <Text>{srNo}</Text>
      </View>
      <View style={[styles.td, { width: showPrices ? "46%" : "58%" }]}>
        <Text>{p.name || p.product_name || "-"}</Text>
      </View>
      <View style={[styles.td, { width: showPrices ? "16%" : "20%" }]}>
        <Text>{p.code || p.product_code || "-"}</Text>
      </View>
      <View style={[styles.td, { width: "10%", textAlign: "right" }]}>
        <Text>{Number(p.quantity || 1)}</Text>
      </View>
      {showPrices && (
        <>
          <View style={[styles.td, { width: "11%", textAlign: "right" }]}>
            <Text>{formatCurrency(p.rate ?? p.price ?? 0)}</Text>
          </View>
          <View style={[styles.tdLast, { width: "11%", textAlign: "right" }]}>
            <Text>{formatCurrency(p.amount ?? p.total ?? 0)}</Text>
          </View>
        </>
      )}
      {!showPrices && (
        <View style={[styles.tdLast, { width: "6%" }]}>
          <Text></Text>
        </View>
      )}
    </View>
  );

  const renderFooter = () => (
    <View style={styles.footer}>
      <Text>
        <Text style={{ fontWeight: 700 }}>Total Items: </Text>
        {products.reduce((a, c) => a + (Number(c.quantity) || 0), 0)}
      </Text>
      <Text>
        <Text style={{ fontWeight: 700 }}>Total Amount: </Text>
        {formatCurrency(data?.totalAmount || 0)}
      </Text>
    </View>
  );

  return (
    <Document>
      {pageRanges.map(({ start, end }, pageIndex) => {
        const isLastPage = pageIndex === pageRanges.length - 1;
        const pageProducts = products.slice(start, end);
        return (
          <Page key={`page-${pageIndex + 1}`} size="A4" style={styles.page}>
            <View style={styles.container}>
              {renderHeader()}
              {renderTableHeader()}
              {pageProducts.map((p, idx) => (
                <View key={start + idx}>{renderRow(p, start + idx + 1)}</View>
              ))}
              {isLastPage ? (
                renderFooter()
              ) : (
                <Text style={styles.continuedText}>Continued on next page…</Text>
              )}
              <Text
                style={styles.pageNumber}
                render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
                fixed
              />
            </View>
          </Page>
        );
      })}
    </Document>
  );
};

export default StockTransferItemsPDFTemplate;

