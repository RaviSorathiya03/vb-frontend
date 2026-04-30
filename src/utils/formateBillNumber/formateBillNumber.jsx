export const getAccountYear = (date) => {
  const billDate = new Date(date);
  const month = billDate.getMonth(); // 0-11 (0 is January)
  const year = billDate.getFullYear();

  // If month is before April (0-2), use previous year
  return month < 3 ? year - 1 : year;
};

// Function to format bill number
export const formatBillNumberForClient = (bill) => {
  const accountYear = getAccountYear(bill.date || bill.created_at);
  const serialNumber = bill.serial_number;

  if (bill.is_black) {
    switch (bill.category) {
      case "purchase":
        return `PBI/${accountYear}/${serialNumber}`;
      case "purchase_return":
        return `PRBI/${accountYear}/${serialNumber}`;
      case "sale":
        return `SBI/${accountYear}/${serialNumber}`;
      case "sale_return":
        return `SRBI/${accountYear}/${serialNumber}`;
      case "fake_sale":
        return `FBI/${accountYear}/${serialNumber}`;
      case "quotation":
        return `QBI/${accountYear}/${serialNumber}`;
      case "stock_send":
        return `STBI/${accountYear}/${serialNumber}`;
      case "stock_receive":
        return `STRBI/${accountYear}/${serialNumber}`;
      default:
        return serialNumber;
    }
  }

  switch (bill.category) {
    case "purchase":
      return `PI/${accountYear}/${serialNumber}`;
    case "purchase_return":
      return `PRI/${accountYear}/${serialNumber}`;
    case "sale":
      return `SI/${accountYear}/${serialNumber}`;
    case "sale_return":
      return `SRI/${accountYear}/${serialNumber}`;
    case "fake_sale":
      return `FSI/${accountYear}/${serialNumber}`;
    case "quotation":
      return `QI/${accountYear}/${serialNumber}`;
    case "stock_send":
      return `STSI/${accountYear}/${serialNumber}`;
    case "stock_receive":
      return `STRI/${accountYear}/${serialNumber}`;
    default:
      return serialNumber;
  }
};

// Function to format bill number
export const formatBillNumber = (bill) => {
  const accountYear = getAccountYear(bill.date || bill.created_at);
  const serialNumber = bill.serial_number;

  if (bill.is_black) {
    switch (bill.type) {
      case "purchase":
        return `PBI/${accountYear}/${serialNumber}`;
      case "purchase_return":
        return `PRBI/${accountYear}/${serialNumber}`;
      case "sale":
        return `SBI/${accountYear}/${serialNumber}`;
      case "sale_return":
        return `SRBI/${accountYear}/${serialNumber}`;
      case "fake_sale":
        return `FBI/${accountYear}/${serialNumber}`;
      case "quotation":
        return `QBI/${accountYear}/${serialNumber}`;
      case "stock_send":
        return `STBI/${accountYear}/${serialNumber}`;
      case "stock_receive":
        return `STRBI/${accountYear}/${serialNumber}`;
      default:
        return serialNumber;
    }
  }

  switch (bill.type) {
    case "purchase":
      return `PI/${accountYear}/${serialNumber}`;
    case "purchase_return":
      return `PRI/${accountYear}/${serialNumber}`;
    case "sale":
      return `SI/${accountYear}/${serialNumber}`;
    case "sale_return":
      return `SRI/${accountYear}/${serialNumber}`;
    case "fake_sale":
      return `FSI/${accountYear}/${serialNumber}`;
    case "quotation":
      return `QI/${accountYear}/${serialNumber}`;
    case "stock_send":
      return `STSI/${accountYear}/${serialNumber}`;
    case "stock_receive":
      return `STRI/${accountYear}/${serialNumber}`;
    default:
      return serialNumber;
  }
};
