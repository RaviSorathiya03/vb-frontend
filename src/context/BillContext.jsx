import { createContext, useContext, useState, useEffect } from 'react'

const BillContext = createContext()

export function BillProvider({ children }) {
  const [billItems, setBillItems] = useState(() => {
    // Try to get data from localStorage on initial load
    const savedData = localStorage.getItem('billItems')
    return savedData ? JSON.parse(savedData) : []
  })

  // Save to localStorage whenever billItems changes
  useEffect(() => {
    localStorage.setItem('billItems', JSON.stringify(billItems))
  }, [billItems])

  const updateBillItems = (newItems) => {
    setBillItems(newItems)
  }

  const addBillItem = (item) => {
    setBillItems(prev => [...prev, item])
  }

  const updateBillItem = (index, updatedItem) => {
    setBillItems(prev => {
      const newItems = [...prev]
      newItems[index] = updatedItem
      return newItems
    })
  }

  const removeBillItem = (index) => {
    setBillItems(prev => prev.filter((_, i) => i !== index))
  }

  const resetBillItems = () => {
    setBillItems([])
    localStorage.setItem('billItems', JSON.stringify([]))
  }

  return (
    <BillContext.Provider value={{ 
      billItems, 
      updateBillItems, 
      addBillItem, 
      updateBillItem, 
      removeBillItem, 
      resetBillItems 
    }}>
      {children}
    </BillContext.Provider>
  )
}

export function useBill() {
  const context = useContext(BillContext)
  if (!context) {
    throw new Error('useBill must be used within a BillProvider')
  }
  return context
} 