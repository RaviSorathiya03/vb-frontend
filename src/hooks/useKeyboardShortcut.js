"use client"

import { useEffect } from "react"

/**
 * A custom hook that adds keyboard shortcuts to components
 * @param {Object} options - Configuration options
 * @param {Array<{key: string, action: Function, requirePermission?: boolean, hasPermission?: boolean}>} options.shortcuts - Array of keyboard shortcuts with their actions and permissions
 * @param {boolean} options.enabled - Whether the shortcut is enabled (default: true)
 * @returns {void}
 */
export function useKeyboardShortcut({
  shortcuts,
  enabled = true
}) {
  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }

      // Check if this is a Ctrl+G combination first
      // if (e.ctrlKey && e.key.toLowerCase() === 'g') {
      //   e.preventDefault()
      //   e.stopPropagation()
      //   return
      // }

      const shortcut = shortcuts.find(s => {
        if (s.key === 'escape') {
          return e.key === 'Escape'
        }
        if (s.key === 'backspace') {
          return e.key === 'Backspace'
        }
        // Handle ctrl/cmd + key combinations
        if (s.key.startsWith('ctrl+') || s.key.startsWith('meta+')) {
          const [modifier, key] = s.key.split('+')
          const pressedKey = e.key.toLowerCase()
          // For Windows, check both ctrl and meta keys
          if (modifier === 'ctrl') {
            return (e.ctrlKey && pressedKey === key) || (e.metaKey && pressedKey === key)
          }
          // For Mac, only check meta key
          if (modifier === 'meta') {
            return e.metaKey && pressedKey === key
          }
        }
        return false
      })

      if (shortcut) {
        e.preventDefault()
        e.stopPropagation()
        if (!shortcut.requirePermission || shortcut.hasPermission) {
          shortcut.action()
        }
      }
    }

    // Add event listener with capture phase to intercept before Chrome's handler
    document.addEventListener('keydown', handleKeyDown, true)

    // Cleanup
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [shortcuts, enabled])
} 