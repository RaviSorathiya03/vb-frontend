"use client"

import { createContext, useContext, useState } from "react"

// Initial data
const initialProducts = [
  {
    id: 1,
    name: "Product 1",
    type: "Type A",
    purchasePrice: 100,
    sellingPrice: 150,
    stock: 50,
    barcode: "123456789",
  },
  {
    id: 2,
    name: "Product 2",
    type: "Type B",
    purchasePrice: 200,
    sellingPrice: 250,
    stock: 30,
    barcode: "987654321",
  },
]

const initialClients = [
  {
    id: 1,
    name: "Client 1",
    company: "Company A",
    gstNumber: "GST123456",
    mobile: "9876543210",
    email: "client1@example.com",
    address: "123 Main Street, City",
    store: "Store 1",
    balance: 5000,
    transactions: [
      {
        id: 1,
        date: new Date().toISOString(),
        description: "Opening Balance",
        type: "credit",
        amount: 5000,
        paymentMethod: "cash",
        balance: 5000,
      },
    ],
  },
  {
    id: 2,
    name: "Client 2",
    company: "Company B",
    gstNumber: "GST789012",
    mobile: "8765432109",
    email: "client2@example.com",
    address: "456 Second Avenue, Town",
    store: "Store 2",
    balance: -2000,
    transactions: [
      {
        id: 1,
        date: new Date().toISOString(),
        description: "Opening Balance",
        type: "credit",
        amount: 3000,
        paymentMethod: "bank",
        balance: 3000,
      },
      {
        id: 2,
        date: new Date().toISOString(),
        description: "Purchase Payment",
        type: "debit",
        amount: 5000,
        paymentMethod: "upi",
        balance: -2000,
      },
    ],
  },
]

const initialInventory = [
  {
    id: 1,
    productName: "Product 1",
    type: "Type A",
    stock: 50,
    lowStockAlert: 10,
  },
]

const initialBills = [
  {
    id: 1,
    billNo: "BILL001",
    date: new Date().toISOString(),
    clientName: "Client 1",
    clientGst: "27AYEPJ8173D2ZC",
    gstType: "GST",
    amount: 1500,
    subtotal: 1271,
    gstAmount: 229,
    status: "Paid",
    items: [
      {
        name: "Product A",
        quantity: 2,
        rate: 500,
        gst: 18,
        amount: 1000,
        unit: "PIECE",
      },
      {
        name: "Product B",
        quantity: 1,
        rate: 271,
        gst: 18,
        amount: 271,
        unit: "PIECE",
      },
    ],
  },
  {
    id: 2,
    billNo: "BILL002",
    date: new Date().toISOString(),
    clientName: "Client 2",
    clientGst: "29BWEPS4567F1ZX",
    gstType: "Non-GST",
    amount: 2500,
    subtotal: 2500,
    gstAmount: 0,
    status: "Pending",
    items: [
      {
        name: "Product C",
        quantity: 5,
        rate: 500,
        gst: 0,
        amount: 2500,
        unit: "PIECE",
      },
    ],
  },
  {
    id: 3,
    billNo: "BILL003",
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    clientName: "Client 1",
    clientGst: "27AYEPJ8173D2ZC",
    gstType: "GST",
    amount: 3500,
    subtotal: 2966,
    gstAmount: 534,
    status: "Paid",
    items: [
      {
        name: "Product D",
        quantity: 3,
        rate: 989,
        gst: 18,
        amount: 2967,
        unit: "PIECE",
      },
      {
        name: "Product E",
        quantity: 1,
        rate: 533,
        gst: 18,
        amount: 533,
        unit: "PIECE",
      },
    ],
  },
]

const initialExpenses = [
  {
    id: 1,
    date: new Date().toISOString(),
    category: "Utilities",
    description: "Electricity Bill",
    store: "Store 1",
    amount: 2000,
    paymentMethod: "Bank Transfer",
  },
]

const initialBankAccounts = [
  {
    id: 1,
    bankName: "Sample Bank",
    accountNumber: "1234567890",
    balance: 50000,
    transactions: [
      {
        id: 1,
        date: new Date().toISOString(),
        description: "Initial Deposit",
        type: "credit",
        amount: 50000,
        balance: 50000,
      },
    ],
  },
]

