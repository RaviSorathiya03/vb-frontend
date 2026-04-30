"use client"

import { useEffect, useRef, useState } from "react"

/**
 * A custom hook that adds keyboard navigation to lists
 * @param {Object} options - Configuration options
 * @param {string} options.selector - CSS selector for the list items
 * @param {Function} options.onSelect - Callback when an item is selected
 * @param {Function} options.onNavigate - Callback when navigation is triggered
 * @param {boolean} options.enabled - Whether the navigation is enabled
 * @returns {Object} - Current state and refs
 */
export function useKeyboardNavigation({
  selector,
  onSelect,
  onNavigate,
  enabled = true
}) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const listRef = useRef(null)
  const isNavigating = useRef(false)

  useEffect(() => {
    if (!enabled) return

    const items = document.querySelectorAll(selector)
    if (items.length > 0) {
      onSelect?.(items[0])
    }

    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }

      const items = document.querySelectorAll(selector)
      if (!items.length) return

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setSelectedIndex(prev => (prev + 1) % items.length)
          break
        case 'ArrowUp':
          e.preventDefault()
          setSelectedIndex(prev => (prev - 1 + items.length) % items.length)
          break
        case 'Enter':
          e.preventDefault()
          if (selectedIndex >= 0) {
            onNavigate?.(items[selectedIndex])
          }
          break
        case 'Escape':
          e.preventDefault()
          setSelectedIndex(0)
          isNavigating.current = false
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [selector, onSelect, onNavigate, enabled, selectedIndex])

  return {
    selectedIndex,
    listRef,
    isNavigating: isNavigating.current
  }
} 