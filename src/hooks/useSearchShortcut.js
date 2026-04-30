"use client"

import { useEffect, useRef } from "react"

/**
 * A custom hook that adds keyboard shortcuts to focus search inputs
 * @param {Object} options - Configuration options
 * @param {string} options.selector - CSS selector for the search input (default: 'input[type="search"], input[placeholder*="search" i]')
 * @param {string} options.shortcut - Keyboard shortcut to trigger focus (default: '/')
 * @param {boolean} options.enabled - Whether the shortcut is enabled (default: true)
 * @returns {void}
 */
export function useSearchShortcut({ 
  selector = 'input[type="search"], input[placeholder*="search" i]',
  shortcut = '/',
  enabled = true 
} = {}) {
  const isInputFocused = useRef(false)

  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (e) => {
      // Don't trigger if user is typing 
        // in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        isInputFocused.current = true
        return
      }

      // Reset the flag when user is not typing
      isInputFocused.current = false

      // Check if the pressed key matches our shortcut
      if (e.key === shortcut || e.key===" ") {
        e.preventDefault()
        const searchInput = document.querySelector(selector)
        if (searchInput) {
          searchInput.focus()
        }
      }
    }

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        const searchInput = document.querySelector(selector)
        if (searchInput && document.activeElement === searchInput) {
          searchInput.blur()
        }
      }
    }

    // Add event listeners
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keydown', handleEscape)

    // Cleanup
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [selector, shortcut, enabled])
} 