// Add initial active users data
const initialActiveUsers = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    role: "Admin",
    store: "Store 1",
    lastActive: new Date().toISOString(),
    status: "Online",
    device: "Desktop - Chrome",
    ip: "192.168.1.1",
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
    role: "Manager",
    store: "Store 2",
    lastActive: new Date(Date.now() - 15 * 60000).toISOString(), // 15 minutes ago
    status: "Online",
    device: "Mobile - Safari",
    ip: "192.168.1.2",
  },
  {
    id: 3,
    name: "Mike Johnson",
    email: "mike@example.com",
    role: "Cashier",
    store: "Store 1",
    lastActive: new Date(Date.now() - 5 * 60000).toISOString(), // 5 minutes ago
    status: "Online",
    device: "Tablet - Chrome",
    ip: "192.168.1.3",
  },
]

const initialEmployees = [
  {
    id: 1,
    name: "Rahul Kumar",
    mobile: "9876543210",
    email: "rahul@example.com",
    address: "123 Staff Quarter, City",
    role: "Sales Manager",
    department: "Sales",
    joiningDate: "2023-01-15",
    salary: {
      basic: 25000,
      hra: 5000,
      allowances: 3000,
      deductions: 2000,
      total: 31000,
    },
    documents: [
      {
        id: 1,
        type: "Aadhar Card",
        number: "1234-5678-9012",
        expiryDate: null,
        verified: true,
      },
      {
        id: 2,
        type: "PAN Card",
        number: "ABCDE1234F",
        expiryDate: null,
        verified: true,
      },
    ],
    attendance: [
      {
        id: 1,
        date: "2024-02-28",
        status: "present",
        checkIn: "09:00",
        checkOut: "18:00",
        notes: "",
      },
      {
        id: 2,
        date: "2024-02-27",
        status: "present",
        checkIn: "09:15",
        checkOut: "18:30",
        notes: "",
      },
    ],
  },
  {
    id: 2,
    name: "Priya Singh",
    mobile: "8765432109",
    email: "priya@example.com",
    address: "456 Employee Housing, Town",
    role: "Cashier",
    department: "Operations",
    joiningDate: "2023-03-01",
    salary: {
      basic: 18000,
      hra: 3000,
      allowances: 2000,
      deductions: 1500,
      total: 21500,
    },
    documents: [
      {
        id: 1,
        type: "Aadhar Card",
        number: "9876-5432-1098",
        expiryDate: null,
        verified: true,
      },
    ],
    attendance: [
      {
        id: 1,
        date: "2024-02-28",
        status: "present",
        checkIn: "08:55",
        checkOut: "18:00",
        notes: "",
      },
      {
        id: 2,
        date: "2024-02-27",
        status: "leave",
        checkIn: null,
        checkOut: null,
        notes: "Sick Leave",
      },
    ],
  },
]

// Add initial managers data
const initialManagers = [
  {
    id: 1,
    name: "Store Manager 1",
    mobile: "9876543210",
    status: "Active",
    stores: ["Store 1"],
  },
  {
    id: 2,
    name: "Store Manager 2",
    mobile: "8765432109",
    status: "Active",
    stores: ["Store 2", "Store 3"],
  },
]

const AppContext = createContext()

export function AppProvider({ children }) {
  const [currentStore, setCurrentStore] = useState(1)
  const [user, setUser] = useState(null)
  const [products, setProducts] = useState(initialProducts)
  const [clients, setClients] = useState(initialClients)
  const [inventory, setInventory] = useState(initialInventory)
  const [bills, setBills] = useState(initialBills)
  const [expenses, setExpenses] = useState(initialExpenses)
  const [bankAccounts, setBankAccounts] = useState(initialBankAccounts)
  const [activeUsers, setActiveUsers] = useState(initialActiveUsers)
  const [employees, setEmployees] = useState(initialEmployees)
  const [managers, setManagers] = useState(initialManagers)

  const value = {
    currentStore,
    setCurrentStore,
    user,
    setUser,
    products,
    setProducts,
    clients,
    setClients,
    inventory,
    setInventory,
    bills,
    setBills,
    expenses,
    setExpenses,
    bankAccounts,
    setBankAccounts,
    activeUsers,
    setActiveUsers,
    employees,
    setEmployees,
    managers,
    setManagers,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider")
  }
  return context
}

