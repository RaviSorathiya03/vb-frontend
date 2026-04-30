import { createContext, useContext, useState, useEffect } from 'react'

const StockTransferContext = createContext()

export function StockTransferProvider({ children }) {
  const [transferItems, setTransferItems] = useState(() => {
    // Try to get data from localStorage on initial load
    const savedData = localStorage.getItem('transferItems')
    return savedData ? JSON.parse(savedData) : []
  })

  const [requestItems, setRequestItems] = useState(() => {
    // Try to get data from localStorage on initial load
    const savedData = localStorage.getItem('requestItems')
    return savedData ? JSON.parse(savedData) : []
  })

  // Save to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem('transferItems', JSON.stringify(transferItems))
  }, [transferItems])

  useEffect(() => {
    localStorage.setItem('requestItems', JSON.stringify(requestItems))
  }, [requestItems])

  const updateTransferItems = (newItems) => {
    setTransferItems(newItems)
  }

  const updateRequestItems = (newItems) => {
    setRequestItems(newItems)
  }

  const resetTransferItems = () => {
    setTransferItems([])
    localStorage.setItem('transferItems', JSON.stringify([]))
  }

  const resetRequestItems = () => {
    setRequestItems([])
    localStorage.setItem('requestItems', JSON.stringify([]))
  }

  return (
    <StockTransferContext.Provider value={{ 
      transferItems, 
      requestItems,
      updateTransferItems, 
      updateRequestItems,
      resetTransferItems,
      resetRequestItems
    }}>
      {children}
    </StockTransferContext.Provider>
  )
}

export function useStockTransfer() {
  const context = useContext(StockTransferContext)
  if (!context) {
    throw new Error('useStockTransfer must be used within a StockTransferProvider')
  }
  return context
} 